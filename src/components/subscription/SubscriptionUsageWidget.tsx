import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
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
  HardDrive,
  FolderOpen,
  TrendingUp,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  RefreshCw,
  BarChart3,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { supabase } from '@/lib/supabase';
import { PLAN_LIMITS, SubscriptionTier } from '@/lib/subscriptionLimits';

interface ProjectTeamUsage {
  id: string;
  name: string;
  teamCount: number;
  maxTeam: number;
  isAtLimit: boolean;
}

interface SubscriptionUsageData {
  tier: SubscriptionTier;
  status: string;
  // Project limits
  monthlyProjectsUsed: number;
  monthlyProjectsLimit: number;
  projectsRemaining: number;
  isProjectLimitUnlimited: boolean;
  isAtProjectLimit: boolean;
  // Team limits
  teamMembersPerProjectLimit: number;
  isTeamLimitUnlimited: boolean;
  projectTeamUsage: ProjectTeamUsage[];
  // Storage
  storageUsedGB: number;
  storageLimitGB: number;
  storagePercentUsed: number;
  // Reset info
  resetDate: string | null;
  periodEnd: string | null;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

// Calculate time remaining until reset
function calculateTimeRemaining(resetDate: string | null): TimeRemaining {
  if (!resetDate) {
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

// Get usage status color
function getUsageStatusColor(used: number, limit: number, isUnlimited: boolean): {
  bg: string;
  text: string;
  progress: string;
  status: 'safe' | 'warning' | 'danger' | 'unlimited';
} {
  if (isUnlimited) {
    return { bg: 'bg-purple-50', text: 'text-purple-700', progress: 'bg-purple-500', status: 'unlimited' };
  }
  
  const percentage = (used / limit) * 100;
  
  if (percentage >= 100) {
    return { bg: 'bg-red-50', text: 'text-red-700', progress: 'bg-red-500', status: 'danger' };
  }
  if (percentage >= 80) {
    return { bg: 'bg-amber-50', text: 'text-amber-700', progress: 'bg-amber-500', status: 'warning' };
  }
  return { bg: 'bg-green-50', text: 'text-green-700', progress: 'bg-green-500', status: 'safe' };
}

interface SubscriptionUsageWidgetProps {
  onUpgrade?: () => void;
  className?: string;
}

export function SubscriptionUsageWidget({ onUpgrade, className = '' }: SubscriptionUsageWidgetProps) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [usageData, setUsageData] = useState<SubscriptionUsageData | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining | null>(null);
  const [showProjectDetails, setShowProjectDetails] = useState(false);
  const [processingUpgrade, setProcessingUpgrade] = useState(false);

  // Fetch subscription usage data
  const fetchUsageData = useCallback(async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setRefreshing(true);
    
    try {
      // Fetch subscription validation data
      const { data: subscriptionData, error: subError } = await supabase.functions.invoke('validate-job-creation');
      
      if (subError) {
        console.warn('Failed to fetch subscription data:', subError);
      }

      // Get subscription info
      const subscription = subscriptionData?.subscription || {
        tier: 'starter',
        status: 'active',
        monthly_limit: 3,
        monthly_used: 0,
        monthly_remaining: 3,
        is_unlimited: false,
        is_at_limit: false,
        reset_date: null,
        period_end: null
      };

      const tier = (subscription.tier || 'starter') as SubscriptionTier;
      const planLimits = PLAN_LIMITS[tier] || PLAN_LIMITS.starter;

      // Mock project team usage data (in production, this would come from the API)
      const mockProjectTeamUsage: ProjectTeamUsage[] = [
        { id: '1', name: 'Kitchen Renovation', teamCount: 4, maxTeam: planLimits.maxTeamMembersPerProject, isAtLimit: false },
        { id: '2', name: 'Bathroom Remodel', teamCount: 5, maxTeam: planLimits.maxTeamMembersPerProject, isAtLimit: planLimits.maxTeamMembersPerProject !== -1 && 5 >= planLimits.maxTeamMembersPerProject },
        { id: '3', name: 'Deck Construction', teamCount: 2, maxTeam: planLimits.maxTeamMembersPerProject, isAtLimit: false },
      ].filter((_, index) => index < subscription.monthly_used || subscription.monthly_used === 0);

      // Mock storage usage (in production, this would come from the API)
      const mockStorageUsedGB = 8.5;

      const data: SubscriptionUsageData = {
        tier,
        status: subscription.status,
        // Project limits
        monthlyProjectsUsed: subscription.monthly_used,
        monthlyProjectsLimit: subscription.monthly_limit,
        projectsRemaining: subscription.monthly_remaining,
        isProjectLimitUnlimited: subscription.is_unlimited,
        isAtProjectLimit: subscription.is_at_limit,
        // Team limits
        teamMembersPerProjectLimit: planLimits.maxTeamMembersPerProject,
        isTeamLimitUnlimited: planLimits.maxTeamMembersPerProject === -1,
        projectTeamUsage: subscription.is_unlimited ? [] : mockProjectTeamUsage,
        // Storage
        storageUsedGB: mockStorageUsedGB,
        storageLimitGB: planLimits.maxStorageGB,
        storagePercentUsed: (mockStorageUsedGB / planLimits.maxStorageGB) * 100,
        // Reset info
        resetDate: subscription.reset_date,
        periodEnd: subscription.period_end
      };

      setUsageData(data);
      setTimeRemaining(calculateTimeRemaining(subscription.reset_date));
    } catch (err) {
      console.error('Error fetching usage data:', err);
      // Set default data on error
      setUsageData({
        tier: 'starter',
        status: 'active',
        monthlyProjectsUsed: 0,
        monthlyProjectsLimit: 3,
        projectsRemaining: 3,
        isProjectLimitUnlimited: false,
        isAtProjectLimit: false,
        teamMembersPerProjectLimit: 5,
        isTeamLimitUnlimited: false,
        projectTeamUsage: [],
        storageUsedGB: 0,
        storageLimitGB: 25,
        storagePercentUsed: 0,
        resetDate: null,
        periodEnd: null
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchUsageData();
  }, [fetchUsageData]);

  // Update countdown every second
  useEffect(() => {
    if (!usageData?.resetDate && !usageData) return;

    const interval = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining(usageData?.resetDate || null));
    }, 1000);

    return () => clearInterval(interval);
  }, [usageData?.resetDate]);

  // Handle upgrade
  const handleUpgrade = async () => {
    if (onUpgrade) {
      onUpgrade();
      return;
    }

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

  // Format reset date
  const formattedResetDate = useMemo(() => {
    if (!usageData?.resetDate) {
      const now = new Date();
      const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      return nextMonth.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric'
      });
    }
    return new Date(usageData.resetDate).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  }, [usageData?.resetDate]);

  // Get tier display info
  const tierInfo = useMemo(() => {
    if (!usageData) return { label: 'Loading...', icon: Zap, color: 'text-gray-500' };
    
    switch (usageData.tier) {
      case 'enterprise':
        return { label: 'Enterprise', icon: Building2, color: 'text-purple-600' };
      case 'starter':
      case 'pro':
        return { label: 'Starter', icon: Zap, color: 'text-blue-600' };
      default:
        return { label: 'Free Trial', icon: Shield, color: 'text-gray-600' };
    }
  }, [usageData?.tier]);

  // Calculate if approaching any limits
  const isApproachingLimits = useMemo(() => {
    if (!usageData || usageData.isProjectLimitUnlimited) return false;
    
    const projectWarning = usageData.projectsRemaining <= 1;
    const storageWarning = usageData.storagePercentUsed >= 80;
    const teamWarning = usageData.projectTeamUsage.some(p => 
      !usageData.isTeamLimitUnlimited && p.teamCount >= p.maxTeam - 1
    );
    
    return projectWarning || storageWarning || teamWarning;
  }, [usageData]);

  // Get project usage colors
  const projectUsageColors = useMemo(() => {
    if (!usageData) return getUsageStatusColor(0, 1, false);
    return getUsageStatusColor(
      usageData.monthlyProjectsUsed, 
      usageData.monthlyProjectsLimit, 
      usageData.isProjectLimitUnlimited
    );
  }, [usageData]);

  // Get storage usage colors
  const storageUsageColors = useMemo(() => {
    if (!usageData) return getUsageStatusColor(0, 1, false);
    return getUsageStatusColor(
      usageData.storageUsedGB, 
      usageData.storageLimitGB, 
      false
    );
  }, [usageData]);

  if (loading) {
    return (
      <Card className={`${className}`}>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </CardContent>
      </Card>
    );
  }

  if (!usageData) {
    return (
      <Card className={`${className}`}>
        <CardContent className="flex items-center justify-center py-12">
          <p className="text-gray-500">Unable to load subscription data</p>
        </CardContent>
      </Card>
    );
  }

  const TierIcon = tierInfo.icon;
  const isEnterprise = usageData.tier === 'enterprise';

  return (
    <Card className={`overflow-hidden ${className}`}>
      {/* Header */}
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${isEnterprise ? 'bg-purple-100' : 'bg-blue-100'}`}>
              <TierIcon className={`h-5 w-5 ${tierInfo.color}`} />
            </div>
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                Subscription Usage
                {isEnterprise && (
                  <Badge className="bg-purple-100 text-purple-700 border-0 text-xs">
                    <Crown className="h-3 w-3 mr-1" />
                    Enterprise
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {isEnterprise ? 'Unlimited access to all features' : `${tierInfo.label} Plan - $29/mo`}
              </CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchUsageData(true)}
            disabled={refreshing}
            className="text-gray-500 hover:text-gray-700"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* Approaching Limits Warning */}
        {isApproachingLimits && !isEnterprise && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-amber-800 text-sm">Approaching Usage Limits</h4>
                <p className="text-amber-700 text-xs mt-1">
                  You're close to one or more plan limits. Upgrade to Enterprise for unlimited access.
                </p>
              </div>
              <Button
                size="sm"
                onClick={handleUpgrade}
                disabled={processingUpgrade}
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs"
              >
                {processingUpgrade ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Upgrade'}
              </Button>
            </div>
          </div>
        )}

        {/* Projects Usage */}
        <div className={`rounded-xl p-4 ${projectUsageColors.bg} border border-opacity-50`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <FolderOpen className={`h-4 w-4 ${projectUsageColors.text}`} />
              <span className="font-medium text-gray-900 text-sm">Monthly Projects</span>
            </div>
            {usageData.isProjectLimitUnlimited ? (
              <Badge className="bg-purple-100 text-purple-700 border-0 text-xs">
                <Infinity className="h-3 w-3 mr-1" />
                Unlimited
              </Badge>
            ) : (
              <span className={`text-sm font-semibold ${projectUsageColors.text}`}>
                {usageData.monthlyProjectsUsed}/{usageData.monthlyProjectsLimit}
              </span>
            )}
          </div>

          {!usageData.isProjectLimitUnlimited && (
            <>
              <Progress 
                value={(usageData.monthlyProjectsUsed / usageData.monthlyProjectsLimit) * 100} 
                className="h-2 mb-2"
              />
              <div className="flex items-center justify-between text-xs">
                <span className={projectUsageColors.text}>
                  {usageData.projectsRemaining} project{usageData.projectsRemaining !== 1 ? 's' : ''} remaining
                </span>
                {usageData.isAtProjectLimit && (
                  <Badge variant="destructive" className="text-xs">At Limit</Badge>
                )}
              </div>
            </>
          )}
        </div>

        {/* Reset Countdown */}
        {!usageData.isProjectLimitUnlimited && timeRemaining && (
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-slate-600" />
              <span className="font-medium text-gray-900 text-sm">Limit Resets In</span>
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              <div className="text-center">
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 py-2 px-1">
                  <span className="text-xl font-bold text-slate-900">{timeRemaining.days}</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">Days</span>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 py-2 px-1">
                  <span className="text-xl font-bold text-slate-900">{timeRemaining.hours}</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">Hours</span>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 py-2 px-1">
                  <span className="text-xl font-bold text-slate-900">{timeRemaining.minutes}</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">Mins</span>
              </div>
              <div className="text-center">
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 py-2 px-1">
                  <span className="text-xl font-bold text-slate-900 tabular-nums">{timeRemaining.seconds}</span>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">Secs</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-slate-500">
              <Calendar className="h-3 w-3" />
              <span>Resets on {formattedResetDate}</span>
            </div>
          </div>
        )}

        {/* Team Members Per Project */}
        <Collapsible open={showProjectDetails} onOpenChange={setShowProjectDetails}>
          <div className="bg-blue-50 rounded-xl border border-blue-200">
            <CollapsibleTrigger className="w-full p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-gray-900 text-sm">Team Members Per Project</span>
                </div>
                <div className="flex items-center gap-2">
                  {usageData.isTeamLimitUnlimited ? (
                    <Badge className="bg-purple-100 text-purple-700 border-0 text-xs">
                      <Infinity className="h-3 w-3 mr-1" />
                      Unlimited
                    </Badge>
                  ) : (
                    <span className="text-sm text-blue-700">
                      Max {usageData.teamMembersPerProjectLimit}/project
                    </span>
                  )}
                  {showProjectDetails ? (
                    <ChevronUp className="h-4 w-4 text-blue-600" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-blue-600" />
                  )}
                </div>
              </div>
            </CollapsibleTrigger>
            
            <CollapsibleContent>
              <div className="px-4 pb-4 space-y-3">
                {usageData.projectTeamUsage.length > 0 ? (
                  usageData.projectTeamUsage.map((project) => {
                    const teamColors = getUsageStatusColor(
                      project.teamCount, 
                      project.maxTeam, 
                      usageData.isTeamLimitUnlimited
                    );
                    
                    return (
                      <div key={project.id} className="bg-white rounded-lg p-3 border border-blue-100">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-800 truncate flex-1 mr-2">
                            {project.name}
                          </span>
                          {usageData.isTeamLimitUnlimited ? (
                            <span className="text-xs text-purple-600">{project.teamCount} members</span>
                          ) : (
                            <span className={`text-xs font-medium ${teamColors.text}`}>
                              {project.teamCount}/{project.maxTeam}
                            </span>
                          )}
                        </div>
                        {!usageData.isTeamLimitUnlimited && (
                          <Progress 
                            value={(project.teamCount / project.maxTeam) * 100} 
                            className="h-1.5"
                          />
                        )}
                        {project.isAtLimit && (
                          <div className="flex items-center gap-1 mt-2">
                            <AlertTriangle className="h-3 w-3 text-amber-500" />
                            <span className="text-xs text-amber-600">At team limit</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-4 text-sm text-gray-500">
                    {usageData.isTeamLimitUnlimited 
                      ? 'Unlimited team members per project' 
                      : 'No active projects yet'}
                  </div>
                )}
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>

        {/* Storage Usage */}
        <div className={`rounded-xl p-4 ${storageUsageColors.bg} border border-opacity-50`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <HardDrive className={`h-4 w-4 ${storageUsageColors.text}`} />
              <span className="font-medium text-gray-900 text-sm">Storage</span>
            </div>
            <span className={`text-sm font-semibold ${storageUsageColors.text}`}>
              {usageData.storageUsedGB.toFixed(1)} / {usageData.storageLimitGB} GB
            </span>
          </div>

          <Progress 
            value={usageData.storagePercentUsed} 
            className="h-2 mb-2"
          />
          
          <div className="flex items-center justify-between text-xs">
            <span className={storageUsageColors.text}>
              {(usageData.storageLimitGB - usageData.storageUsedGB).toFixed(1)} GB available
            </span>
            <span className="text-gray-500">
              {usageData.storagePercentUsed.toFixed(0)}% used
            </span>
          </div>
        </div>

        {/* Upgrade CTA for non-Enterprise users */}
        {!isEnterprise && (
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-4 text-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Crown className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold">Upgrade to Enterprise</h4>
                <p className="text-purple-100 text-xs mt-0.5">
                  Unlimited projects, team members & 100GB storage
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold">$199</span>
                <span className="text-purple-200 text-sm">/mo</span>
              </div>
              <Button
                onClick={handleUpgrade}
                disabled={processingUpgrade}
                className="bg-white text-purple-600 hover:bg-purple-50 text-sm"
              >
                {processingUpgrade ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Upgrade
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Enterprise Benefits */}
        {isEnterprise && (
          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-4 border border-purple-200">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-purple-600" />
              <span className="font-medium text-purple-800 text-sm">Enterprise Benefits Active</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2 text-xs text-purple-700">
                <CheckCircle className="h-3 w-3" />
                <span>Unlimited Projects</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-700">
                <CheckCircle className="h-3 w-3" />
                <span>Unlimited Team</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-700">
                <CheckCircle className="h-3 w-3" />
                <span>100GB Storage</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-purple-700">
                <CheckCircle className="h-3 w-3" />
                <span>Priority Support</span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Stats Footer */}
        <div className="pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <BarChart3 className="h-3 w-3" />
              <span>Usage this billing period</span>
            </div>
            <span>
              {usageData.periodEnd 
                ? `Renews ${new Date(usageData.periodEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                : 'Monthly billing'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default SubscriptionUsageWidget;
