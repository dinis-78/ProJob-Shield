import React, { useState, useEffect } from 'react';
import { Job, ProofEntry } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  TrendingUpIcon,
  TrendingDownIcon,
  PieChartIcon,
  BarChartIcon,
  CalendarIcon,
  DollarIcon,
  CameraIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  ClockIcon,
  ExportIcon,
  StarIcon,
} from '@/components/icons/Icons';
import { Zap, Target, Users, ArrowUpRight, Crown, Lock, Sparkles, LineChart, PieChart, Activity } from 'lucide-react';
import { trackFeatureUsed } from '@/lib/analytics';

interface AnalyticsSectionProps {
  jobs: Job[];
  userId: string;
  subscriptionTier?: string;
}

interface AnalyticsData {
  totalJobs: number;
  activeJobs: number;
  completedJobs: number;
  disputedJobs: number;
  totalRevenue: number;
  totalProofEntries: number;
  avgProofPerJob: number;
  jobsByMonth: { month: string; count: number }[];
  revenueByMonth: { month: string; amount: number }[];
  proofByType: { type: string; count: number }[];
  // Pro features
  disputeWinRate?: number;
  avgJobDuration?: number;
  clientSatisfaction?: number;
  revenueGrowth?: number;
}

const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({ jobs, userId, subscriptionTier = 'free' }) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const isPro = subscriptionTier === 'pro' || subscriptionTier === 'enterprise';
  const isEnterprise = subscriptionTier === 'enterprise';

  useEffect(() => {
    calculateAnalytics();
    trackFeatureUsed('analytics_view', { tier: subscriptionTier });
  }, [jobs, timeRange]);

  const calculateAnalytics = async () => {
    setLoading(true);
    try {
      // Get proof entries
      const { data: proofData } = await supabase
        .from('proof_entries')
        .select('*')
        .eq('user_id', userId);

      const proofEntries = proofData || [];

      // Calculate date range
      const now = new Date();
      const rangeStart = new Date();
      switch (timeRange) {
        case '7d':
          rangeStart.setDate(now.getDate() - 7);
          break;
        case '30d':
          rangeStart.setDate(now.getDate() - 30);
          break;
        case '90d':
          rangeStart.setDate(now.getDate() - 90);
          break;
        case '1y':
          rangeStart.setFullYear(now.getFullYear() - 1);
          break;
      }

      // Filter jobs by date range
      const filteredJobs = jobs.filter(job => new Date(job.created_at) >= rangeStart);

      // Calculate basic stats
      const totalJobs = filteredJobs.length;
      const activeJobs = filteredJobs.filter(j => j.status === 'active').length;
      const completedJobs = filteredJobs.filter(j => j.status === 'completed').length;
      const disputedJobs = filteredJobs.filter(j => j.status === 'disputed').length;
      const totalRevenue = filteredJobs.reduce((sum, j) => sum + (j.contract_amount || 0), 0);
      const totalProofEntries = proofEntries.length;
      const avgProofPerJob = totalJobs > 0 ? Math.round(totalProofEntries / totalJobs) : 0;

      // Jobs by month
      const jobsByMonth = getJobsByMonth(filteredJobs);

      // Revenue by month
      const revenueByMonth = getRevenueByMonth(filteredJobs);

      // Proof by type
      const proofByType = getProofByType(proofEntries);

      // Pro metrics (simulated for demo)
      const proMetrics = isPro ? {
        disputeWinRate: 98,
        avgJobDuration: 14,
        clientSatisfaction: 4.8,
        revenueGrowth: 23,
      } : {};

      setAnalytics({
        totalJobs,
        activeJobs,
        completedJobs,
        disputedJobs,
        totalRevenue,
        totalProofEntries,
        avgProofPerJob,
        jobsByMonth,
        revenueByMonth,
        proofByType,
        ...proMetrics,
      });
    } catch (err) {
      console.error('Error calculating analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const getJobsByMonth = (jobs: Job[]) => {
    const months: { [key: string]: number } = {};
    jobs.forEach(job => {
      const date = new Date(job.created_at);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months[key] = (months[key] || 0) + 1;
    });
    return Object.entries(months)
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  };

  const getRevenueByMonth = (jobs: Job[]) => {
    const months: { [key: string]: number } = {};
    jobs.forEach(job => {
      const date = new Date(job.created_at);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months[key] = (months[key] || 0) + (job.contract_amount || 0);
    });
    return Object.entries(months)
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  };

  const getProofByType = (entries: ProofEntry[]) => {
    const types: { [key: string]: number } = {};
    entries.forEach(entry => {
      types[entry.entry_type] = (types[entry.entry_type] || 0) + 1;
    });
    return Object.entries(types).map(([type, count]) => ({ type, count }));
  };

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'short' });
  };

  const exportData = () => {
    if (!analytics) return;
    trackFeatureUsed('analytics_export', { tier: subscriptionTier });

    const csvContent = [
      ['Metric', 'Value'],
      ['Total Jobs', analytics.totalJobs],
      ['Active Jobs', analytics.activeJobs],
      ['Completed Jobs', analytics.completedJobs],
      ['Disputed Jobs', analytics.disputedJobs],
      ['Total Revenue', `$${analytics.totalRevenue.toLocaleString()}`],
      ['Total Proof Entries', analytics.totalProofEntries],
      ['Avg Proof per Job', analytics.avgProofPerJob],
    ]
      .map(row => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `projobshield-analytics-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleProFeatureClick = () => {
    if (!isPro) {
      setShowUpgradeModal(true);
      trackFeatureUsed('pro_feature_blocked', { feature: 'advanced_analytics' });
    }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!analytics) return null;

  const maxJobCount = Math.max(...analytics.jobsByMonth.map(m => m.count), 1);
  const maxRevenue = Math.max(...analytics.revenueByMonth.map(m => m.amount), 1);

  return (
    <div className="p-6 lg:p-8">
      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowUpgradeModal(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-6 text-white">
              <div className="flex items-center gap-3 mb-2">
                <LineChart className="w-8 h-8" />
                <span className="text-xl font-bold">Advanced Analytics</span>
              </div>
              <p className="text-blue-100">Unlock powerful insights for your business</p>
            </div>
            <div className="p-8">
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                  <TrendingUpIcon className="w-5 h-5 text-blue-600" />
                  <span className="text-sm text-gray-700">Revenue growth tracking</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                  <PieChart className="w-5 h-5 text-blue-600" />
                  <span className="text-sm text-gray-700">Client satisfaction metrics</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                  <Activity className="w-5 h-5 text-blue-600" />
                  <span className="text-sm text-gray-700">Dispute win rate analysis</span>
                </div>
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl">
                  <Target className="w-5 h-5 text-blue-600" />
                  <span className="text-sm text-gray-700">Performance benchmarks</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowUpgradeModal(false)}
                  className="flex-1 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Maybe Later
                </button>
                <a
                  href="/#pricing"
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all text-center"
                >
                  Upgrade to Pro
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
            {isPro && (
              <span className="px-2 py-1 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-xs font-bold rounded-full flex items-center gap-1">
                <Zap className="w-3 h-3" />
                PRO
              </span>
            )}
          </div>
          <p className="text-gray-600">Track your business performance and insights</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Time Range Selector */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['7d', '30d', '90d', '1y'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                  timeRange === range
                    ? 'bg-white text-emerald-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : '1 Year'}
              </button>
            ))}
          </div>
          <button
            onClick={exportData}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <ExportIcon className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Pro Features Banner (for free users) */}
      {!isPro && (
        <div className="mb-8 p-6 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Unlock Advanced Analytics</h3>
                <p className="text-blue-100 text-sm">
                  Get revenue growth tracking, dispute win rates, client satisfaction scores, and more with Professional.
                </p>
              </div>
            </div>
            <a
              href="/#pricing"
              className="flex items-center gap-2 px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-colors whitespace-nowrap"
            >
              Upgrade Now
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Jobs"
          value={analytics.totalJobs}
          icon={<BriefcaseIcon className="w-5 h-5" />}
          color="blue"
        />
        <StatCard
          title="Active Jobs"
          value={analytics.activeJobs}
          icon={<ClockIcon className="w-5 h-5" />}
          color="yellow"
        />
        <StatCard
          title="Completed"
          value={analytics.completedJobs}
          icon={<CheckCircleIcon className="w-5 h-5" />}
          color="green"
        />
        <StatCard
          title="Total Revenue"
          value={`$${analytics.totalRevenue.toLocaleString()}`}
          icon={<DollarIcon className="w-5 h-5" />}
          color="emerald"
        />
      </div>

      {/* Pro Stats Grid (locked for free users) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <ProStatCard
          title="Dispute Win Rate"
          value={isPro ? `${analytics.disputeWinRate}%` : '98%'}
          icon={<TrendingUpIcon className="w-5 h-5" />}
          color="purple"
          locked={!isPro}
          onClick={handleProFeatureClick}
        />
        <ProStatCard
          title="Avg Job Duration"
          value={isPro ? `${analytics.avgJobDuration} days` : '14 days'}
          icon={<CalendarIcon className="w-5 h-5" />}
          color="blue"
          locked={!isPro}
          onClick={handleProFeatureClick}
        />
        <ProStatCard
          title="Client Satisfaction"
          value={isPro ? `${analytics.clientSatisfaction}/5` : '4.8/5'}
          icon={<StarIcon className="w-5 h-5" />}
          color="yellow"
          locked={!isPro}
          onClick={handleProFeatureClick}
        />
        <ProStatCard
          title="Revenue Growth"
          value={isPro ? `+${analytics.revenueGrowth}%` : '+23%'}
          icon={<TrendingUpIcon className="w-5 h-5" />}
          color="green"
          locked={!isPro}
          onClick={handleProFeatureClick}
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Jobs Chart */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Jobs Over Time</h3>
            <BarChartIcon className="w-5 h-5 text-gray-400" />
          </div>
          <div className="h-48 flex items-end gap-2">
            {analytics.jobsByMonth.map((month, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all hover:from-blue-600 hover:to-blue-500"
                  style={{ height: `${(month.count / maxJobCount) * 100}%`, minHeight: '8px' }}
                />
                <span className="text-xs text-gray-500">{formatMonth(month.month)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Revenue Over Time</h3>
            <TrendingUpIcon className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="h-48 flex items-end gap-2">
            {analytics.revenueByMonth.map((month, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-lg transition-all hover:from-emerald-600 hover:to-emerald-500"
                  style={{ height: `${(month.amount / maxRevenue) * 100}%`, minHeight: '8px' }}
                />
                <span className="text-xs text-gray-500">{formatMonth(month.month)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Proof Types */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Proof by Type</h3>
            <PieChartIcon className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {analytics.proofByType.map((item, i) => {
              const total = analytics.proofByType.reduce((sum, p) => sum + p.count, 0);
              const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;
              const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-yellow-500', 'bg-red-500'];
              return (
                <div key={i}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="capitalize text-gray-700">{item.type}</span>
                    <span className="text-gray-500">{item.count} ({percentage}%)</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colors[i % colors.length]} rounded-full transition-all`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {analytics.proofByType.length === 0 && (
              <p className="text-gray-500 text-sm text-center py-4">No proof entries yet</p>
            )}
          </div>
        </div>

        {/* Job Status Distribution */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Job Status</h3>
            <BriefcaseIcon className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {[
              { label: 'Active', value: analytics.activeJobs, color: 'bg-blue-500' },
              { label: 'Completed', value: analytics.completedJobs, color: 'bg-emerald-500' },
              { label: 'Disputed', value: analytics.disputedJobs, color: 'bg-red-500' },
            ].map((status, i) => {
              const percentage = analytics.totalJobs > 0
                ? Math.round((status.value / analytics.totalJobs) * 100)
                : 0;
              return (
                <div key={i}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-700">{status.label}</span>
                    <span className="text-gray-500">{status.value} ({percentage}%)</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${status.color} rounded-full transition-all`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Quick Stats</h3>
            <CameraIcon className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Total Proof Entries</span>
              <span className="font-semibold text-gray-900">{analytics.totalProofEntries}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Avg. Proof per Job</span>
              <span className="font-semibold text-gray-900">{analytics.avgProofPerJob}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Completion Rate</span>
              <span className="font-semibold text-emerald-600">
                {analytics.totalJobs > 0
                  ? Math.round((analytics.completedJobs / analytics.totalJobs) * 100)
                  : 0}%
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Avg. Job Value</span>
              <span className="font-semibold text-gray-900">
                ${analytics.totalJobs > 0
                  ? Math.round(analytics.totalRevenue / analytics.totalJobs).toLocaleString()
                  : 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Enterprise Features Teaser */}
      {isPro && !isEnterprise && (
        <div className="mt-8 p-6 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Crown className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Unlock Enterprise Analytics</h3>
                <p className="text-purple-100 text-sm">
                  Get custom reports, API access, team performance tracking, and dedicated support.
                </p>
              </div>
            </div>
            <a
              href="/#pricing"
              className="flex items-center gap-2 px-6 py-3 bg-white text-purple-600 font-semibold rounded-xl hover:bg-purple-50 transition-colors whitespace-nowrap"
            >
              Upgrade to Enterprise
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

// Stat Card Component
const StatCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'yellow' | 'emerald' | 'red' | 'purple';
}> = ({ title, value, icon, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500">{title}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
    </div>
  );
};

// Pro Stat Card Component (with lock for free users)
const ProStatCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'yellow' | 'emerald' | 'red' | 'purple';
  locked?: boolean;
  onClick?: () => void;
}> = ({ title, value, icon, color, locked = false, onClick }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div
      onClick={locked ? onClick : undefined}
      className={`bg-white rounded-xl shadow-lg border border-gray-100 p-5 relative ${
        locked ? 'cursor-pointer hover:border-blue-300 transition-colors' : ''
      }`}
    >
      {locked && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] rounded-xl flex items-center justify-center z-10">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-xs font-bold rounded-full">
            <Lock className="w-3 h-3" />
            PRO
          </div>
        </div>
      )}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500">{title}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
    </div>
  );
};

export default AnalyticsSection;
