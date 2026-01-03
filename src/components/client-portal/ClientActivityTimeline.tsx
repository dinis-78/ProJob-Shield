import React, { useState, useEffect } from 'react';
import { Job, ProofEntry, Milestone } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  Clock,
  Eye,
  Camera,
  Video,
  FileText,
  Image,
  Play,
  StickyNote,
  Edit3,
  Plus,
  Award,
  RefreshCw,
  UserPlus,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Flag,
  DollarSign,
  Calendar,
  MapPin,
  Shield,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Filter,
  X
} from 'lucide-react';

interface ActivityEvent {
  id: string;
  type: 'job_created' | 'proof_added' | 'note_added' | 'status_change' | 'team_assigned' | 'client_viewed' | 
        'milestone_completed' | 'dispute_opened' | 'job_completed' | 'approval_requested' | 'approval_granted' | 
        'approval_rejected' | 'comment_added' | 'document_uploaded' | 'verification_complete' | 'payment_received' |
        'deadline_updated' | 'photo_uploaded' | 'video_uploaded' | 'signature_captured' | 'client_approved' | 'client_rejected';
  title: string;
  description: string;
  timestamp: string;
  actor?: string;
  actorInitials?: string;
  actorType?: 'contractor' | 'client' | 'team_member' | 'system';
  proofEntryId?: string;
  proofEntry?: ProofEntry;
  milestoneId?: string;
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
    requiresApproval?: boolean;
    approvalStatus?: 'pending' | 'approved' | 'rejected';
  };
}

interface ClientActivityTimelineProps {
  job: Job;
  clientName: string;
  clientAccessId: string;
  proofEntries: ProofEntry[];
  milestones: Milestone[];
  onApproveProof: (proofId: string, comment?: string) => Promise<void>;
  onRejectProof: (proofId: string, reason: string) => Promise<void>;
  onMilestoneSignOff: (milestoneId: string) => void;
}

const ClientActivityTimeline: React.FC<ClientActivityTimelineProps> = ({
  job,
  clientName,
  clientAccessId,
  proofEntries,
  milestones,
  onApproveProof,
  onRejectProof,
  onMilestoneSignOff
}) => {
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [approvalComment, setApprovalComment] = useState<string>('');
  const [rejectReason, setRejectReason] = useState<string>('');
  const [activeApprovalId, setActiveApprovalId] = useState<string | null>(null);
  const [activeRejectId, setActiveRejectId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    buildTimeline();
  }, [proofEntries, milestones, job]);

  const buildTimeline = async () => {
    setLoading(true);
    try {
      const allActivities: ActivityEvent[] = [];

      // Add proof entries with specific types
      proofEntries.forEach(proof => {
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
          actor: 'Contractor',
          actorInitials: 'CT',
          actorType: 'contractor',
          proofEntryId: proof.id,
          proofEntry: proof,
          metadata: {
            proofType: proof.entry_type,
            gpsVerified: !!(proof.gps_latitude && proof.gps_longitude),
            timestampVerified: true,
            fileUrl: proof.file_url,
            location: proof.gps_latitude ? `${proof.gps_latitude.toFixed(4)}, ${proof.gps_longitude?.toFixed(4)}` : undefined,
            requiresApproval: true,
            approvalStatus: proof.status || 'pending'
          }
        });
      });

      // Add milestone completions
      milestones.filter(m => m.status === 'completed').forEach(milestone => {
        allActivities.push({
          id: `milestone-${milestone.id}`,
          type: 'milestone_completed',
          title: `Milestone Completed: ${milestone.title}`,
          description: milestone.description || 'A project milestone has been completed',
          timestamp: milestone.completed_date || milestone.created_at,
          actor: 'System',
          actorInitials: 'MS',
          actorType: 'system',
          milestoneId: milestone.id,
          metadata: {
            amount: milestone.amount
          }
        });
      });

      // Add job creation event
      allActivities.push({
        id: `job-created-${job.id}`,
        type: 'job_created',
        title: 'Project Started',
        description: `Project "${job.title}" was created`,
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
          title: 'Project Completed',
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
      console.error('Error building timeline:', err);
    } finally {
      setLoading(false);
    }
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
      client_approved: <ThumbsUp className="w-4 h-4" />,
      client_rejected: <ThumbsDown className="w-4 h-4" />,
      comment_added: <MessageSquare className="w-4 h-4" />,
      verification_complete: <Shield className="w-4 h-4" />,
      payment_received: <DollarSign className="w-4 h-4" />,
      deadline_updated: <Calendar className="w-4 h-4" />,
    };
    return icons[type] || <Clock className="w-4 h-4" />;
  };

  const getActivityColor = (type: ActivityEvent['type']) => {
    const colors: Record<string, { bg: string; text: string; border: string }> = {
      job_created: { bg: 'bg-emerald-100', text: 'text-emerald-600', border: 'border-emerald-200' },
      job_completed: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
      proof_added: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-200' },
      photo_uploaded: { bg: 'bg-indigo-100', text: 'text-indigo-600', border: 'border-indigo-200' },
      video_uploaded: { bg: 'bg-purple-100', text: 'text-purple-600', border: 'border-purple-200' },
      note_added: { bg: 'bg-yellow-100', text: 'text-yellow-600', border: 'border-yellow-200' },
      signature_captured: { bg: 'bg-pink-100', text: 'text-pink-600', border: 'border-pink-200' },
      document_uploaded: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200' },
      status_change: { bg: 'bg-violet-100', text: 'text-violet-600', border: 'border-violet-200' },
      team_assigned: { bg: 'bg-cyan-100', text: 'text-cyan-600', border: 'border-cyan-200' },
      client_viewed: { bg: 'bg-teal-100', text: 'text-teal-600', border: 'border-teal-200' },
      milestone_completed: { bg: 'bg-amber-100', text: 'text-amber-600', border: 'border-amber-200' },
      dispute_opened: { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-200' },
      approval_requested: { bg: 'bg-orange-100', text: 'text-orange-600', border: 'border-orange-200' },
      approval_granted: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
      approval_rejected: { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-200' },
      client_approved: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
      client_rejected: { bg: 'bg-red-100', text: 'text-red-600', border: 'border-red-200' },
      comment_added: { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200' },
      verification_complete: { bg: 'bg-emerald-100', text: 'text-emerald-600', border: 'border-emerald-200' },
      payment_received: { bg: 'bg-green-100', text: 'text-green-600', border: 'border-green-200' },
      deadline_updated: { bg: 'bg-blue-100', text: 'text-blue-600', border: 'border-blue-200' },
    };
    return colors[type] || { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200' };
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

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const handleApprove = async (proofId: string) => {
    setProcessingId(proofId);
    try {
      await onApproveProof(proofId, approvalComment);
      setActiveApprovalId(null);
      setApprovalComment('');
      buildTimeline();
    } catch (error) {
      console.error('Error approving proof:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (proofId: string) => {
    if (!rejectReason.trim()) return;
    setProcessingId(proofId);
    try {
      await onRejectProof(proofId, rejectReason);
      setActiveRejectId(null);
      setRejectReason('');
      buildTimeline();
    } catch (error) {
      console.error('Error rejecting proof:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const filterTypes = [
    { id: 'all', label: 'All', icon: Sparkles },
    { id: 'proof', label: 'Proof', icon: Camera },
    { id: 'milestone', label: 'Milestones', icon: Flag },
    { id: 'pending', label: 'Needs Review', icon: Clock },
  ];

  const filteredActivities = activities.filter(activity => {
    if (filter === 'all') return true;
    if (filter === 'proof') {
      return ['proof_added', 'photo_uploaded', 'video_uploaded', 'note_added', 'signature_captured', 'document_uploaded'].includes(activity.type);
    }
    if (filter === 'milestone') {
      return activity.type === 'milestone_completed';
    }
    if (filter === 'pending') {
      return activity.metadata?.requiresApproval && activity.metadata?.approvalStatus === 'pending';
    }
    return true;
  });

  const pendingCount = activities.filter(a => a.metadata?.requiresApproval && a.metadata?.approvalStatus === 'pending').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          <p className="text-sm text-gray-500">Loading timeline...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-cyan-50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl text-white">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Project Activity</h3>
              <p className="text-sm text-gray-500">{activities.length} events • Real-time updates</p>
            </div>
          </div>
          {pendingCount > 0 && (
            <div className="px-3 py-1.5 bg-orange-100 text-orange-700 rounded-full text-sm font-medium flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {pendingCount} awaiting review
            </div>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {filterTypes.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                filter === f.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <f.icon className="w-4 h-4" />
              {f.label}
              {f.id === 'pending' && pendingCount > 0 && (
                <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs ${
                  filter === f.id ? 'bg-white/20' : 'bg-orange-100 text-orange-700'
                }`}>
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="p-6">
        {filteredActivities.length > 0 ? (
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-200 via-gray-200 to-gray-100" />
            
            <div className="space-y-6">
              {filteredActivities.map((activity) => {
                const colors = getActivityColor(activity.type);
                const isExpanded = expandedItems.has(activity.id);
                const isPending = activity.metadata?.requiresApproval && activity.metadata?.approvalStatus === 'pending';
                const isApproved = activity.metadata?.approvalStatus === 'approved';
                const isRejected = activity.metadata?.approvalStatus === 'rejected';
                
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
                    <div className={`rounded-xl overflow-hidden border transition-all ${
                      isPending 
                        ? 'bg-orange-50 border-orange-200 shadow-md' 
                        : isApproved
                        ? 'bg-green-50 border-green-200'
                        : isRejected
                        ? 'bg-red-50 border-red-200'
                        : 'bg-gray-50 border-gray-100 hover:bg-gray-100 hover:shadow-md'
                    }`}>
                      <div 
                        className="p-4 cursor-pointer"
                        onClick={() => activity.proofEntry && toggleExpand(activity.id)}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center flex-wrap gap-2 mb-1">
                              <h4 className="font-semibold text-gray-900">{activity.title}</h4>
                              
                              {/* Status Badges */}
                              {isPending && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-medium rounded-full">
                                  <Clock className="w-3 h-3" />
                                  Awaiting Your Review
                                </span>
                              )}
                              {isApproved && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Approved
                                </span>
                              )}
                              {isRejected && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                                  <XCircle className="w-3 h-3" />
                                  Rejected
                                </span>
                              )}
                              
                              {/* Verification Badges */}
                              {activity.metadata?.gpsVerified && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                                  <MapPin className="w-3 h-3" />
                                  GPS
                                </span>
                              )}
                              {activity.metadata?.timestampVerified && ['proof_added', 'photo_uploaded', 'video_uploaded'].includes(activity.type) && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                                  <Clock className="w-3 h-3" />
                                  Timestamped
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
                            </div>
                          </div>
                          
                          {/* Timestamp & Expand */}
                          <div className="text-right flex-shrink-0 flex items-start gap-2">
                            <div>
                              <div className="text-sm font-medium text-gray-700">{formatTimestamp(activity.timestamp)}</div>
                              <div className="text-xs text-gray-400">
                                {formatFullTimestamp(activity.timestamp)}
                              </div>
                            </div>
                            {activity.proofEntry && (
                              <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                                {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Content with Proof Preview & Actions */}
                      {isExpanded && activity.proofEntry && (
                        <div className="border-t border-gray-200 p-4 bg-white">
                          {/* Proof Preview */}
                          {activity.proofEntry.file_url && (
                            <div className="mb-4">
                              {activity.proofEntry.entry_type === 'photo' ? (
                                <img
                                  src={activity.proofEntry.file_url}
                                  alt={activity.proofEntry.title}
                                  className="w-full max-h-64 object-cover rounded-lg"
                                />
                              ) : activity.proofEntry.entry_type === 'video' ? (
                                <video
                                  src={activity.proofEntry.file_url}
                                  controls
                                  className="w-full max-h-64 rounded-lg"
                                />
                              ) : (
                                <a
                                  href={activity.proofEntry.file_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                  <FileText className="w-5 h-5 text-blue-600" />
                                  <span className="text-sm font-medium text-gray-700">
                                    {activity.proofEntry.file_name || 'View Document'}
                                  </span>
                                </a>
                              )}
                            </div>
                          )}

                          {/* Approval Actions */}
                          {isPending && (
                            <div className="space-y-3">
                              {activeApprovalId === activity.proofEntryId ? (
                                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Add a comment (optional)
                                  </label>
                                  <textarea
                                    value={approvalComment}
                                    onChange={(e) => setApprovalComment(e.target.value)}
                                    placeholder="Great work! This looks perfect..."
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                    rows={2}
                                  />
                                  <div className="flex gap-2 mt-3">
                                    <button
                                      onClick={() => handleApprove(activity.proofEntryId!)}
                                      disabled={processingId === activity.proofEntryId}
                                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                      {processingId === activity.proofEntryId ? (
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                      ) : (
                                        <CheckCircle2 className="w-4 h-4" />
                                      )}
                                      Confirm Approval
                                    </button>
                                    <button
                                      onClick={() => setActiveApprovalId(null)}
                                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : activeRejectId === activity.proofEntryId ? (
                                <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Reason for rejection <span className="text-red-500">*</span>
                                  </label>
                                  <textarea
                                    value={rejectReason}
                                    onChange={(e) => setRejectReason(e.target.value)}
                                    placeholder="Please explain why this proof entry doesn't meet requirements..."
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                    rows={2}
                                    required
                                  />
                                  <div className="flex gap-2 mt-3">
                                    <button
                                      onClick={() => handleReject(activity.proofEntryId!)}
                                      disabled={!rejectReason.trim() || processingId === activity.proofEntryId}
                                      className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                      {processingId === activity.proofEntryId ? (
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                      ) : (
                                        <XCircle className="w-4 h-4" />
                                      )}
                                      Confirm Rejection
                                    </button>
                                    <button
                                      onClick={() => setActiveRejectId(null)}
                                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => setActiveApprovalId(activity.proofEntryId!)}
                                    className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                                  >
                                    <ThumbsUp className="w-4 h-4" />
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => setActiveRejectId(activity.proofEntryId!)}
                                    className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                                  >
                                    <ThumbsDown className="w-4 h-4" />
                                    Reject
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Show rejection reason if rejected */}
                          {isRejected && activity.proofEntry.rejection_reason && (
                            <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                              <p className="text-sm font-medium text-red-700 mb-1">Rejection Reason:</p>
                              <p className="text-sm text-red-600">{activity.proofEntry.rejection_reason}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Milestone Sign-off Button */}
                      {activity.type === 'milestone_completed' && activity.milestoneId && (
                        <div className="border-t border-gray-200 p-4 bg-white">
                          <button
                            onClick={() => onMilestoneSignOff(activity.milestoneId!)}
                            className="w-full px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-cyan-700 transition-all flex items-center justify-center gap-2"
                          >
                            <Edit3 className="w-4 h-4" />
                            Sign Off on Milestone
                          </button>
                        </div>
                      )}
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
              Activity will appear here as work progresses on your project.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientActivityTimeline;
