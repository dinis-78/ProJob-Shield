-- ProJob Shield Database Schema
-- Migration: 004_production_security
-- Description: Production security hardening - idempotency, billing lockdown, rate limiting
-- Run this in Supabase SQL Editor

-- ============================================
-- STRIPE WEBHOOK IDEMPOTENCY TABLE
-- ============================================
-- Prevents duplicate processing of Stripe webhook events

CREATE TABLE IF NOT EXISTS public.stripe_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  processed_at TIMESTAMPTZ DEFAULT NOW(),
  payload JSONB,
  status TEXT DEFAULT 'processed' CHECK (status IN ('processed', 'failed', 'skipped'))
);

-- Index for cleanup queries
CREATE INDEX IF NOT EXISTS idx_stripe_events_processed_at ON public.stripe_events(processed_at DESC);
CREATE INDEX IF NOT EXISTS idx_stripe_events_type ON public.stripe_events(event_type);

-- Enable RLS (only service role can access)
ALTER TABLE public.stripe_events ENABLE ROW LEVEL SECURITY;

-- Comment
COMMENT ON TABLE public.stripe_events IS 'Stores processed Stripe webhook events for idempotency checking';

-- ============================================
-- BILLING TABLES SECURITY HARDENING
-- ============================================
-- Only service role (Stripe webhooks) can write to billing tables

-- Create subscriptions table if not exists
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  stripe_subscription_id TEXT UNIQUE,
  stripe_customer_id TEXT,
  status TEXT NOT NULL DEFAULT 'inactive' CHECK (status IN ('active', 'inactive', 'past_due', 'canceled', 'trialing', 'unpaid')),
  plan_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT false,
  canceled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create invoices table if not exists
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  stripe_invoice_id TEXT UNIQUE,
  stripe_subscription_id TEXT,
  amount_due INTEGER,
  amount_paid INTEGER,
  currency TEXT DEFAULT 'usd',
  status TEXT CHECK (status IN ('draft', 'open', 'paid', 'void', 'uncollectible')),
  invoice_url TEXT,
  invoice_pdf TEXT,
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view own subscriptions" ON public.subscriptions;
DROP POLICY IF EXISTS "Users can view own invoices" ON public.invoices;
DROP POLICY IF EXISTS "Block client subscription inserts" ON public.subscriptions;
DROP POLICY IF EXISTS "Block client subscription updates" ON public.subscriptions;
DROP POLICY IF EXISTS "Block client subscription deletes" ON public.subscriptions;
DROP POLICY IF EXISTS "Block client invoice inserts" ON public.invoices;
DROP POLICY IF EXISTS "Block client invoice updates" ON public.invoices;
DROP POLICY IF EXISTS "Block client invoice deletes" ON public.invoices;

-- SELECT only policies for authenticated users
CREATE POLICY "Users can view own subscriptions" ON public.subscriptions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can view own invoices" ON public.invoices
  FOR SELECT USING (user_id = auth.uid());

-- Block all INSERT/UPDATE/DELETE from authenticated users
-- (Service role bypasses RLS, so webhooks can still write)
CREATE POLICY "Block client subscription inserts" ON public.subscriptions
  FOR INSERT WITH CHECK (false);

CREATE POLICY "Block client subscription updates" ON public.subscriptions
  FOR UPDATE USING (false);

CREATE POLICY "Block client subscription deletes" ON public.subscriptions
  FOR DELETE USING (false);

CREATE POLICY "Block client invoice inserts" ON public.invoices
  FOR INSERT WITH CHECK (false);

CREATE POLICY "Block client invoice updates" ON public.invoices
  FOR UPDATE USING (false);

CREATE POLICY "Block client invoice deletes" ON public.invoices
  FOR DELETE USING (false);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_id ON public.subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_invoices_user ON public.invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_stripe_id ON public.invoices(stripe_invoice_id);

-- Comments
COMMENT ON TABLE public.subscriptions IS 'User subscription records - managed only by Stripe webhooks';
COMMENT ON TABLE public.invoices IS 'Invoice records - managed only by Stripe webhooks';

-- ============================================
-- RATE LIMITING TABLE
-- ============================================
-- Tracks API calls for rate limiting

CREATE TABLE IF NOT EXISTS public.rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier TEXT NOT NULL, -- user_id or IP address
  endpoint TEXT NOT NULL,
  request_count INTEGER DEFAULT 1,
  window_start TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Composite index for efficient lookups
CREATE INDEX IF NOT EXISTS idx_rate_limits_lookup ON public.rate_limits(identifier, endpoint, window_start);

-- Enable RLS (only service role can access)
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Auto-cleanup old rate limit records (older than 1 hour)
CREATE OR REPLACE FUNCTION public.cleanup_old_rate_limits()
RETURNS void AS $$
BEGIN
  DELETE FROM public.rate_limits
  WHERE window_start < NOW() - INTERVAL '1 hour';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Comment
COMMENT ON TABLE public.rate_limits IS 'Tracks API request counts for rate limiting';

-- ============================================
-- JOB STATUS TRANSITION VALIDATION
-- ============================================
-- Enforce valid status transitions based on user role

CREATE OR REPLACE FUNCTION public.validate_job_status_transition()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
BEGIN
  -- Skip if status hasn't changed
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;

  -- Determine user's role for this job
  IF auth.uid() = OLD.client_id THEN
    user_role := 'client';
  ELSIF auth.uid() = OLD.contractor_id THEN
    user_role := 'contractor';
  ELSE
    -- Allow admins (service role bypasses RLS anyway)
    RETURN NEW;
  END IF;

  -- Define valid transitions per role
  -- Client can: mark as completed, disputed, cancelled
  -- Contractor can: mark as in_progress, pending_approval
  
  IF user_role = 'contractor' THEN
    IF NEW.status NOT IN ('in_progress', 'pending_approval', 'on_hold') THEN
      RAISE EXCEPTION 'Contractors can only set status to: in_progress, pending_approval, on_hold. Current: %, Requested: %', OLD.status, NEW.status;
    END IF;
    
    -- Contractors cannot skip directly to completed
    IF NEW.status = 'completed' THEN
      RAISE EXCEPTION 'Contractors cannot mark jobs as completed. Client approval is required.';
    END IF;
  END IF;

  IF user_role = 'client' THEN
    -- Clients can approve completion or dispute
    IF NEW.status = 'in_progress' AND OLD.status NOT IN ('pending', 'on_hold') THEN
      RAISE EXCEPTION 'Clients cannot change status back to in_progress from %', OLD.status;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger (drop first if exists)
DROP TRIGGER IF EXISTS validate_job_status_transition_trigger ON public.jobs;
CREATE TRIGGER validate_job_status_transition_trigger
  BEFORE UPDATE OF status ON public.jobs
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_job_status_transition();

-- ============================================
-- STORAGE BUCKET SECURITY NOTES
-- ============================================
-- IMPORTANT: Set these buckets to PRIVATE in Supabase Dashboard:
-- 1. proof-files
-- 2. chat-attachments
-- 3. documents
--
-- Then use signed URLs for access (see src/lib/storage.ts)
-- 
-- Example RLS policy for private bucket access:
-- CREATE POLICY "Authenticated users can upload to own folder"
-- ON storage.objects FOR INSERT
-- WITH CHECK (
--   bucket_id = 'proof-files' 
--   AND auth.role() = 'authenticated'
--   AND (storage.foldername(name))[1] = auth.uid()::text
-- );
