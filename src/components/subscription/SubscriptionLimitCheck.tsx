import React, { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, Crown, Zap, Building2, CheckCircle, ArrowRight, Loader2, RefreshCw, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { supabase } from '@/lib/supabase';
import { PLAN_LIMITS, checkProjectLimit, getFeatureComparison, type SubscriptionTier } from '@/lib/subscriptionLimits';

interface SubscriptionStatus {
  tier: SubscriptionTier;
  status: string;
  monthly_limit: number;
  monthly_used: number;
  monthly_remaining: number;
  can_create_project: boolean;
  is_at_limit: boolean;
  period_end: string | null;
  is_unlimited: boolean;
}

interface ValidationResponse {
  allowed: boolean;
  subscription: SubscriptionStatus;
  message: string;
  upgrade_required: boolean;
  suggested_plan?: string;
}

interface SubscriptionLimitCheckProps {
  onValidationComplete?: (canCreate: boolean, status: SubscriptionStatus | null) => void;
  showUpgradePrompt?: boolean;
  compact?: boolean;
  className?: string;
}

const TIER_ICONS: Record<string, React.ReactNode> = {
  free: <Zap className="h-5 w-5 text-gray-500" />,
  starter: <Zap className="h-5 w-5 text-blue-500" />,
  pro: <Zap className="h-5 w-5 text-blue-500" />,
  enterprise: <Building2 className="h-5 w-5 text-purple-500" />,
};

const TIER_COLORS: Record<string, string> = {
  free: 'bg-gray-100 text-gray-800 border-gray-200',
  starter: 'bg-blue-100 text-blue-800 border-blue-200',
  pro: 'bg-blue-100 text-blue-800 border-blue-200',
  enterprise: 'bg-purple-100 text-purple-800 border-purple-200',
};

// Updated plan prices: Starter $29, Enterprise $199
const PLAN_PRICES: Record<string, { monthly: number; yearly: number }> = {
  starter: { monthly: 29, yearly: 290 }, // $29/mo, $290/year (2 months free)
  enterprise: { monthly: 199, yearly: 1990 }, // $199/mo, $1990/year (2 months free)
};

export function SubscriptionLimitCheck({
  onValidationComplete,
  showUpgradePrompt = true,
  compact = false,
  className = '',
}: SubscriptionLimitCheckProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [validationMessage, setValidationMessage] = useState<string>('');
  const [upgradeRequired, setUpgradeRequired] = useState(false);
  const [suggestedPlan, setSuggestedPlan] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [processingUpgrade, setProcessingUpgrade] = useState(false);

  const checkSubscriptionStatus = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: funcError } = await supabase.functions.invoke('validate-job-creation');

      if (funcError) {
        // If edge function fails, provide a default response for demo mode
        console.warn('Subscription check failed, using defaults:', funcError);
        const defaultStatus: SubscriptionStatus = {
          tier: 'free',
          status: 'active',
          monthly_limit: 3,
          monthly_used: 0,
          monthly_remaining: 3,
          can_create_project: true,
          is_at_limit: false,
          period_end: null,
          is_unlimited: false
        };
        setStatus(defaultStatus);
        setValidationMessage('You can create up to 3 projects during your 14-day free trial.');
        setUpgradeRequired(false);
        if (onValidationComplete) {
          onValidationComplete(true, defaultStatus);
        }
        return;
      }

      const response = data as ValidationResponse;
      
      setStatus(response.subscription);
      setValidationMessage(response.message);
      setUpgradeRequired(response.upgrade_required);
      setSuggestedPlan(response.suggested_plan || null);

      if (onValidationComplete) {
        onValidationComplete(response.allowed, response.subscription);
      }

      // Auto-show upgrade modal if at limit and showUpgradePrompt is enabled
      if (response.upgrade_required && showUpgradePrompt) {
        setShowUpgradeModal(true);
      }
    } catch (err) {
      console.error('Error checking subscription status:', err);
      // Provide default response on error
      const defaultStatus: SubscriptionStatus = {
        tier: 'free',
        status: 'active',
        monthly_limit: 3,
        monthly_used: 0,
        monthly_remaining: 3,
        can_create_project: true,
        is_at_limit: false,
        period_end: null,
        is_unlimited: false
      };
      setStatus(defaultStatus);
      setValidationMessage('You can create up to 3 projects during your 14-day free trial.');
      
      if (onValidationComplete) {
        onValidationComplete(true, defaultStatus);
      }
    } finally {
      setLoading(false);
    }
  }, [onValidationComplete, showUpgradePrompt]);

  useEffect(() => {
    checkSubscriptionStatus();
  }, [checkSubscriptionStatus]);

  const handleUpgrade = async (plan: string) => {
    setProcessingUpgrade(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { plan, billing_period: 'monthly' }
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error('Error creating checkout session:', err);
      setError('Failed to start upgrade process. Please try again.');
    } finally {
      setProcessingUpgrade(false);
    }
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center p-4 ${className}`}>
        <Loader2 className="h-5 w-5 animate-spin text-blue-600 mr-2" />
        <span className="text-sm text-gray-600">Checking subscription status...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-4 bg-red-50 border border-red-200 rounded-lg ${className}`}>
        <div className="flex items-center gap-2 text-red-700">
          <AlertTriangle className="h-5 w-5" />
          <span className="text-sm font-medium">Error checking subscription</span>
        </div>
        <p className="text-sm text-red-600 mt-1">{error}</p>
        <Button
          variant="outline"
          size="sm"
          onClick={checkSubscriptionStatus}
          className="mt-2"
        >
          <RefreshCw className="h-4 w-4 mr-1" />
          Retry
        </Button>
      </div>
    );
  }

  if (!status) return null;

  const progressPercentage = status.is_unlimited 
    ? 0 
    : Math.min(100, (status.monthly_used / status.monthly_limit) * 100);

  const tierLabel = status.tier === 'starter' || status.tier === 'pro' 
    ? 'Starter' 
    : status.tier.charAt(0).toUpperCase() + status.tier.slice(1);

  // Compact view for inline display
  if (compact) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <Badge variant="outline" className={TIER_COLORS[status.tier] || TIER_COLORS.free}>
          {TIER_ICONS[status.tier]}
          <span className="ml-1">{tierLabel}</span>
        </Badge>
        {!status.is_unlimited && (
          <div className="flex items-center gap-2">
            <Progress value={progressPercentage} className="w-24 h-2" />
            <span className="text-xs text-gray-500">
              {status.monthly_used}/{status.monthly_limit} this month
            </span>
          </div>
        )}
        {status.is_at_limit && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowUpgradeModal(true)}
            className="text-amber-600 border-amber-300 hover:bg-amber-50"
          >
            <Crown className="h-3 w-3 mr-1" />
            Upgrade
          </Button>
        )}
      </div>
    );
  }

  // Full view
  return (
    <>
      <Card className={`${className} ${status.is_at_limit ? 'border-amber-300 bg-amber-50/50' : ''}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {TIER_ICONS[status.tier]}
              <CardTitle className="text-lg">{tierLabel} Plan</CardTitle>
            </div>
            <Badge variant="outline" className={TIER_COLORS[status.tier] || TIER_COLORS.free}>
              {status.status === 'active' ? 'Active' : status.status}
            </Badge>
          </div>
          <CardDescription>
            {status.is_unlimited 
              ? 'Unlimited project creation' 
              : `${status.monthly_remaining} of ${status.monthly_limit} projects remaining this month`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!status.is_unlimited && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Monthly Project Usage</span>
                <span className="font-medium">
                  {status.monthly_used} / {status.monthly_limit}
                </span>
              </div>
              <Progress 
                value={progressPercentage} 
                className={`h-2 ${progressPercentage >= 100 ? 'bg-red-100' : progressPercentage >= 80 ? 'bg-amber-100' : ''}`}
              />
              {progressPercentage >= 80 && progressPercentage < 100 && (
                <p className="text-xs text-amber-600 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  You're approaching your monthly project limit
                </p>
              )}
            </div>
          )}

          {status.is_at_limit && (
            <div className="p-3 bg-amber-100 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Monthly Project Limit Reached</p>
                  <p className="text-xs text-amber-700 mt-1">{validationMessage}</p>
                </div>
              </div>
            </div>
          )}

          {status.period_end && (
            <p className="text-xs text-gray-500">
              Current period ends: {new Date(status.period_end).toLocaleDateString()}
            </p>
          )}
        </CardContent>
        {status.is_at_limit && (
          <CardFooter>
            <Button 
              onClick={() => setShowUpgradeModal(true)}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
            >
              <Crown className="h-4 w-4 mr-2" />
              Upgrade to Enterprise for Unlimited Projects
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </CardFooter>
        )}
      </Card>

      {/* Upgrade Modal - Starter vs Enterprise */}
      <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="h-6 w-6 text-purple-500" />
              Upgrade Your Plan
            </DialogTitle>
            <DialogDescription>
              {status.is_at_limit 
                ? "You've reached your monthly project limit. Upgrade to Enterprise for unlimited projects."
                : "Unlock more features and unlimited projects with Enterprise."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid md:grid-cols-2 gap-4 mt-4">
            {/* Starter Plan */}
            <Card className={`relative ${status.tier === 'starter' || status.tier === 'pro' ? 'border-2 border-blue-500' : ''}`}>
              {(status.tier === 'starter' || status.tier === 'pro') && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-blue-500 text-white">Current Plan</Badge>
                </div>
              )}
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-blue-500" />
                  <CardTitle>Starter</CardTitle>
                </div>
                <div className="mt-2">
                  <span className="text-3xl font-bold">${PLAN_PRICES.starter.monthly}</span>
                  <span className="text-gray-500">/month</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-blue-500" />
                    <span><strong>3 new projects</strong> per month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>5 team members per project</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>GPS-verified timestamps</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Branded PDF reports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Client portal access</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>25 GB storage</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button 
                  onClick={() => handleUpgrade('starter')}
                  disabled={processingUpgrade || status.tier === 'starter' || status.tier === 'pro'}
                  className="w-full"
                  variant="outline"
                >
                  {processingUpgrade ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (status.tier === 'starter' || status.tier === 'pro') ? (
                    'Current Plan'
                  ) : (
                    'Get Starter'
                  )}
                </Button>
              </CardFooter>
            </Card>

            {/* Enterprise Plan */}
            <Card className={`relative border-2 border-purple-500 shadow-lg`}>
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-purple-500 text-white">Recommended</Badge>
              </div>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-purple-500" />
                  <CardTitle>Enterprise</CardTitle>
                </div>
                <div className="mt-2">
                  <span className="text-3xl font-bold">${PLAN_PRICES.enterprise.monthly}</span>
                  <span className="text-gray-500">/month</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-purple-500" />
                    <span><strong>Unlimited</strong> projects</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Unlimited team members</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>External contractor invites</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Client approval workflows</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Dispute resolution tools</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>Advanced analytics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>API access (1,000 calls/mo)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>100 GB storage</span>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button 
                  onClick={() => handleUpgrade('enterprise')}
                  disabled={processingUpgrade || status.tier === 'enterprise'}
                  className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                >
                  {processingUpgrade ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : status.tier === 'enterprise' ? (
                    'Current Plan'
                  ) : (
                    'Upgrade to Enterprise'
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>

          <div className="mt-4 text-center text-sm text-gray-500">
            <p>All plans include a 14-day free trial. Cancel anytime.</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Hook for programmatic subscription checking
export function useSubscriptionStatus() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [canCreateProject, setCanCreateProject] = useState(false);

  const checkStatus = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: funcError } = await supabase.functions.invoke('validate-job-creation');

      if (funcError) {
        throw new Error(funcError.message || 'Failed to validate subscription');
      }

      const response = data as ValidationResponse;
      setStatus(response.subscription);
      setCanCreateProject(response.allowed);
    } catch (err) {
      console.error('Error checking subscription status:', err);
      setError(err instanceof Error ? err.message : 'Failed to check subscription status');
      // Default to allowing in demo mode
      setCanCreateProject(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  return {
    loading,
    error,
    status,
    canCreateProject,
    refresh: checkStatus,
  };
}

// Simple status badge component
export function SubscriptionBadge({ className = '' }: { className?: string }) {
  const { status, loading } = useSubscriptionStatus();

  if (loading || !status) return null;

  const tierLabel = status.tier === 'starter' || status.tier === 'pro' 
    ? 'Starter' 
    : status.tier.charAt(0).toUpperCase() + status.tier.slice(1);

  return (
    <Badge variant="outline" className={`${TIER_COLORS[status.tier] || TIER_COLORS.free} ${className}`}>
      {TIER_ICONS[status.tier]}
      <span className="ml-1">{tierLabel}</span>
    </Badge>
  );
}

export default SubscriptionLimitCheck;
