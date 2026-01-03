import React, { useState, useEffect, useCallback } from 'react';
import { User, Job } from '@/types';
import { BriefcaseIcon, CameraIcon, DocumentIcon, ChartIcon, PlusIcon, ChevronRightIcon, ScaleIcon, AlertIcon, StarIcon, CheckCircleIcon } from '@/components/icons/Icons';
import JobCard from './JobCard';
import { Zap, TrendingUp, Crown, ArrowUpRight, Sparkles, Target, Clock, CheckCircle, Shield, FileText, Users, CreditCard, AlertTriangle, Building2, Loader2, Infinity } from 'lucide-react';
import { trackFeatureLimitHit, trackStarterToProConversion } from '@/lib/conversionTracking';
import { useTranslation } from '@/i18n/I18nContext';
import { supabase } from '@/lib/supabase';
import { ProjectLimitModal } from '@/components/subscription/ProjectLimitModal';
import { SubscriptionUsageWidget } from '@/components/subscription/SubscriptionUsageWidget';
import { Progress } from '@/components/ui/progress';

interface SubscriptionStatus {
  tier: string;
  status: string;
  monthly_limit: number;
  monthly_used: number;
  monthly_remaining: number;
  can_create_project: boolean;
  is_at_limit: boolean;
  period_end: string | null;
  reset_date: string | null;
  is_unlimited: boolean;
}

interface DashboardHomeProps {
  user: User;
  jobs: Job[];
  onNewJob: () => void;
  onViewJob: (job: Job) => void;
  onAddProof: (job: Job) => void;
  onViewAllJobs: () => void;
}

const DashboardHome: React.FC<DashboardHomeProps> = ({ 
  user, 
  jobs, 
  onNewJob, 
  onViewJob, 
  onAddProof,
  onViewAllJobs 
}) => {
  const { t } = useTranslation();
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [loadingSubscription, setLoadingSubscription] = useState(true);
  
  const activeJobs = jobs.filter(j => j.status === 'active' || j.status === 'pending' || j.status === 'in_progress');
  const completedJobs = jobs.filter(j => j.status === 'completed');
  const disputedJobs = jobs.filter(j => j.status === 'disputed');
  const totalValue = jobs.reduce((sum, j) => sum + (j.contract_amount || j.budget || 0), 0);

  // Fetch subscription status
  const fetchSubscriptionStatus = useCallback(async () => {
    setLoadingSubscription(true);
    try {
      const { data, error } = await supabase.functions.invoke('validate-job-creation');

      if (error) {
        console.warn('Subscription check failed, using defaults:', error);
        setSubscriptionStatus({
          tier: 'free',
          status: 'active',
          monthly_limit: 3,
          monthly_used: 0,
          monthly_remaining: 3,
          can_create_project: true,
          is_at_limit: false,
          period_end: null,
          reset_date: null,
          is_unlimited: false
        });
        return;
      }

      setSubscriptionStatus(data.subscription);
    } catch (err) {
      console.error('Error fetching subscription status:', err);
      setSubscriptionStatus({
        tier: 'free',
        status: 'active',
        monthly_limit: 3,
        monthly_used: 0,
        monthly_remaining: 3,
        can_create_project: true,
        is_at_limit: false,
        period_end: null,
        reset_date: null,
        is_unlimited: false
      });
    } finally {
      setLoadingSubscription(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscriptionStatus();
  }, [fetchSubscriptionStatus]);

  // Determine tier info from subscription status
  const tier = subscriptionStatus?.tier || user.subscription_tier || 'free';
  const isStarterTier = tier === 'free' || tier === 'starter' || tier === 'pro';
  const isEnterprise = tier === 'enterprise' || tier === 'premium';
  const isAtLimit = subscriptionStatus?.is_at_limit ?? false;
  const isNearLimit = subscriptionStatus ? 
    !subscriptionStatus.is_unlimited && subscriptionStatus.monthly_remaining === 1 : false;

  // Mock pending proofs count
  const pendingProofs = 5;

  useEffect(() => {
    if (isAtLimit && subscriptionStatus) {
      trackFeatureLimitHit('job_limit', tier, user.id);
    }
  }, [isAtLimit, tier, user.id, subscriptionStatus]);

  const handleNewJob = () => {
    if (isAtLimit && subscriptionStatus) {
      setShowLimitModal(true);
      trackStarterToProConversion(user.id, 'job_limit_reached');
    } else {
      onNewJob();
    }
  };

  const getSubscriptionInfo = () => {
    if (isEnterprise) {
      return { label: 'Enterprise', color: 'from-purple-500 to-pink-500', icon: Building2, price: '$199/mo' };
    }
    if (tier === 'starter' || tier === 'pro') {
      return { label: 'Starter', color: 'from-blue-500 to-cyan-500', icon: Zap, price: '$29/mo' };
    }
    return { label: 'Free Trial', color: 'from-gray-400 to-gray-500', icon: Shield, price: 'Free' };
  };

  const subscriptionInfo = getSubscriptionInfo();

  // Dashboard stat cards
  const statCards = [
    { 
      id: 'active',
      label: t('dashboard.stats.activeJobs'), 
      value: activeJobs.length, 
      icon: BriefcaseIcon, 
      bgGradient: 'from-blue-500 to-blue-600',
      lightBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      trend: '+2 this week',
      onClick: onViewAllJobs
    },
    { 
      id: 'completed',
      label: t('dashboard.stats.completedJobs'), 
      value: completedJobs.length, 
      icon: CheckCircle, 
      bgGradient: 'from-green-500 to-emerald-600',
      lightBg: 'bg-green-50',
      iconColor: 'text-green-600',
      trend: '+5 this month',
      onClick: onViewAllJobs
    },
    { 
      id: 'proofs',
      label: t('dashboard.stats.pendingApprovals'), 
      value: pendingProofs, 
      icon: CameraIcon, 
      bgGradient: 'from-orange-500 to-amber-600',
      lightBg: 'bg-orange-50',
      iconColor: 'text-orange-600',
      trend: 'Needs attention',
      isWarning: pendingProofs > 0,
      onClick: () => {}
    },
    { 
      id: 'subscription',
      label: t('sidebar.billing'), 
      value: subscriptionInfo.label, 
      icon: subscriptionInfo.icon, 
      bgGradient: subscriptionInfo.color,
      lightBg: isEnterprise ? 'bg-purple-50' : tier === 'starter' || tier === 'pro' ? 'bg-blue-50' : 'bg-gray-50',
      iconColor: isEnterprise ? 'text-purple-600' : tier === 'starter' || tier === 'pro' ? 'text-blue-600' : 'text-gray-600',
      trend: subscriptionInfo.price,
      onClick: () => {}
    },
  ];

  const recentActivity = [
    { action: 'Added photo proof', job: 'Kitchen Renovation', time: '2 hours ago', type: 'proof' },
    { action: 'Generated PDF report', job: 'Bathroom Remodel', time: '5 hours ago', type: 'report' },
    { action: 'Created new job', job: 'Deck Construction', time: '1 day ago', type: 'job' },
    { action: 'Completed milestone', job: 'Roof Replacement', time: '2 days ago', type: 'milestone' },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'proof': return <CameraIcon className="w-4 h-4 text-blue-500" />;
      case 'report': return <FileText className="w-4 h-4 text-purple-500" />;
      case 'job': return <BriefcaseIcon className="w-4 h-4 text-green-500" />;
      case 'milestone': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  // Calculate progress percentage for project usage
  const projectUsagePercent = subscriptionStatus && !subscriptionStatus.is_unlimited
    ? Math.min(100, (subscriptionStatus.monthly_used / subscriptionStatus.monthly_limit) * 100)
    : 0;

  return (
    <div className="p-6 lg:p-8 bg-gray-50 min-h-full">
      {/* Project Limit Modal */}
      {showLimitModal && subscriptionStatus && (
        <ProjectLimitModal
          isOpen={showLimitModal}
          onClose={() => setShowLimitModal(false)}
          monthlyUsed={subscriptionStatus.monthly_used}
          monthlyLimit={subscriptionStatus.monthly_limit}
          resetDate={subscriptionStatus.reset_date}
          tier={subscriptionStatus.tier}
        />
      )}

      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
          {t('dashboard.welcome')}, {user.full_name?.split(' ')[0] || 'there'}!
        </h1>
        <p className="text-gray-500">
          {t('dashboard.overview')}
        </p>
      </div>

      {/* Dispute Alert Banner */}
      {disputedJobs.length > 0 && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h4 className="font-semibold text-red-800">Active Disputes</h4>
              <p className="text-sm text-red-600">
                You have {disputedJobs.length} job{disputedJobs.length > 1 ? 's' : ''} with active disputes requiring attention.
              </p>
            </div>
          </div>
          <button
            onClick={() => disputedJobs[0] && onViewJob(disputedJobs[0])}
            className="px-5 py-2.5 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-red-600/30"
          >
            View Disputes
          </button>
        </div>
      )}

      {/* Stats Cards Grid - Premium Card Design */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((stat) => {
          const IconComponent = stat.icon;
          return (
            <button
              key={stat.id}
              onClick={stat.onClick}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all duration-300 text-left group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 ${stat.lightBg} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <IconComponent className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
                {stat.isWarning && (
                  <span className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></span>
                )}
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm font-medium text-gray-500 mb-2">{stat.label}</div>
              <div className={`text-xs ${stat.isWarning ? 'text-orange-600' : 'text-gray-400'}`}>
                {stat.trend}
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Actions CTA */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-cyan-600 rounded-2xl p-6 mb-8 text-white shadow-xl shadow-blue-600/20">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold mb-1">Ready to document your work?</h2>
            <p className="text-blue-100">Create a new job or add proof to an existing one.</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleNewJob}
              disabled={isAtLimit}
              className={`flex items-center gap-2 px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-colors shadow-lg ${
                isAtLimit ? 'opacity-90 cursor-not-allowed' : ''
              }`}
            >
              {isAtLimit ? (
                <>
                  <Crown className="w-5 h-5" />
                  Upgrade to Add Jobs
                </>
              ) : (
                <>
                  <PlusIcon className="w-5 h-5" />
                  New Job
                </>
              )}
            </button>
            <button
              onClick={onViewAllJobs}
              className="px-6 py-3 bg-white/20 text-white font-semibold rounded-xl hover:bg-white/30 transition-colors backdrop-blur-sm"
            >
              View All Jobs
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent Jobs */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-gray-900">Recent Jobs</h2>
            <button
              onClick={onViewAllJobs}
              className="text-blue-600 font-medium hover:text-blue-700 flex items-center gap-1 text-sm"
            >
              View All
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
          
          {jobs.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-5">
              {jobs.slice(0, 4).map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onView={onViewJob}
                  onAddProof={onAddProof}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
              <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl flex items-center justify-center">
                <BriefcaseIcon className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Create your first protected job</h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                Start documenting your work with timestamped photos, GPS verification, and professional reports.
              </p>
              <button
                onClick={handleNewJob}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all shadow-lg hover:shadow-blue-500/25"
              >
                <PlusIcon className="w-5 h-5" />
                Create Your First Job
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Content */}
        <div className="space-y-6">
          {/* Subscription Usage Widget - Only show for Starter users */}
          {isStarterTier && (
            <SubscriptionUsageWidget 
              onUpgrade={() => setShowLimitModal(true)}
              className="shadow-sm"
            />
          )}

          {/* Recent Activity */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="divide-y divide-gray-100">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 text-sm">{activity.action}</div>
                        <div className="text-sm text-gray-500 truncate">{activity.job}</div>
                        <div className="text-xs text-gray-400 mt-1">{activity.time}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-gray-50 border-t border-gray-100">
                <button className="w-full text-center text-blue-600 font-medium hover:text-blue-700 text-sm">
                  View All Activity
                </button>
              </div>
            </div>
          </div>

          {/* Trust Score Card */}
          <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-5 text-white shadow-lg shadow-emerald-500/30">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-6 h-6" />
              <h3 className="font-bold">Trust Score</h3>
            </div>
            <div className="text-4xl font-bold mb-2">98%</div>
            <p className="text-sm text-emerald-100 mb-4">
              Your proof documentation is excellent. Keep it up!
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white/20 rounded-lg py-2 px-1">
                <div className="text-lg font-bold">47</div>
                <div className="text-xs text-emerald-100">Proofs</div>
              </div>
              <div className="bg-white/20 rounded-lg py-2 px-1">
                <div className="text-lg font-bold">100%</div>
                <div className="text-xs text-emerald-100">GPS</div>
              </div>
              <div className="bg-white/20 rounded-lg py-2 px-1">
                <div className="text-lg font-bold">0</div>
                <div className="text-xs text-emerald-100">Disputes</div>
              </div>
            </div>
          </div>

          {/* Enterprise Benefits Card - Only show for Enterprise users */}
          {isEnterprise && (
            <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl p-5 text-white shadow-lg shadow-purple-500/30">
              <div className="flex items-center gap-3 mb-3">
                <Crown className="w-6 h-6" />
                <h3 className="font-bold">Enterprise Plan</h3>
              </div>
              <p className="text-sm text-purple-100 mb-4">
                You have unlimited access to all features.
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Infinity className="w-4 h-4" />
                  <span>Unlimited Projects</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4" />
                  <span>Unlimited Team Members</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="w-4 h-4" />
                  <span>Priority Support</span>
                </div>
              </div>
            </div>
          )}

          {/* Pro Tip Card */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Sparkles className="w-4 h-4 text-amber-600" />
              </div>
              <h3 className="font-bold text-gray-900">Pro Tip</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Take photos at the start and end of each work day to create a comprehensive timeline of your project.
            </p>
            <button className="text-blue-600 text-sm font-medium hover:text-blue-700">
              Learn More Tips →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
