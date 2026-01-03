-- ProJob Shield Database Schema
-- Migration: 003_security_hardening
-- Description: Security hardening for job permissions and user inserts
-- Run this in Supabase SQL Editor

-- ============================================
-- BLOCK DIRECT USER INSERTS
-- ============================================
-- Users should only be created via the auth trigger (handle_new_user)

DROP POLICY IF EXISTS "Disallow direct user inserts" ON public.users;
CREATE POLICY "Disallow direct user inserts" ON public.users
  FOR INSERT
  WITH CHECK (false);

-- ============================================
-- HARDEN JOB UPDATE PERMISSIONS
-- ============================================
-- Separate client vs contractor permissions

-- Drop the existing generic policy
DROP POLICY IF EXISTS "Users can update their jobs" ON public.jobs;

-- Clients can update all job fields
DROP POLICY IF EXISTS "Clients can update job details" ON public.jobs;
CREATE POLICY "Clients can update job details" ON public.jobs
  FOR UPDATE
  USING (auth.uid() = client_id)
  WITH CHECK (auth.uid() = client_id);

-- Contractors can only update assigned jobs (limited by trigger below)
DROP POLICY IF EXISTS "Contractors can update assigned jobs" ON public.jobs;
CREATE POLICY "Contractors can update assigned jobs" ON public.jobs
  FOR UPDATE
  USING (auth.uid() = contractor_id);

-- ============================================
-- CONTRACTOR UPDATE VALIDATION TRIGGER
-- ============================================
-- Contractors can only update certain fields (status, workflow_step, etc.)
-- They cannot modify job metadata like title, description, amounts, etc.

CREATE OR REPLACE FUNCTION public.validate_contractor_job_update()
RETURNS TRIGGER AS $$
BEGIN
  -- If the user is the contractor (not the client)
  IF auth.uid() = OLD.contractor_id AND auth.uid() != OLD.client_id THEN
    -- Contractors cannot modify these client-only fields
    IF NEW.title IS DISTINCT FROM OLD.title OR
       NEW.description IS DISTINCT FROM OLD.description OR
       NEW.client_name IS DISTINCT FROM OLD.client_name OR
       NEW.client_email IS DISTINCT FROM OLD.client_email OR
       NEW.client_phone IS DISTINCT FROM OLD.client_phone OR
       NEW.address IS DISTINCT FROM OLD.address OR
       NEW.city IS DISTINCT FROM OLD.city OR
       NEW.state IS DISTINCT FROM OLD.state OR
       NEW.country IS DISTINCT FROM OLD.country OR
       NEW.zip_code IS DISTINCT FROM OLD.zip_code OR
       NEW.contract_amount IS DISTINCT FROM OLD.contract_amount OR
       NEW.start_date IS DISTINCT FROM OLD.start_date OR
       NEW.end_date IS DISTINCT FROM OLD.end_date OR
       NEW.client_id IS DISTINCT FROM OLD.client_id THEN
      RAISE EXCEPTION 'Contractors cannot modify job metadata. Only clients can edit job details.';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger
DROP TRIGGER IF EXISTS validate_contractor_job_update_trigger ON public.jobs;
CREATE TRIGGER validate_contractor_job_update_trigger
  BEFORE UPDATE ON public.jobs
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_contractor_job_update();

-- ============================================
-- JOB CREATION LIMIT ENFORCEMENT
-- ============================================
-- Enforce job creation limits based on subscription tier

CREATE OR REPLACE FUNCTION public.enforce_job_creation_limit()
RETURNS TRIGGER AS $$
DECLARE
  user_tier TEXT;
  active_job_count INTEGER;
  job_limit INTEGER;
BEGIN
  -- Get user's subscription tier
  SELECT subscription_tier INTO user_tier
  FROM public.users
  WHERE id = NEW.client_id;
  
  -- Set job limits based on tier
  CASE user_tier
    WHEN 'free' THEN job_limit := 3;
    WHEN 'starter' THEN job_limit := 10;
    WHEN 'pro', 'professional' THEN job_limit := 50;
    WHEN 'enterprise' THEN job_limit := -1; -- unlimited
    ELSE job_limit := 3; -- default to free tier limit
  END CASE;
  
  -- Skip check for unlimited tier
  IF job_limit = -1 THEN
    RETURN NEW;
  END IF;
  
  -- Count active jobs for this user
  SELECT COUNT(*) INTO active_job_count
  FROM public.jobs
  WHERE client_id = NEW.client_id
    AND status NOT IN ('completed', 'cancelled');
  
  -- Check if limit exceeded
  IF active_job_count >= job_limit THEN
    RAISE EXCEPTION 'Job creation limit reached. Your % plan allows % active jobs. Please upgrade your subscription or complete/cancel existing jobs.', 
      COALESCE(user_tier, 'free'), job_limit;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger for job creation limits
DROP TRIGGER IF EXISTS enforce_job_creation_limit_trigger ON public.jobs;
CREATE TRIGGER enforce_job_creation_limit_trigger
  BEFORE INSERT ON public.jobs
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_job_creation_limit();

-- ============================================
-- SUBSCRIPTION CHANGES LOGGING TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS public.subscription_changes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  previous_tier TEXT,
  new_tier TEXT NOT NULL,
  change_type TEXT NOT NULL CHECK (change_type IN ('upgrade', 'downgrade', 'cancel', 'reactivate')),
  reason TEXT,
  stripe_event_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.subscription_changes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own subscription changes" ON public.subscription_changes
  FOR SELECT USING (user_id = auth.uid());

-- Index for lookups
CREATE INDEX IF NOT EXISTS idx_subscription_changes_user ON public.subscription_changes(user_id);
CREATE INDEX IF NOT EXISTS idx_subscription_changes_created ON public.subscription_changes(created_at DESC);

-- Grant access
GRANT SELECT ON public.subscription_changes TO authenticated;
