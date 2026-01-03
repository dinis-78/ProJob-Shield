import React, { useState, useEffect, useMemo } from 'react';
import { 
  AlertTriangle, 
  Crown, 
  Clock, 
  Zap, 
  Building2, 
  CheckCircle, 
  ArrowRight, 
  Loader2,
  Calendar,
  Infinity,
  Users,
  Target,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { supabase } from '@/lib/supabase';

interface ProjectLimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  monthlyUsed: number;
  monthlyLimit: number;
  resetDate: string | null;
  tier: string;
}

// Plan prices
const PLAN_PRICES = {
  starter: { monthly: 29, yearly: 290 },
  enterprise: { monthly: 199, yearly: 1990 }
};

// Calculate time remaining until reset
function calculateTimeRemaining(resetDate: string | null): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
} {
  if (!resetDate) {
    // Default to next month
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const diff = nextMonth.getTime() - now.getTime();
    
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((diff % (1000 * 60)) / 1000),
      totalMs: diff
    };
  }

  const now = new Date();
  const reset = new Date(resetDate);
  const diff = Math.max(0, reset.getTime() - now.getTime());

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
    totalMs: diff
  };
}

export function ProjectLimitModal({
  isOpen,
  onClose,
  monthlyUsed,
  monthlyLimit,
  resetDate,
  tier
}: ProjectLimitModalProps) {
  const [timeRemaining, setTimeRemaining] = useState(calculateTimeRemaining(resetDate));
  const [processingUpgrade, setProcessingUpgrade] = useState(false);
  const [showPlanComparison, setShowPlanComparison] = useState(false);

  // Update countdown every second
  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining(resetDate));
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, resetDate]);

  // Format reset date for display
  const formattedResetDate = useMemo(() => {
    if (!resetDate) {
      const now = new Date();
      const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      return nextMonth.toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric',
        year: 'numeric'
      });
    }
    return new Date(resetDate).toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    });
  }, [resetDate]);

  const handleUpgrade = async () => {
    setProcessingUpgrade(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { plan: 'enterprise', billing_period: 'monthly' }
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error('Error creating checkout session:', err);
      alert('Failed to start upgrade process. Please try again.');
    } finally {
      setProcessingUpgrade(false);
    }
  };

  const tierLabel = tier === 'starter' || tier === 'pro' ? 'Starter' : 
    tier.charAt(0).toUpperCase() + tier.slice(1);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-100 rounded-full">
              <AlertTriangle className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <DialogTitle className="text-xl">Monthly Project Limit Reached</DialogTitle>
              <DialogDescription className="mt-1">
                You've created {monthlyUsed} of {monthlyLimit} projects this month
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Limit Explanation */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-amber-800 text-sm">
              Your <span className="font-semibold">{tierLabel}</span> plan allows up to{' '}
              <span className="font-semibold">{monthlyLimit} new projects per month</span>.
              Upgrade to Enterprise for unlimited projects.
            </p>
          </div>

          {/* Countdown Timer */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-5 border border-slate-200">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-5 w-5 text-slate-600" />
              <span className="text-sm font-medium text-slate-700">Your limit resets in:</span>
            </div>
            
            <div className="grid grid-cols-4 gap-3">
              <div className="text-center">
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-3">
                  <span className="text-2xl font-bold text-slate-900">{timeRemaining.days}</span>
                </div>
                <span className="text-xs text-slate-500 mt-1 block">Days</span>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-3">
                  <span className="text-2xl font-bold text-slate-900">{timeRemaining.hours}</span>
                </div>
                <span className="text-xs text-slate-500 mt-1 block">Hours</span>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-3">
                  <span className="text-2xl font-bold text-slate-900">{timeRemaining.minutes}</span>
                </div>
                <span className="text-xs text-slate-500 mt-1 block">Minutes</span>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-3">
                  <span className="text-2xl font-bold text-slate-900 tabular-nums">{timeRemaining.seconds}</span>
                </div>
                <span className="text-xs text-slate-500 mt-1 block">Seconds</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 mt-4 text-sm text-slate-600">
              <Calendar className="h-4 w-4" />
              <span>Resets on {formattedResetDate}</span>
            </div>
          </div>

          {/* Upgrade CTA */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-5 text-white">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-white/20 rounded-lg">
                <Crown className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg">Upgrade to Enterprise</h3>
                <p className="text-purple-100 text-sm mt-1">
                  Get unlimited projects, unlimited team members, and advanced features
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge variant="secondary" className="bg-white/20 text-white border-0">
                    <Infinity className="h-3 w-3 mr-1" />
                    Unlimited Projects
                  </Badge>
                  <Badge variant="secondary" className="bg-white/20 text-white border-0">
                    <Users className="h-3 w-3 mr-1" />
                    Unlimited Team
                  </Badge>
                </div>
              </div>
            </div>
            
            <div className="mt-4 flex items-center justify-between">
              <div>
                <span className="text-2xl font-bold">${PLAN_PRICES.enterprise.monthly}</span>
                <span className="text-purple-200">/month</span>
              </div>
              <Button
                onClick={handleUpgrade}
                disabled={processingUpgrade}
                className="bg-white text-purple-600 hover:bg-purple-50"
              >
                {processingUpgrade ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    Upgrade Now
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Compare Plans Toggle */}
          <button
            onClick={() => setShowPlanComparison(!showPlanComparison)}
            className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {showPlanComparison ? 'Hide plan comparison' : 'Compare Starter vs Enterprise'}
          </button>

          {/* Plan Comparison */}
          {showPlanComparison && (
            <div className="grid md:grid-cols-2 gap-4">
              {/* Starter Plan */}
              <Card className="border-2 border-blue-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-blue-500" />
                    <CardTitle className="text-base">Starter</CardTitle>
                    <Badge className="bg-blue-100 text-blue-700 border-0 ml-auto">Current</Badge>
                  </div>
                  <div className="mt-2">
                    <span className="text-2xl font-bold">${PLAN_PRICES.starter.monthly}</span>
                    <span className="text-gray-500">/mo</span>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2 text-amber-600">
                      <Target className="h-4 w-4" />
                      <span><strong>3 projects</strong>/month</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>5 team members/project</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>25 GB storage</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>GPS verification</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>Branded reports</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Enterprise Plan */}
              <Card className="border-2 border-purple-500 shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-purple-500" />
                    <CardTitle className="text-base">Enterprise</CardTitle>
                    <Badge className="bg-purple-100 text-purple-700 border-0 ml-auto">Recommended</Badge>
                  </div>
                  <div className="mt-2">
                    <span className="text-2xl font-bold">${PLAN_PRICES.enterprise.monthly}</span>
                    <span className="text-gray-500">/mo</span>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2 text-purple-600 font-medium">
                      <Infinity className="h-4 w-4" />
                      <span><strong>Unlimited</strong> projects</span>
                    </li>
                    <li className="flex items-center gap-2 text-purple-600 font-medium">
                      <Users className="h-4 w-4" />
                      <span><strong>Unlimited</strong> team members</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span>100 GB storage</span>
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
                      <span>API access</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-between items-center pt-4 border-t">
          <Button variant="ghost" onClick={onClose}>
            Maybe Later
          </Button>
          <Button
            onClick={handleUpgrade}
            disabled={processingUpgrade}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
          >
            {processingUpgrade ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Processing...
              </>
            ) : (
              <>
                <Crown className="h-4 w-4 mr-2" />
                Upgrade to Enterprise
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ProjectLimitModal;
