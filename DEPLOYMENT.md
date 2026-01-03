# ProJob Shield - Deployment Guide

This guide covers everything you need to deploy ProJob Shield to production.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Supabase Configuration](#supabase-configuration)
4. [Storage Configuration](#storage-configuration)
5. [Stripe Configuration](#stripe-configuration)
6. [Deployment Options](#deployment-options)
7. [Post-Deployment Checklist](#post-deployment-checklist)
8. [Monitoring and Maintenance](#monitoring-and-maintenance)
9. [Troubleshooting](#troubleshooting)
10. [Security Best Practices](#security-best-practices)

---


## Prerequisites

Before deploying, ensure you have:

- [ ] Node.js 18+ installed
- [ ] A Supabase account and project
- [ ] A Stripe account (with verified business for live payments)
- [ ] A domain name with SSL certificate
- [ ] (Optional) Sentry account for error tracking
- [ ] (Optional) Google Analytics account

---

## Environment Setup

### 1. Create Production Environment File

```bash
cp .env.example .env.production
```

### 2. Configure Required Variables

```env
# Supabase (REQUIRED)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Stripe (REQUIRED for payments)
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your-key

# Application (REQUIRED)
VITE_APP_URL=https://your-domain.com
VITE_APP_NAME=ProJob Shield
VITE_ENABLE_DEMO_MODE=false

# Monitoring (RECOMMENDED)
VITE_ENABLE_ERROR_REPORTING=true
VITE_SENTRY_DSN=your-sentry-dsn
VITE_ENABLE_ANALYTICS=true
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

---

## Supabase Configuration

### 1. Database Setup

Run the following SQL in your Supabase SQL Editor:

```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  avatar_url TEXT,
  phone TEXT,
  company_name TEXT,
  subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'starter', 'professional', 'enterprise')),
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  subscription_status TEXT DEFAULT 'inactive',
  subscription_period_end TIMESTAMPTZ,
  role TEXT DEFAULT 'client' CHECK (role IN ('client', 'contractor', 'admin')),
  email_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_customer_id TEXT,
  status TEXT NOT NULL,
  price_id TEXT,
  quantity INTEGER DEFAULT 1,
  cancel_at_period_end BOOLEAN DEFAULT false,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  canceled_at TIMESTAMPTZ,
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Invoices table
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  stripe_invoice_id TEXT UNIQUE,
  stripe_subscription_id TEXT,
  amount_due INTEGER NOT NULL,
  amount_paid INTEGER DEFAULT 0,
  currency TEXT DEFAULT 'usd',
  status TEXT NOT NULL,
  invoice_pdf TEXT,
  hosted_invoice_url TEXT,
  period_start TIMESTAMPTZ,
  period_end TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Jobs table
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  client_id UUID REFERENCES public.users(id),
  contractor_id UUID REFERENCES public.users(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'disputed', 'cancelled')),
  budget DECIMAL(10,2),
  currency TEXT DEFAULT 'USD',
  deadline TIMESTAMPTZ,
  location TEXT,
  category TEXT,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Proof entries table
CREATE TABLE IF NOT EXISTS public.proof_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id),
  type TEXT NOT NULL CHECK (type IN ('photo', 'video', 'document', 'signature', 'checklist', 'note')),
  title TEXT,
  description TEXT,
  file_url TEXT,
  file_type TEXT,
  file_size INTEGER,
  metadata JSONB DEFAULT '{}',
  location_lat DECIMAL(10,8),
  location_lng DECIMAL(11,8),
  location_address TEXT,
  captured_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proof_entries ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for subscriptions
CREATE POLICY "Users can view own subscriptions" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- RLS Policies for invoices
CREATE POLICY "Users can view own invoices" ON public.invoices
  FOR SELECT USING (auth.uid() = user_id);

-- RLS Policies for jobs
CREATE POLICY "Users can view their jobs" ON public.jobs
  FOR SELECT USING (auth.uid() = client_id OR auth.uid() = contractor_id);

CREATE POLICY "Clients can create jobs" ON public.jobs
  FOR INSERT WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Users can update their jobs" ON public.jobs
  FOR UPDATE USING (auth.uid() = client_id OR auth.uid() = contractor_id);

-- RLS Policies for proof_entries
CREATE POLICY "Users can view proofs for their jobs" ON public.proof_entries
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.jobs 
      WHERE jobs.id = proof_entries.job_id 
      AND (jobs.client_id = auth.uid() OR jobs.contractor_id = auth.uid())
    )
  );

CREATE POLICY "Users can create proofs" ON public.proof_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_stripe_customer ON public.users(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe ON public.subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_invoices_user ON public.invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_jobs_client ON public.jobs(client_id);
CREATE INDEX IF NOT EXISTS idx_jobs_contractor ON public.jobs(contractor_id);
CREATE INDEX IF NOT EXISTS idx_proof_entries_job ON public.proof_entries(job_id);

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, avatar_url, email_verified)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name'),
    NEW.raw_user_meta_data->>'avatar_url',
    (NEW.email_confirmed_at IS NOT NULL)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to sync email verification status
CREATE OR REPLACE FUNCTION public.handle_email_verification_sync()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND (OLD.email_confirmed_at IS NULL) THEN
    UPDATE public.users
    SET 
      email_verified = true,
      updated_at = NOW()
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for email verification sync
DROP TRIGGER IF EXISTS on_auth_user_email_verified ON auth.users;
CREATE TRIGGER on_auth_user_email_verified
  AFTER UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_email_verification_sync();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
```

---

## Storage Configuration

### 1. Create Storage Buckets

In Supabase Dashboard > Storage, create the following buckets:

| Bucket Name | Public | Description |
|-------------|--------|-------------|
| `proof-files` | Yes | Stores proof photos, videos, and documents |
| `chat-attachments` | Yes | Stores chat message attachments |
| `avatars` | Yes | Stores user profile pictures |
| `documents` | No | Stores private documents |

### 2. Enable Storage RLS (CRITICAL)

**IMPORTANT:** You must enable RLS on storage through the Supabase Dashboard:

1. Go to **Storage** > **Policies**
2. For each bucket, click **New Policy**
3. Apply the following policies:

#### proof-files Bucket Policies

**Upload Policy (INSERT):**
```sql
-- Policy name: Allow authenticated uploads
-- Target roles: authenticated
-- WITH CHECK expression:
(bucket_id = 'proof-files' AND (storage.foldername(name))[1] = auth.uid()::text)
```

**View Policy (SELECT):**
```sql
-- Policy name: Allow authenticated viewing
-- Target roles: authenticated
-- USING expression:
(bucket_id = 'proof-files')
```

**Delete Policy (DELETE):**
```sql
-- Policy name: Allow users to delete own files
-- Target roles: authenticated
-- USING expression:
(bucket_id = 'proof-files' AND (storage.foldername(name))[1] = auth.uid()::text)
```

#### chat-attachments Bucket Policies

**Upload Policy (INSERT):**
```sql
-- Policy name: Allow authenticated uploads
-- Target roles: authenticated
-- WITH CHECK expression:
(bucket_id = 'chat-attachments' AND (storage.foldername(name))[1] = auth.uid()::text)
```

**View Policy (SELECT):**
```sql
-- Policy name: Allow authenticated viewing
-- Target roles: authenticated
-- USING expression:
(bucket_id = 'chat-attachments')
```

**Delete Policy (DELETE):**
```sql
-- Policy name: Allow users to delete own files
-- Target roles: authenticated
-- USING expression:
(bucket_id = 'chat-attachments' AND (storage.foldername(name))[1] = auth.uid()::text)
```

#### avatars Bucket Policies

**Upload Policy (INSERT):**
```sql
-- Policy name: Allow authenticated uploads
-- Target roles: authenticated
-- WITH CHECK expression:
(bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text)
```

**View Policy (SELECT):**
```sql
-- Policy name: Allow public viewing
-- Target roles: public
-- USING expression:
(bucket_id = 'avatars')
```

### 3. Email Templates

Configure email templates in Supabase Dashboard > Authentication > Email Templates:

**Confirm Signup:**
```html
<h2>Welcome to ProJob Shield!</h2>
<p>Please confirm your email address by clicking the link below:</p>
<p><a href="{{ .ConfirmationURL }}">Confirm Email</a></p>
```

**Reset Password:**
```html
<h2>Reset Your Password</h2>
<p>Click the link below to reset your password:</p>
<p><a href="{{ .ConfirmationURL }}">Reset Password</a></p>
```

### 4. Authentication Settings

In Supabase Dashboard > Authentication > Settings:

- Enable Email provider
- Set Site URL to your production domain
- Add redirect URLs:
  - `https://your-domain.com/`
  - `https://your-domain.com/verify-email`
  - `https://your-domain.com/reset-password`

---

## Stripe Configuration

### 1. Create Products and Prices

In Stripe Dashboard, create the following products:

| Product | Price ID | Monthly Price | Features |
|---------|----------|---------------|----------|
| Starter | price_starter_monthly | $29/mo | 10 jobs, basic features |
| Professional | price_pro_monthly | $79/mo | 50 jobs, advanced features |
| Enterprise | price_enterprise_monthly | $199/mo | Unlimited, priority support |

### 2. Configure Webhooks

In Stripe Dashboard > Developers > Webhooks:

1. Add endpoint: `https://your-supabase-project.supabase.co/functions/v1/stripe-webhook`
2. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`

3. Copy the webhook signing secret and add to Supabase secrets:
```bash
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_your_secret
```

### 3. Edge Function Secrets

Set the following secrets in Supabase:

```bash
supabase secrets set STRIPE_SECRET_KEY=sk_live_your_secret_key
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

**IMPORTANT:** The `stripe-webhook` edge function now verifies webhook signatures. Without `STRIPE_WEBHOOK_SECRET`, webhooks will still process but with a warning. For production, always set this secret.

---

## Deployment Options

### Option 1: Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Add environment variables in Vercel Dashboard.

### Option 2: Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

### Option 3: Docker

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## Post-Deployment Checklist

### Security
- [ ] HTTPS enabled and forced
- [ ] All environment variables set
- [ ] Demo mode disabled (`VITE_ENABLE_DEMO_MODE=false`)
- [ ] RLS policies active on all tables
- [ ] Storage RLS policies configured (see [Storage Configuration](#storage-configuration))
- [ ] CORS configured in Supabase
- [ ] Rate limiting enabled on edge functions
- [ ] Stripe webhook signature verification enabled

### Functionality
- [ ] User registration works
- [ ] Email verification sends and syncs to public.users
- [ ] Password reset works
- [ ] Stripe checkout completes
- [ ] Webhooks receiving events (check Stripe Dashboard)
- [ ] File uploads working
- [ ] PWA installs correctly

### Monitoring
- [ ] Error tracking configured (Sentry)
- [ ] Analytics tracking (Google Analytics)
- [ ] Database backups enabled
- [ ] Uptime monitoring set up
- [ ] Health check endpoint working

### Performance
- [ ] Assets cached properly
- [ ] Service worker active
- [ ] Lighthouse score > 90

---
## Monitoring and Maintenance


### Health Check Endpoint

The application provides a real health check API endpoint:

```
GET https://your-supabase-project.supabase.co/functions/v1/health-check
```

**Response Example:**
```json
{
  "status": "healthy",
  "timestamp": "2025-12-16T09:00:00.000Z",
  "version": "1.0.0",
  "environment": "production",
  "uptime": 3600,
  "services": [
    { "name": "Database", "status": "healthy", "latency": 45 },
    { "name": "Authentication", "status": "healthy", "latency": 32 },
    { "name": "Storage", "status": "healthy", "latency": 28 },
    { "name": "Stripe", "status": "healthy" },
    { "name": "Edge Functions", "status": "healthy" }
  ],
  "checks": {
    "database": true,
    "auth": true,
    "storage": true,
    "stripe": true,
    "edgeFunctions": true
  }
}
```

**Status Codes:**
- `200` - All services healthy or degraded
- `503` - Critical services unhealthy

### Client-Side Health Check

You can also use the built-in client-side health check:

```typescript
import { runHealthCheck } from '@/lib/healthCheck';

const report = await runHealthCheck();
console.log(report);
```

### Log Monitoring

View logs in:
- Supabase Dashboard > Logs
- Vercel/Netlify Dashboard > Functions
- Sentry Dashboard > Issues

### Database Maintenance

Enable automatic backups in Supabase Dashboard > Database > Backups.

### Updating

```bash
# Pull latest changes
git pull origin main

# Install dependencies
npm ci

# Build
npm run build

# Deploy
vercel --prod
```

---

## Troubleshooting

### Common Issues

**Stripe webhooks not working:**
- Verify webhook URL is correct
- Check webhook signing secret is set (`STRIPE_WEBHOOK_SECRET`)
- View webhook logs in Stripe Dashboard > Developers > Webhooks
- Check edge function logs in Supabase Dashboard

**Authentication issues:**
- Verify Site URL in Supabase
- Check redirect URLs
- Ensure email templates are configured

**Database connection errors:**
- Verify Supabase URL and key
- Check RLS policies
- View database logs

**Storage upload failures:**
- Verify storage RLS policies are configured
- Check bucket exists and is accessible
- Ensure user is authenticated

**Email verification not syncing:**
- Verify the `handle_email_verification_sync` trigger exists
- Check the `on_auth_user_email_verified` trigger is active
- View database logs for errors

### Support

For issues, check:
1. Supabase Discord: https://discord.supabase.com
2. Stripe Support: https://support.stripe.com
3. GitHub Issues: [Your repo issues page]

---

## Security Best Practices

1. **Never commit `.env` files** - Use `.env.example` as a template
2. **Rotate secrets regularly** - Update API keys every 90 days
3. **Enable 2FA** - On Supabase, Stripe, and hosting accounts
4. **Monitor for anomalies** - Set up alerts for unusual activity
5. **Keep dependencies updated** - Run `npm audit` regularly
6. **Use CSP headers** - Already configured in vite.config.ts
7. **Validate all inputs** - Both client and server-side
8. **Verify webhook signatures** - Always use `STRIPE_WEBHOOK_SECRET` in production
9. **Enable storage RLS** - Protect file uploads with proper policies
10. **Use service role key carefully** - Only in edge functions, never in client code

---

*Last updated: December 2025*
