import React, { useState, useEffect } from 'react';
import { Job, ProofEntry } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  ClockIcon,
  CameraIcon,
  CheckCircleIcon,
  UserGroupIcon,
  DocumentIcon,
  LocationIcon,
  AlertIcon,
  ChatIcon,
  StarIcon,
} from '@/components/icons/Icons';
import { 
  Eye, 
  FileCheck, 
  UserCheck, 
  Shield, 
  Clock, 
  MapPin, 
  Camera, 
  Video, 
  FileText,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Filter,
  Download,
  Plus,
  Edit3,
  Trash2,
  Flag,
  Award,
  Send,
  Paperclip,
  Image,
  Play,
  Mic,
  StickyNote,
  Milestone,
  UserPlus,
  Settings,
  Lock,
  Unlock,
  DollarSign,
  Calendar,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  Users
} from 'lucide-react';

interface ActivityEvent {
  id: string;
  type: 'job_created' | 'proof_added' | 'note_added' | 'status_change' | 'team_assigned' | 'client_viewed' | 
        'milestone_completed' | 'dispute_opened' | 'job_completed' | 'approval_requested' | 'approval_granted' | 
        'approval_rejected' | 'comment_added' | 'document_uploaded' | 'verification_complete' | 'payment_received' |
        'deadline_updated' | 'photo_uploaded' | 'video_uploaded' | 'signature_captured' | 'client_approved_proof' | 'client_rejected_proof' | 'client_signed_milestone';
  title: string;
  description: string;
  timestamp: string;
  actor?: string;
  actorInitials?: string;
  actorAvatar?: string;
  actorType?: 'contractor' | 'client' | 'team_member' | 'system';
  metadata?: {
    proofType?: string;
    gpsVerified?: boolean;
    timestampVerified?: boolean;
    fileUrl?: string;
    location?: string;
    oldStatus?: string;
    newStatus?: string;
    approvalType?: string;
    amount?: number;
    viewCount?: number;
    clientEmail?: string;
    rejectionReason?: string;
  };
}

interface ClientViewInfo {
  id: string;
  clientName: string;
  clientEmail?: string;
  lastViewedAt: string;
  viewCount: number;
}

interface JobActivityTimelineProps {
  job: Job;
  userId: string;
  compact?: boolean;
  maxItems?: number;
  onViewAll?: () => void;
  showClientViews?: boolean;
}

const JobActivityTimeline: React.FC<JobActivityTimelineProps> = ({ 
  job, 
  userId, 
  compact = false,
  maxItems,
  onViewAll,
  showClientViews = true
}) => {
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [clientViews, setClientViews] = useState<ClientViewInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchActivities();
    if (showClientViews) {
      fetchClientViews();
    }
  }, [job.id, showClientViews]);

  const fetchClientViews = async () => {
    try {
      const { data } = await supabase
        .from('client_access')
        .select('*')
        .eq('job_id', job.id)
        .not('last_viewed_at', 'is', null)
        .order('last_viewed_at', { ascending: false });

      if (data) {
        setClientViews(data.map(view => ({
          id: view.id,
          clientName: view.client_name || 'Client',
          clientEmail: view.client_email,
          lastViewedAt: view.last_viewed_at,
          viewCount: view.view_count || 1
        })));
      }
    } catch (err) {
      console.error('Error fetching client views:', err);
    }
  };


  const fetchActivities = async () => {
    setLoading(true);
    try {
      // Fetch proof entries
      const { data: proofData } = await supabase
        .from('proof_entries')
        .select('*')
        .eq('job_id', job.id)
        .order('timestamp', { ascending: false });

      // Fetch activity logs
      const { data: activityData } = await supabase
        .from('activity_logs')
        .select('*')
        .eq('entity_id', job.id)
        .eq('entity_type', 'job')
        .order('created_at', { ascending: false });

      // Fetch client access views
      const { data: clientViews } = await supabase
        .from('client_access')
        .select('*')
        .eq('job_id', job.id)
        .not('last_viewed_at', 'is', null);

      // Fetch disputes
      const { data: disputes } = await supabase
        .from('disputes')
        .select('*')
        .eq('job_id', job.id);

      // Combine and transform into activities
      const allActivities: ActivityEvent[] = [];

      // Add proof entries with specific types
      (proofData || []).forEach(proof => {
        let eventType: ActivityEvent['type'] = 'proof_added';
        let eventTitle = `Proof Added: ${proof.title}`;
        
        if (proof.entry_type === 'photo') {
          eventType = 'photo_uploaded';
          eventTitle = `Photo Uploaded: ${proof.title}`;
        } else if (proof.entry_type === 'video') {
          eventType = 'video_uploaded';
          eventTitle = `Video Uploaded: ${proof.title}`;
        } else if (proof.entry_type === 'note') {
          eventType = 'note_added';
          eventTitle = `Note Added: ${proof.title}`;
        } else if (proof.entry_type === 'signature') {
          eventType = 'signature_captured';
          eventTitle = `Signature Captured: ${proof.title}`;
        } else if (proof.entry_type === 'document') {
          eventType = 'document_uploaded';
          eventTitle = `Document Uploaded: ${proof.title}`;
        }

        allActivities.push({
          id: `proof-${proof.id}`,
          type: eventType,
          title: eventTitle,
          description: proof.description || `${proof.entry_type} evidence captured and verified`,
          timestamp: proof.timestamp,
          actor: proof.uploaded_by_name || 'Team Member',
          actorInitials: (proof.uploaded_by_name || 'TM').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2),
          actorType: 'contractor',
          metadata: {
            proofType: proof.entry_type,
            gpsVerified: !!(proof.gps_latitude && proof.gps_longitude),
            timestampVerified: true,
            fileUrl: proof.file_url,
            location: proof.gps_latitude ? `${proof.gps_latitude.toFixed(4)}, ${proof.gps_longitude?.toFixed(4)}` : undefined
          }
        });
      });

      // Add activity logs
      (activityData || []).forEach(log => {
        allActivities.push({
          id: `activity-${log.id}`,
          type: mapActionToType(log.action_type),
          title: log.description,
          description: log.metadata?.details || '',
          timestamp: log.created_at,
          actor: log.user_name || 'System',
          actorInitials: log.user_name ? log.user_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : 'SY',
          actorType: 'system',
          metadata: log.metadata
        });
      });

      // Add client views
      (clientViews || []).forEach(view => {
        if (view.last_viewed_at) {
          allActivities.push({
            id: `view-${view.id}`,
            type: 'client_viewed',
            title: 'Client Viewed Project',
            description: `${view.client_name || 'Client'} viewed the project documentation`,
            timestamp: view.last_viewed_at,
            actor: view.client_name || 'Client',
            actorInitials: (view.client_name || 'CL').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2),
            actorType: 'client',
            metadata: {}
          });
        }
      });

      // Add disputes
      (disputes || []).forEach(dispute => {
        allActivities.push({
          id: `dispute-${dispute.id}`,
          type: 'dispute_opened',
          title: `Dispute Opened: ${dispute.title}`,
          description: dispute.description || 'A dispute has been filed for this job',
          timestamp: dispute.created_at,
          actor: 'System',
          actorInitials: 'DP',
          actorType: 'system',
          metadata: {
            amount: dispute.amount_disputed
          }
        });
      });

      // Add job creation event
      allActivities.push({
        id: `job-created-${job.id}`,
        type: 'job_created',
        title: 'Job Created',
        description: `Project "${job.title}" was created for ${job.client_name}`,
        timestamp: job.created_at,
        actor: 'System',
        actorInitials: 'SY',
        actorType: 'system',
        metadata: { newStatus: 'active' }
      });

      // Add job completed event if status is completed
      if (job.status === 'completed') {
        allActivities.push({
          id: `job-completed-${job.id}`,
          type: 'job_completed',
          title: 'Job Completed',
          description: `Project "${job.title}" has been marked as completed`,
          timestamp: job.updated_at || job.created_at,
          actor: 'System',
          actorInitials: 'SY',
          actorType: 'system',
          metadata: { newStatus: 'completed' }
        });
      }

      // Sort by timestamp (newest first)
      allActivities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      setActivities(allActivities);
    } catch (err) {
      console.error('Error fetching activities:', err);
    } finally {
      setLoading(false);
    }
  };

  const mapActionToType = (action: string): ActivityEvent['type'] => {
    const mapping: Record<string, ActivityEvent['type']> = {
      'proof_added': 'proof_added',
      'job_created': 'job_created',
      'job_completed': 'job_completed',
      'job_status_changed': 'status_change',
      'team_member_assigned': 'team_assigned',
      'milestone_completed': 'milestone_completed',
      'dispute_opened': 'dispute_opened',
      'approval_requested': 'approval_requested',
      'approval_granted': 'approval_granted',
      'approval_rejected': 'approval_rejected',
      'note_added': 'note_added',
      'payment_received': 'payment_received',
    };
    return mapping[action] || 'comment_added';
  };

  const getActivityIcon = (type: ActivityEvent['type']) => {
    const icons: Record<string, React.ReactNode> = {
      job_created: <Plus className="w-4 h-4" />,
      job_completed: <Award className="w-4 h-4" />,
      proof_added: <Camera className="w-4 h-4" />,
      photo_uploaded: <Image className="w-4 h-4" />,
      video_uploaded: <Play className="w-4 h-4" />,
      note_added: <StickyNote className="w-4 h-4" />,
      signature_captured: <Edit3 className="w-4 h-4" />,
      document_uploaded: <FileText className="w-4 h-4" />,
      status_change: <RefreshCw className="w-4 h-4" />,
      team_assigned: <UserPlus className="w-4 h-4" />,
      client_viewed: <Eye className="w-4 h-4" />,
      milestone_completed: <Flag className="w-4 h-4" />,
      dispute_opened: <AlertTriangle className="w-4 h-4" />,
      approval_requested: <Clock className="w-4 h-4" />,
      approval_granted: <CheckCircle2 className="w-4 h-4" />,
      approval_rejected: <XCircle className="w-4 h-4" />,
      comment_added: <MessageSquare className="w-4 h-4" />,
      verification_complete: <Shield className="w-4 h-4" />,
      payment_received: <DollarSign className="w-4 h-4" />,
      deadline_updated: <Calendar className="w-4 h-4" />,
    };
    return icons[type] || <ClockIcon className="w-4 h-4" />;
  };

  const getActivityColor = (type: ActivityEvent['type']) => {
    const colors: Record<string, { bg: string; text: string; border: string; gradient?: string }> = {
      job_created: { bg: 'bg-emerald-100', text: 'text-emerald-600', border: 'border-emerald-200', gradient: 'from-emerald-500 to-teal-500' },
      job_completed: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200', gradient: 'from-green-500 to-emerald-500' },
      proof_added: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-200', gradient: 'from-blue-500 to-cyan-500' },
      photo_uploaded: { bg: 'bg-indigo-100', text: 'text-indigo-600', border: 'border-indigo-200', gradient: 'from-indigo-500 to-purple-500' },
      video_uploaded: { bg: 'bg-purple-100', text: 'text-purple-600', border: 'border-purple-200', gradient: 'from-purple-500 to-pink-500' },
      note_added: { bg: 'bg-yellow-100', text: 'text-yellow-600', border: 'border-yellow-200', gradient: 'from-yellow-500 to-orange-500' },
      signature_captured: { bg: 'bg-pink-100', text: 'text-pink-600', border: 'border-pink-200', gradient: 'from-pink-500 to-rose-500' },
      document_uploaded: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', gradient: 'from-slate-500 to-gray-500' },
      status_change: { bg: 'bg-violet-100', text: 'text-violet-600', border: 'border-violet-200', gradient: 'from-violet-500 to-purple-500' },
      team_assigned: { bg: 'bg-cyan-100', text: 'text-cyan-600', border: 'border-cyan-200', gradient: 'from-cyan-500 to-blue-500' },
      client_viewed: { bg: 'bg-teal-100', text: 'text-teal-600', border: 'border-teal-200', gradient: 'from-teal-500 to-green-500' },
      milestone_completed: { bg: 'bg-amber-100', text: 'text-amber-600', border: 'border-amber-200', gradient: 'from-amber-500 to-yellow-500' },
      dispute_opened: { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-200', gradient: 'from-red-500 to-rose-500' },
      approval_requested: { bg: 'bg-orange-100', text: 'text-orange-600', border: 'border-orange-200', gradient: 'from-orange-500 to-amber-500' },
      approval_granted: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200', gradient: 'from-green-500 to-emerald-500' },
      approval_rejected: { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-200', gradient: 'from-red-500 to-rose-500' },
      comment_added: { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200', gradient: 'from-gray-500 to-slate-500' },
      verification_complete: { bg: 'bg-emerald-100', text: 'text-emerald-600', border: 'border-emerald-200', gradient: 'from-emerald-500 to-green-500' },
      payment_received: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200', gradient: 'from-green-500 to-emerald-500' },
      deadline_updated: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-200', gradient: 'from-blue-500 to-indigo-500' },
    };
    return colors[type] || { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200', gradient: 'from-gray-500 to-slate-500' };
  };

  const getActorAvatarColor = (actorType?: string) => {
    switch (actorType) {
      case 'contractor': return 'from-blue-500 to-cyan-500';
      case 'client': return 'from-purple-500 to-pink-500';
      case 'team_member': return 'from-emerald-500 to-teal-500';
      case 'system': return 'from-gray-400 to-gray-500';
      default: return 'from-gray-400 to-gray-500';
    }
  };

  const filterTypes = [
    { id: 'all', label: 'All Activities', icon: Sparkles },
    { id: 'proof', label: 'Proof Entries', icon: Camera },
    { id: 'status', label: 'Status Changes', icon: RefreshCw },
    { id: 'client', label: 'Client Activity', icon: Eye },
    { id: 'approval', label: 'Approvals', icon: CheckCircle2 },
    { id: 'dispute', label: 'Disputes', icon: AlertTriangle },
  ];

  const filteredActivities = activities.filter(activity => {
    if (filter === 'all') return true;
    if (filter === 'proof') {
      return ['proof_added', 'photo_uploaded', 'video_uploaded', 'note_added', 'signature_captured', 'document_uploaded'].includes(activity.type);
    }
    if (filter === 'status') {
      return ['status_change', 'job_created', 'job_completed', 'milestone_completed'].includes(activity.type);
    }
    if (filter === 'client') {
      return activity.type === 'client_viewed' || activity.actorType === 'client';
    }
    if (filter === 'approval') {
      return ['approval_requested', 'approval_granted', 'approval_rejected'].includes(activity.type);
    }
    if (filter === 'dispute') {
      return activity.type === 'dispute_opened';
    }
    return activity.type === filter;
  });

  const displayActivities = maxItems ? filteredActivities.slice(0, maxItems) : filteredActivities;

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
  };

  const formatFullTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const exportTimeline = () => {
    const csvContent = [
      ['Timestamp', 'Type', 'Title', 'Description', 'Actor', 'GPS Verified', 'Location'],
      ...activities.map(a => [
        new Date(a.timestamp).toISOString(),
        a.type,
        `"${a.title.replace(/"/g, '""')}"`,
        `"${a.description.replace(/"/g, '""')}"`,
        a.actor || '',
        a.metadata?.gpsVerified ? 'Yes' : 'No',
        a.metadata?.location || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${job.title.replace(/\s+/g, '-')}-timeline-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center ${compact ? 'py-8' : 'py-12'}`}>
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full" />
          <p className="text-sm text-gray-500">Loading timeline...</p>
        </div>
      </div>
    );
  }

  // Compact mode for preview
  if (compact) {
    return (
      <div className="space-y-3">
        {displayActivities.length > 0 ? (
          <>
            {displayActivities.map((activity, index) => {
              const colors = getActivityColor(activity.type);
              return (
                <div key={activity.id} className="flex items-start gap-3">
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${getActorAvatarColor(activity.actorType)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                    {activity.actorInitials || 'SY'}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`p-1 rounded ${colors.bg} ${colors.text}`}>
                        {getActivityIcon(activity.type)}
                      </span>
                      <span className="font-medium text-gray-900 text-sm truncate">{activity.title}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500">{formatTimestamp(activity.timestamp)}</span>
                      {activity.metadata?.gpsVerified && (
                        <span className="inline-flex items-center gap-0.5 text-xs text-green-600">
                          <MapPin className="w-3 h-3" />
                          GPS
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            
            {maxItems && filteredActivities.length > maxItems && onViewAll && (
              <button 
                onClick={onViewAll}
                className="w-full py-2 text-emerald-600 font-medium hover:bg-emerald-50 rounded-lg transition-colors text-sm flex items-center justify-center gap-1"
              >
                View All {filteredActivities.length} Activities
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </>
        ) : (
          <div className="text-center py-6">
            <Clock className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No activity yet</p>
          </div>
        )}
      </div>
    );
  }

  // Full timeline view
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-xl text-white">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Activity Timeline</h3>
              <p className="text-sm text-gray-500">{activities.length} events recorded • Court-ready audit trail</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2.5 rounded-xl transition-colors flex items-center gap-2 ${
                showFilters ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Filter className="w-5 h-5" />
              <span className="text-sm font-medium hidden sm:inline">Filter</span>
            </button>
            <button
              onClick={exportTimeline}
              className="p-2.5 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors flex items-center gap-2"
              title="Export Timeline as CSV"
            >
              <Download className="w-5 h-5" />
              <span className="text-sm font-medium hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="mt-4 flex flex-wrap gap-2">
            {filterTypes.map(f => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                  filter === f.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <f.icon className="w-4 h-4" />
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="p-6">
        {displayActivities.length > 0 ? (
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-200 via-gray-200 to-gray-100" />
            
            <div className="space-y-6">
              {displayActivities.map((activity, index) => {
                const colors = getActivityColor(activity.type);
                return (
                  <div key={activity.id} className="relative pl-14">
                    {/* Avatar with icon overlay */}
                    <div className="absolute left-0 top-0">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getActorAvatarColor(activity.actorType)} flex items-center justify-center text-white text-sm font-bold shadow-md ring-4 ring-white`}>
                        {activity.actorInitials || 'SY'}
                      </div>
                      <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full ${colors.bg} ${colors.text} flex items-center justify-center ring-2 ring-white`}>
                        {React.cloneElement(getActivityIcon(activity.type) as React.ReactElement, { className: 'w-3 h-3' })}
                      </div>
                    </div>

                    {/* Content Card */}
                    <div className={`bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all hover:shadow-md border border-gray-100 group`}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center flex-wrap gap-2 mb-1">
                            <h4 className="font-semibold text-gray-900">{activity.title}</h4>
                            
                            {/* Verification Badges */}
                            {activity.metadata?.gpsVerified && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                                <MapPin className="w-3 h-3" />
                                GPS Verified
                              </span>
                            )}
                            {activity.metadata?.timestampVerified && ['proof_added', 'photo_uploaded', 'video_uploaded'].includes(activity.type) && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                                <Clock className="w-3 h-3" />
                                Timestamped
                              </span>
                            )}
                            {activity.type === 'dispute_opened' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                                <AlertTriangle className="w-3 h-3" />
                                Action Required
                              </span>
                            )}
                          </div>
                          
                          {activity.description && (
                            <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                          )}
                          
                          {/* Metadata row */}
                          <div className="flex items-center flex-wrap gap-3 text-xs text-gray-500">
                            {activity.actor && (
                              <span className="flex items-center gap-1">
                                <span className={`w-2 h-2 rounded-full bg-gradient-to-br ${getActorAvatarColor(activity.actorType)}`} />
                                {activity.actor}
                              </span>
                            )}
                            {activity.metadata?.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {activity.metadata.location}
                              </span>
                            )}
                            {activity.metadata?.amount && (
                              <span className="flex items-center gap-1 text-green-600">
                                <DollarSign className="w-3 h-3" />
                                ${activity.metadata.amount.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {/* Timestamp */}
                        <div className="text-right flex-shrink-0">
                          <div className="text-sm font-medium text-gray-700">{formatTimestamp(activity.timestamp)}</div>
                          <div className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            {formatFullTimestamp(activity.timestamp)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No Activity Yet</h4>
            <p className="text-gray-500 max-w-sm mx-auto">
              Activity will appear here as you work on this project. Add proof entries, update status, or assign team members to see events.
            </p>
          </div>
        )}

        {maxItems && filteredActivities.length > maxItems && (
          <button 
            onClick={onViewAll}
            className="w-full mt-6 py-3 text-emerald-600 font-medium hover:bg-emerald-50 rounded-xl transition-colors border border-emerald-200 flex items-center justify-center gap-2"
          >
            View All {filteredActivities.length} Activities
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

// ChevronRight icon component
const ChevronRight: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

export default JobActivityTimeline;
