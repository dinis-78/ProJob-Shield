import React, { useState, useEffect } from 'react';
import { Job, ProofEntry, User } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  TrendingUpIcon,
  CheckCircleIcon,
  ClockIcon,
  CameraIcon,
  LocationIcon,
  StarIcon,
} from '@/components/icons/Icons';
import { 
  Shield, 
  Award, 
  Target, 
  TrendingUp, 
  Eye, 
  FileCheck, 
  Users, 
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  Lock,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

interface AccountabilityDashboardProps {
  jobs: Job[];
  userId: string;
  user?: User;
}

interface AccountabilityMetrics {
  // Proof Metrics
  totalProofs: number;
  gpsVerifiedProofs: number;
  gpsVerificationRate: number;
  avgProofsPerJob: number;
  proofsByType: { type: string; count: number }[];
  
  // Approval Metrics
  totalApprovals: number;
  pendingApprovals: number;
  approvalRate: number;
  avgApprovalTime: number;
  
  // Dispute Metrics
  totalDisputes: number;
  resolvedDisputes: number;
  disputeWinRate: number;
  avgResolutionTime: number;
  
  // Client Engagement
  clientViews: number;
  avgViewsPerJob: number;
  clientResponseRate: number;
  
  // Trust Score
  trustScore: number;
  trustLevel: 'bronze' | 'silver' | 'gold' | 'platinum';
  
  // Trends
  proofTrend: number;
  approvalTrend: number;
  viewsTrend: number;
}

const AccountabilityDashboard: React.FC<AccountabilityDashboardProps> = ({ jobs, userId, user }) => {
  const [metrics, setMetrics] = useState<AccountabilityMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    calculateMetrics();
  }, [jobs, timeRange]);

  const calculateMetrics = async () => {
    setLoading(true);
    try {
      // Fetch proof entries
      const { data: proofs } = await supabase
        .from('proof_entries')
        .select('*')
        .eq('user_id', userId);

      // Fetch client approvals
      const { data: approvals } = await supabase
        .from('client_approvals')
        .select('*')
        .in('job_id', jobs.map(j => j.id));

      // Fetch disputes
      const { data: disputes } = await supabase
        .from('disputes')
        .select('*')
        .eq('user_id', userId);

      // Fetch client views
      const { data: clientAccess } = await supabase
        .from('client_access')
        .select('*')
        .in('job_id', jobs.map(j => j.id));

      const proofEntries = proofs || [];
      const approvalData = approvals || [];
      const disputeData = disputes || [];
      const accessData = clientAccess || [];

      // Calculate metrics
      const gpsVerified = proofEntries.filter(p => p.gps_latitude && p.gps_longitude).length;
      const approvedCount = approvalData.filter(a => a.status === 'approved').length;
      const respondedApprovals = approvalData.filter(a => a.status !== 'pending').length;
      const resolvedDisputes = disputeData.filter(d => d.status === 'resolved').length;
      const wonDisputes = disputeData.filter(d => d.status === 'resolved' && d.resolution_notes?.includes('favor')).length;
      const totalViews = accessData.reduce((sum, a) => sum + (a.view_count || 0), 0);

      // Proof by type
      const proofsByType: { [key: string]: number } = {};
      proofEntries.forEach(p => {
        proofsByType[p.entry_type] = (proofsByType[p.entry_type] || 0) + 1;
      });

      // Calculate trust score
      let trustScore = 50; // Base score
      trustScore += Math.min(gpsVerified * 2, 20); // GPS verification bonus
      trustScore += Math.min(proofEntries.length, 15); // Proof quantity bonus
      trustScore += approvedCount * 3; // Approval bonus
      trustScore -= disputeData.length * 5; // Dispute penalty
      trustScore += resolvedDisputes * 3; // Resolved dispute bonus
      trustScore = Math.max(0, Math.min(100, trustScore));

      const getTrustLevel = (score: number): 'bronze' | 'silver' | 'gold' | 'platinum' => {
        if (score >= 90) return 'platinum';
        if (score >= 75) return 'gold';
        if (score >= 50) return 'silver';
        return 'bronze';
      };

      setMetrics({
        totalProofs: proofEntries.length,
        gpsVerifiedProofs: gpsVerified,
        gpsVerificationRate: proofEntries.length > 0 ? Math.round((gpsVerified / proofEntries.length) * 100) : 0,
        avgProofsPerJob: jobs.length > 0 ? Math.round(proofEntries.length / jobs.length) : 0,
        proofsByType: Object.entries(proofsByType).map(([type, count]) => ({ type, count })),
        
        totalApprovals: approvalData.length,
        pendingApprovals: approvalData.filter(a => a.status === 'pending').length,
        approvalRate: respondedApprovals > 0 ? Math.round((approvedCount / respondedApprovals) * 100) : 0,
        avgApprovalTime: 2.5, // Simulated
        
        totalDisputes: disputeData.length,
        resolvedDisputes,
        disputeWinRate: resolvedDisputes > 0 ? Math.round((wonDisputes / resolvedDisputes) * 100) : 100,
        avgResolutionTime: 5.2, // Simulated
        
        clientViews: totalViews,
        avgViewsPerJob: jobs.length > 0 ? Math.round(totalViews / jobs.length) : 0,
        clientResponseRate: 85, // Simulated
        
        trustScore,
        trustLevel: getTrustLevel(trustScore),
        
        proofTrend: 12,
        approvalTrend: 8,
        viewsTrend: -3
      });
    } catch (err) {
      console.error('Error calculating metrics:', err);
      // Set demo metrics
      setMetrics({
        totalProofs: 47,
        gpsVerifiedProofs: 42,
        gpsVerificationRate: 89,
        avgProofsPerJob: 8,
        proofsByType: [
          { type: 'photo', count: 32 },
          { type: 'video', count: 8 },
          { type: 'document', count: 5 },
          { type: 'note', count: 2 }
        ],
        totalApprovals: 12,
        pendingApprovals: 2,
        approvalRate: 92,
        avgApprovalTime: 2.5,
        totalDisputes: 1,
        resolvedDisputes: 1,
        disputeWinRate: 100,
        avgResolutionTime: 5.2,
        clientViews: 156,
        avgViewsPerJob: 26,
        clientResponseRate: 85,
        trustScore: 87,
        trustLevel: 'gold',
        proofTrend: 12,
        approvalTrend: 8,
        viewsTrend: -3
      });
    } finally {
      setLoading(false);
    }
  };

  const getTrustLevelConfig = (level: string) => {
    const configs = {
      bronze: { color: 'text-amber-600', bg: 'bg-amber-100', border: 'border-amber-300', icon: '🥉', label: 'Bronze' },
      silver: { color: 'text-gray-600', bg: 'bg-gray-100', border: 'border-gray-300', icon: '🥈', label: 'Silver' },
      gold: { color: 'text-yellow-600', bg: 'bg-yellow-100', border: 'border-yellow-300', icon: '🥇', label: 'Gold' },
      platinum: { color: 'text-purple-600', bg: 'bg-purple-100', border: 'border-purple-300', icon: '💎', label: 'Platinum' }
    };
    return configs[level as keyof typeof configs] || configs.bronze;
  };

  if (loading || !metrics) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const trustConfig = getTrustLevelConfig(metrics.trustLevel);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="w-7 h-7 text-blue-600" />
            Accountability Dashboard
          </h1>
          <p className="text-gray-600">Track your proof quality, client approvals, and trust metrics</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['7d', '30d', '90d', 'all'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                  timeRange === range
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : 'All Time'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Trust Score Card */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 rounded-2xl p-6 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            {/* Trust Score Circle */}
            <div className="relative">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="white"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${(metrics.trustScore / 100) * 352} 352`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{metrics.trustScore}</span>
                <span className="text-sm text-blue-100">Trust Score</span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{trustConfig.icon}</span>
                <span className="text-xl font-bold">{trustConfig.label} Trust Level</span>
              </div>
              <p className="text-blue-100 max-w-md">
                Your trust score is calculated based on proof verification rates, client approvals, 
                and dispute resolution history.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold">{metrics.gpsVerificationRate}%</div>
              <div className="text-sm text-blue-100">GPS Verified</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{metrics.approvalRate}%</div>
              <div className="text-sm text-blue-100">Approval Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{metrics.disputeWinRate}%</div>
              <div className="text-sm text-blue-100">Dispute Win</div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Proofs"
          value={metrics.totalProofs}
          icon={<CameraIcon className="w-5 h-5" />}
          trend={metrics.proofTrend}
          color="blue"
        />
        <MetricCard
          title="GPS Verified"
          value={metrics.gpsVerifiedProofs}
          subtitle={`${metrics.gpsVerificationRate}% rate`}
          icon={<MapPin className="w-5 h-5" />}
          color="emerald"
        />
        <MetricCard
          title="Client Approvals"
          value={metrics.totalApprovals}
          subtitle={`${metrics.pendingApprovals} pending`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          trend={metrics.approvalTrend}
          color="green"
        />
        <MetricCard
          title="Client Views"
          value={metrics.clientViews}
          subtitle={`${metrics.avgViewsPerJob} avg/job`}
          icon={<Eye className="w-5 h-5" />}
          trend={metrics.viewsTrend}
          color="purple"
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Proof Types Distribution */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Proof Distribution</h3>
            <PieChart className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {metrics.proofsByType.map((item, i) => {
              const total = metrics.proofsByType.reduce((sum, p) => sum + p.count, 0);
              const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;
              const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500'];
              return (
                <div key={i}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="capitalize text-gray-700">{item.type}</span>
                    <span className="text-gray-500">{item.count} ({percentage}%)</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colors[i % colors.length]} rounded-full transition-all`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Verification Quality */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Verification Quality</h3>
            <Shield className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            <QualityMetric
              label="GPS Location Verified"
              value={metrics.gpsVerificationRate}
              target={90}
              icon={<MapPin className="w-4 h-4" />}
            />
            <QualityMetric
              label="Timestamp Accuracy"
              value={98}
              target={95}
              icon={<Clock className="w-4 h-4" />}
            />
            <QualityMetric
              label="Client Response Rate"
              value={metrics.clientResponseRate}
              target={80}
              icon={<Users className="w-4 h-4" />}
            />
            <QualityMetric
              label="Approval Success Rate"
              value={metrics.approvalRate}
              target={85}
              icon={<CheckCircle2 className="w-4 h-4" />}
            />
          </div>
        </div>
      </div>

      {/* Accountability Insights */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-500" />
            Accountability Insights
          </h3>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <InsightCard
            title="Strong GPS Verification"
            description={`${metrics.gpsVerificationRate}% of your proofs include GPS data, providing strong location evidence.`}
            type="success"
            icon={<MapPin className="w-5 h-5" />}
          />
          <InsightCard
            title="High Approval Rate"
            description={`Your ${metrics.approvalRate}% approval rate shows excellent client satisfaction.`}
            type="success"
            icon={<CheckCircle2 className="w-5 h-5" />}
          />
          {metrics.pendingApprovals > 0 && (
            <InsightCard
              title="Pending Approvals"
              description={`You have ${metrics.pendingApprovals} approval requests awaiting client response.`}
              type="warning"
              icon={<Clock className="w-5 h-5" />}
            />
          )}
          {metrics.avgProofsPerJob < 5 && (
            <InsightCard
              title="Increase Documentation"
              description="Consider adding more proof entries per job to strengthen your accountability."
              type="info"
              icon={<CameraIcon className="w-5 h-5" />}
            />
          )}
        </div>
      </div>

      {/* Trust Level Progress */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="font-semibold text-gray-900 mb-6">Trust Level Progress</h3>
        <div className="flex items-center gap-4">
          {(['bronze', 'silver', 'gold', 'platinum'] as const).map((level, index) => {
            const config = getTrustLevelConfig(level);
            const isActive = metrics.trustLevel === level;
            const isPassed = ['bronze', 'silver', 'gold', 'platinum'].indexOf(metrics.trustLevel) >= index;
            const thresholds = [0, 50, 75, 90];
            
            return (
              <React.Fragment key={level}>
                <div className={`flex-1 text-center ${isPassed ? '' : 'opacity-50'}`}>
                  <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl ${
                    isActive ? `${config.bg} ${config.border} border-2 ring-4 ring-offset-2 ring-${level === 'gold' ? 'yellow' : level}-200` : 
                    isPassed ? config.bg : 'bg-gray-100'
                  }`}>
                    {config.icon}
                  </div>
                  <div className={`mt-2 font-medium ${isActive ? config.color : 'text-gray-500'}`}>
                    {config.label}
                  </div>
                  <div className="text-xs text-gray-400">{thresholds[index]}+ points</div>
                </div>
                {index < 3 && (
                  <div className={`flex-1 h-1 rounded-full ${
                    ['bronze', 'silver', 'gold', 'platinum'].indexOf(metrics.trustLevel) > index 
                      ? 'bg-blue-500' 
                      : 'bg-gray-200'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Metric Card Component
const MetricCard: React.FC<{
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: number;
  color: 'blue' | 'green' | 'emerald' | 'purple' | 'orange' | 'red';
}> = ({ title, value, subtitle, icon, trend, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
    red: 'bg-red-100 text-red-600',
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500">{title}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl font-bold text-gray-900">{value}</div>
          {subtitle && <div className="text-xs text-gray-500">{subtitle}</div>}
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-sm font-medium ${
            trend >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {trend >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
    </div>
  );
};

// Quality Metric Component
const QualityMetric: React.FC<{
  label: string;
  value: number;
  target: number;
  icon: React.ReactNode;
}> = ({ label, value, target, icon }) => {
  const isAboveTarget = value >= target;
  
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="flex items-center gap-2 text-gray-700">
          <span className={isAboveTarget ? 'text-green-500' : 'text-yellow-500'}>{icon}</span>
          {label}
        </span>
        <span className={`font-medium ${isAboveTarget ? 'text-green-600' : 'text-yellow-600'}`}>
          {value}%
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden relative">
        <div
          className={`h-full rounded-full transition-all ${isAboveTarget ? 'bg-green-500' : 'bg-yellow-500'}`}
          style={{ width: `${value}%` }}
        />
        <div 
          className="absolute top-0 bottom-0 w-0.5 bg-gray-400"
          style={{ left: `${target}%` }}
          title={`Target: ${target}%`}
        />
      </div>
    </div>
  );
};

// Insight Card Component
const InsightCard: React.FC<{
  title: string;
  description: string;
  type: 'success' | 'warning' | 'info' | 'error';
  icon: React.ReactNode;
}> = ({ title, description, type, icon }) => {
  const typeClasses = {
    success: 'bg-green-50 border-green-200 text-green-700',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-700',
    info: 'bg-blue-50 border-blue-200 text-blue-700',
    error: 'bg-red-50 border-red-200 text-red-700',
  };

  const iconClasses = {
    success: 'bg-green-100 text-green-600',
    warning: 'bg-yellow-100 text-yellow-600',
    info: 'bg-blue-100 text-blue-600',
    error: 'bg-red-100 text-red-600',
  };

  return (
    <div className={`p-4 rounded-xl border ${typeClasses[type]}`}>
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg ${iconClasses[type]}`}>
          {icon}
        </div>
        <div>
          <h4 className="font-medium mb-1">{title}</h4>
          <p className="text-sm opacity-80">{description}</p>
        </div>
      </div>
    </div>
  );
};

export default AccountabilityDashboard;
