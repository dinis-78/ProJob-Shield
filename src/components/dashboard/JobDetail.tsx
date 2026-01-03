import React, { useState, useEffect } from 'react';
import { Job, ProofEntry, Milestone, TeamMember, Dispute } from '@/types';
import { 
  ArrowLeftIcon, 
  LocationIcon, 
  CalendarIcon, 
  DollarIcon, 
  CameraIcon, 
  DocumentIcon,
  DownloadIcon,
  ShareIcon,
  CheckCircleIcon,
  ClockIcon,
  PhotoIcon,
  VideoIcon,
  UserGroupIcon,
  UserPlusIcon,
  ScaleIcon,
  AlertIcon,
  ChatIcon,
  MessageSquareIcon
} from '@/components/icons/Icons';
import { supabase } from '@/lib/supabase';
import { projectImages } from '@/data/sampleData';
import AssignTeamToJobModal from '@/components/modals/AssignTeamToJobModal';
import InitiateDisputeModal from '@/components/modals/InitiateDisputeModal';
import JobChat from '@/components/chat/JobChat';
import { JobTextChat } from '@/components/chat/JobTextChat';
import ChatNotificationBadge from '@/components/chat/ChatNotificationBadge';
import JobActivityTimeline from '@/components/accountability/JobActivityTimeline';
import { 
  History, 
  TrendingUp, 
  Shield, 
  Eye,
  FileCheck,
  Clock,
  MapPin,
  Sparkles,
  MessageCircle
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface JobDetailProps {
  job: Job;
  userId: string;
  onBack: () => void;
  onAddProof: () => void;
  onShareJob: () => void;
  onViewDispute?: (dispute: Dispute) => void;
}

const JobDetail: React.FC<JobDetailProps> = ({ job, userId, onBack, onAddProof, onShareJob, onViewDispute }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'proof' | 'milestones' | 'team' | 'dispute' | 'chat'>('overview');
  const [proofEntries, setProofEntries] = useState<ProofEntry[]>([]);
  const [assignedMembers, setAssignedMembers] = useState<TeamMember[]>([]);
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [currentUserName, setCurrentUserName] = useState<string>('You');
  const [chatMode, setChatMode] = useState<'text' | 'full'>('text');

  // Fetch current user name on mount
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('users')
            .select('full_name')
            .eq('id', user.id)
            .single();
          
          if (profile?.full_name) {
            setCurrentUserName(profile.full_name);
          } else if (user.email) {
            setCurrentUserName(user.email.split('@')[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching current user:', err);
      }
    };
    
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    fetchProofEntries();
    fetchAssignedMembers();
    fetchDispute();
  }, [job.id]);



  const fetchProofEntries = async () => {
    try {
      const { data, error } = await supabase
        .from('proof_entries')
        .select('*')
        .eq('job_id', job.id)
        .order('timestamp', { ascending: false });

      if (error) throw error;
      setProofEntries(data || []);
    } catch (err) {
      console.error('Error fetching proof entries:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedMembers = async () => {
    try {
      const { data: assignments, error: assignmentsError } = await supabase
        .from('team_job_assignments')
        .select('team_member_id')
        .eq('job_id', job.id);

      if (assignmentsError) throw assignmentsError;

      if (assignments && assignments.length > 0) {
        const memberIds = assignments.map(a => a.team_member_id);
        const { data: members, error: membersError } = await supabase
          .from('team_members')
          .select('*')
          .in('id', memberIds);

        if (membersError) throw membersError;
        setAssignedMembers(members || []);
      } else {
        setAssignedMembers([]);
      }
    } catch (err) {
      console.error('Error fetching assigned members:', err);
    }
  };

  const fetchDispute = async () => {
    try {
      const { data, error } = await supabase
        .from('disputes')
        .select('*')
        .eq('job_id', job.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setDispute(data || null);
    } catch (err) {
      console.error('Error fetching dispute:', err);
    }
  };

  const handleDisputeCreated = (newDispute: Dispute) => {
    setDispute(newDispute);
    setActiveTab('dispute');
  };

  const statusColors = {
    active: 'bg-green-100 text-green-700 border-green-200',
    completed: 'bg-blue-100 text-blue-700 border-blue-200',
    disputed: 'bg-red-100 text-red-700 border-red-200',
    cancelled: 'bg-gray-100 text-gray-700 border-gray-200',
  };

  const imageIndex = parseInt(job.id) % projectImages.length;

  const generateReport = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-pdf-report', {
        body: {
          job,
          proofEntries,
          reportType: 'full',
          includeEvidence: true,
          includeTimeline: true,
          includeGpsData: true,
        },
      });

      if (error) throw error;

      // Open the generated HTML in a new window for printing
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(data.html);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => printWindow.print(), 500);
      }
    } catch (err) {
      console.error('Error generating report:', err);
      alert('Failed to generate report. Please try again.');
    }
  };

  const gpsVerifiedCount = proofEntries.filter(p => p.gps_latitude && p.gps_longitude).length;

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Jobs
        </button>

        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{job.title}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${statusColors[job.status]}`}>
                {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
              </span>
            </div>
            <p className="text-gray-600">{job.client_name}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={onAddProof}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
            >
              <CameraIcon className="w-5 h-5" />
              Add Proof
            </button>
            <button
              onClick={generateReport}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
            >
              <DownloadIcon className="w-5 h-5" />
              Generate Report
            </button>
            {job.status !== 'disputed' && !dispute && (
              <button
                onClick={() => setShowDisputeModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 font-semibold rounded-xl hover:bg-red-100 transition-colors border border-red-200"
              >
                <ScaleIcon className="w-5 h-5" />
                Initiate Dispute
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Dispute Alert Banner */}
      {(job.status === 'disputed' || dispute) && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertIcon className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h4 className="font-semibold text-red-800">Dispute Active</h4>
              <p className="text-sm text-red-600">
                {dispute?.title || 'This job has an active dispute'}
              </p>
            </div>
          </div>
          {dispute && onViewDispute && (
            <button
              onClick={() => onViewDispute(dispute)}
              className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
            >
              View Dispute
            </button>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200 overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview', icon: Eye },
          { id: 'timeline', label: 'Activity Timeline', icon: History, highlight: true },
          { id: 'proof', label: `Proof (${proofEntries.length})`, icon: FileCheck },
          { id: 'chat', label: 'Messages', icon: ChatIcon, hasNotification: true },
          { id: 'team', label: `Team (${assignedMembers.length})`, icon: UserGroupIcon },
          { id: 'milestones', label: 'Milestones', icon: TrendingUp },
          ...(dispute ? [{ id: 'dispute', label: 'Dispute', icon: ScaleIcon }] : []),
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-3 font-medium transition-colors border-b-2 -mb-px whitespace-nowrap flex items-center gap-2 ${
              activeTab === tab.id
                ? tab.highlight 
                  ? 'text-emerald-600 border-emerald-600 bg-emerald-50/50'
                  : 'text-blue-600 border-blue-600'
                : tab.highlight
                  ? 'text-emerald-600/70 border-transparent hover:text-emerald-700 hover:bg-emerald-50/30'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            {tab.icon && <tab.icon className="w-4 h-4" />}
            {tab.label}
            {tab.highlight && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-500 text-white rounded-full">
                KEY
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Image */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <img
                src={projectImages[imageIndex]}
                alt={job.title}
                className="w-full h-64 object-cover"
              />
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Description</h3>
              <p className="text-gray-600">
                {job.description || 'No description provided.'}
              </p>
            </div>

            {/* Activity Timeline Preview - KEY DIFFERENTIATOR */}
            <div className="bg-gradient-to-br from-emerald-50 to-cyan-50 rounded-2xl shadow-lg border border-emerald-100 overflow-hidden">
              <div className="p-6 border-b border-emerald-100/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-xl text-white">
                      <History className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-gray-900">Activity Timeline</h3>
                        <span className="px-2 py-0.5 text-xs font-bold bg-emerald-500 text-white rounded-full flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          KEY FEATURE
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">Complete audit trail of all job activities</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('timeline')}
                    className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-2"
                  >
                    View Full Timeline
                    <ArrowLeftIcon className="w-4 h-4 rotate-180" />
                  </button>
                </div>
              </div>
              
              {/* Timeline Stats */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-white/50">
                <div className="text-center p-3 bg-white rounded-xl">
                  <div className="text-2xl font-bold text-emerald-600">{proofEntries.length}</div>
                  <div className="text-xs text-gray-500 font-medium">Proof Entries</div>
                </div>
                <div className="text-center p-3 bg-white rounded-xl">
                  <div className="text-2xl font-bold text-blue-600">{gpsVerifiedCount}</div>
                  <div className="text-xs text-gray-500 font-medium">GPS Verified</div>
                </div>
                <div className="text-center p-3 bg-white rounded-xl">
                  <div className="text-2xl font-bold text-purple-600">{assignedMembers.length}</div>
                  <div className="text-xs text-gray-500 font-medium">Team Members</div>
                </div>
              </div>
              
              {/* Compact Timeline Preview */}
              <div className="p-4">
                <JobActivityTimeline 
                  job={job} 
                  userId={userId} 
                  compact={true}
                  maxItems={3}
                  onViewAll={() => setActiveTab('timeline')}
                />
              </div>
            </div>

            {/* Recent Proof */}

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Recent Proof Entries</h3>
                <button
                  onClick={() => setActiveTab('proof')}
                  className="text-blue-600 font-medium hover:underline"
                >
                  View All
                </button>
              </div>
              
              {proofEntries.length > 0 ? (
                <div className="space-y-3">
                  {proofEntries.slice(0, 3).map((entry) => (
                    <div key={entry.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        {entry.entry_type === 'photo' ? (
                          <PhotoIcon className="w-6 h-6 text-blue-600" />
                        ) : entry.entry_type === 'video' ? (
                          <VideoIcon className="w-6 h-6 text-blue-600" />
                        ) : (
                          <DocumentIcon className="w-6 h-6 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{entry.title}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(entry.timestamp).toLocaleString()}
                        </div>
                      </div>
                      {entry.gps_latitude && (
                        <span className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                          <MapPin className="w-3 h-3" />
                          GPS
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No proof entries yet.</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Details */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Job Details</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <LocationIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm text-gray-500">Location</div>
                    <div className="font-medium text-gray-900">
                      {job.address}<br />
                      {job.city}, {job.state} {job.zip_code}<br />
                      {job.country}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <div className="text-sm text-gray-500">Timeline</div>
                    <div className="font-medium text-gray-900">
                      {job.start_date ? new Date(job.start_date).toLocaleDateString() : 'Not set'} - {job.end_date ? new Date(job.end_date).toLocaleDateString() : 'Not set'}
                    </div>
                  </div>
                </div>

                {job.contract_amount && (
                  <div className="flex items-start gap-3">
                    <DollarIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <div className="text-sm text-gray-500">Contract Value</div>
                      <div className="font-medium text-gray-900">
                        ${job.contract_amount.toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Assigned Team */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Assigned Team</h3>
                <button
                  onClick={() => setShowAssignModal(true)}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <UserPlusIcon className="w-5 h-5" />
                </button>
              </div>
              {assignedMembers.length > 0 ? (
                <div className="space-y-2">
                  {assignedMembers.slice(0, 3).map((member) => (
                    <div key={member.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                        {(member.full_name || member.email).charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 text-sm truncate">
                          {member.full_name || 'Unnamed'}
                        </div>
                        <div className="text-xs text-gray-500 capitalize">{member.role}</div>
                      </div>
                    </div>
                  ))}
                  {assignedMembers.length > 3 && (
                    <button
                      onClick={() => setActiveTab('team')}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      +{assignedMembers.length - 3} more
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-2">No team members assigned</p>
              )}
            </div>

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl p-6 text-white">
              <h3 className="font-bold mb-4">Documentation Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-3xl font-bold">{proofEntries.length}</div>
                  <div className="text-blue-100 text-sm">Proof Entries</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">{gpsVerifiedCount}</div>
                  <div className="text-blue-100 text-sm">GPS Verified</div>
                </div>
              </div>
            </div>

            {/* Timeline CTA Card */}
            <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-5 h-5" />
                <h3 className="font-bold">Court-Ready Evidence</h3>
              </div>
              <p className="text-emerald-100 text-sm mb-4">
                Your activity timeline provides a complete, timestamped audit trail that's admissible in legal proceedings.
              </p>
              <button
                onClick={() => setActiveTab('timeline')}
                className="w-full py-2 bg-white/20 hover:bg-white/30 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <History className="w-4 h-4" />
                View Full Timeline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL ACTIVITY TIMELINE TAB - KEY DIFFERENTIATOR */}
      {activeTab === 'timeline' && (
        <div className="space-y-6">
          {/* Timeline Header Banner */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl p-6 text-white">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <History className="w-8 h-8" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-2xl font-bold">Job Activity Timeline</h2>
                    <span className="px-2 py-0.5 text-xs font-bold bg-white/20 rounded-full flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      KEY DIFFERENTIATOR
                    </span>
                  </div>
                  <p className="text-emerald-100">
                    Complete audit trail of every action on this job - court-ready and tamper-proof
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-center px-4 py-2 bg-white/10 rounded-xl">
                  <div className="text-2xl font-bold">{proofEntries.length}</div>
                  <div className="text-xs text-emerald-100">Events</div>
                </div>
                <div className="text-center px-4 py-2 bg-white/10 rounded-xl">
                  <div className="text-2xl font-bold">{gpsVerifiedCount}</div>
                  <div className="text-xs text-emerald-100">GPS Verified</div>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Benefits */}
          <div className="grid md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Clock className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 text-sm">Timestamped</h4>
                <p className="text-xs text-gray-500">Every event has an immutable timestamp</p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 text-sm">GPS Verified</h4>
                <p className="text-xs text-gray-500">Location data captured automatically</p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Shield className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 text-sm">Court-Ready</h4>
                <p className="text-xs text-gray-500">Admissible documentation for disputes</p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Eye className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 text-sm">Client Tracking</h4>
                <p className="text-xs text-gray-500">See when clients view your work</p>
              </div>
            </div>
          </div>

          {/* Full Timeline Component */}
          <JobActivityTimeline 
            job={job} 
            userId={userId} 
            compact={false}
          />
        </div>
      )}

      {activeTab === 'proof' && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">All Proof Entries</h3>
            <button
              onClick={onAddProof}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <CameraIcon className="w-4 h-4" />
              Add Entry
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-500">Loading proof entries...</p>
            </div>
          ) : proofEntries.length > 0 ? (
            <div className="space-y-4">
              {proofEntries.map((entry) => (
                <div key={entry.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  {entry.file_url && entry.entry_type === 'photo' ? (
                    <img
                      src={entry.file_url}
                      alt={entry.title}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-blue-100 rounded-lg flex items-center justify-center">
                      {entry.entry_type === 'photo' ? (
                        <PhotoIcon className="w-8 h-8 text-blue-600" />
                      ) : entry.entry_type === 'video' ? (
                        <VideoIcon className="w-8 h-8 text-blue-600" />
                      ) : (
                        <DocumentIcon className="w-8 h-8 text-blue-600" />
                      )}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">{entry.title}</h4>
                        {entry.description && (
                          <p className="text-sm text-gray-600 mt-1">{entry.description}</p>
                        )}
                      </div>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full capitalize">
                        {entry.entry_type}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <ClockIcon className="w-4 h-4" />
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                      {entry.gps_latitude && (
                        <span className="flex items-center gap-1 text-green-600">
                          <LocationIcon className="w-4 h-4" />
                          GPS Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <CameraIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">No proof entries yet</h4>
              <p className="text-gray-500 mb-4">Start documenting your work by adding photos, videos, or notes.</p>
              <button
                onClick={onAddProof}
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                Add Your First Entry
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'team' && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Assigned Team Members</h3>
            <button
              onClick={() => setShowAssignModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <UserPlusIcon className="w-4 h-4" />
              Assign Members
            </button>
          </div>

          {assignedMembers.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {assignedMembers.map((member) => (
                <div key={member.id} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                      {(member.full_name || member.email).charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{member.full_name || 'Unnamed'}</h4>
                      <p className="text-sm text-gray-500">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                      member.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                      member.role === 'member' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {member.role}
                    </span>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                      member.status === 'active' ? 'bg-green-100 text-green-700' :
                      member.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {member.status}
                    </span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="text-xs text-gray-500">Permissions:</div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {member.permissions?.view_jobs && (
                        <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">View</span>
                      )}
                      {member.permissions?.add_proof && (
                        <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">Add Proof</span>
                      )}
                      {member.permissions?.manage_jobs && (
                        <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">Manage</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <UserGroupIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">No team members assigned</h4>
              <p className="text-gray-500 mb-4">Assign team members to collaborate on this job.</p>
              <button
                onClick={() => setShowAssignModal(true)}
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                Assign Team Members
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'milestones' && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Project Milestones</h3>
          <div className="text-center py-12">
            <CheckCircleIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No milestones yet</h4>
            <p className="text-gray-500 mb-4">Create milestones to track project progress and payments.</p>
            <button className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors">
              Add Milestone
            </button>
          </div>
        </div>
      )}

      {activeTab === 'chat' && (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Chat Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden" style={{ height: '600px' }}>
              {chatMode === 'text' ? (
                <JobTextChat
                  jobId={job.id}
                  jobTitle={job.title}
                  jobStatus={job.status}
                  currentUserId={userId}
                  currentUserName={currentUserName}
                  currentUserType="contractor"
                  clientName={job.client_name}
                  contractorName={currentUserName}
                />
              ) : (
                <JobChat
                  jobId={job.id}
                  jobTitle={job.title}
                  clientName={job.client_name}
                  proofEntries={proofEntries}
                />
              )}
            </div>
          </div>

          {/* Chat Sidebar */}
          <div className="space-y-6">
            {/* Chat Mode Switcher */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Chat Options</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setChatMode('text')}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-colors ${
                    chatMode === 'text' 
                      ? 'border-blue-500 bg-blue-50 text-blue-700' 
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <MessageCircle className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-medium">Text Chat</div>
                    <div className="text-xs text-gray-500">Simple text messaging</div>
                  </div>
                </button>
                <button
                  onClick={() => setChatMode('full')}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-colors ${
                    chatMode === 'full' 
                      ? 'border-blue-500 bg-blue-50 text-blue-700' 
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <MessageSquareIcon className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-medium">Full Chat</div>
                    <div className="text-xs text-gray-500">With file sharing & proof references</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Chat Participants */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Participants</h3>
              <div className="space-y-3">
                {/* Client */}
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                    {job.client_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{job.client_name}</div>
                    <div className="text-xs text-gray-500">Client</div>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                    Client
                  </span>
                </div>

                {/* Current User (Contractor) */}
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-200">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                    {currentUserName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{currentUserName}</div>
                    <div className="text-xs text-gray-500">You (Contractor)</div>
                  </div>
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                    You
                  </span>
                </div>

                {/* Team Members */}
                {assignedMembers.length > 0 && (
                  <>
                    <div className="text-xs font-medium text-gray-500 mt-4 mb-2">Team Members</div>
                    {assignedMembers.slice(0, 3).map((member) => (
                      <div key={member.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                          {(member.full_name || member.email).charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{member.full_name || 'Unnamed'}</div>
                          <div className="text-xs text-gray-500 capitalize">{member.role}</div>
                        </div>
                      </div>
                    ))}
                    {assignedMembers.length > 3 && (
                      <button
                        onClick={() => setActiveTab('team')}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        +{assignedMembers.length - 3} more team members
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Chat Status Info */}
            <div className={`rounded-2xl p-6 ${
              job.status === 'active' 
                ? 'bg-gradient-to-br from-green-600 to-emerald-600 text-white'
                : job.status === 'completed'
                  ? 'bg-gradient-to-br from-blue-600 to-cyan-600 text-white'
                  : job.status === 'disputed'
                    ? 'bg-gradient-to-br from-red-600 to-orange-600 text-white'
                    : 'bg-gradient-to-br from-gray-600 to-gray-700 text-white'
            }`}>
              <div className="flex items-center gap-2 mb-3">
                <MessageCircle className="w-5 h-5" />
                <h3 className="font-bold">Chat Status</h3>
              </div>
              <p className="text-sm opacity-90 mb-2">
                {job.status === 'active' && 'Chat is fully active. You can send and receive messages.'}
                {job.status === 'completed' && 'Job completed. Chat is read-only for reference.'}
                {job.status === 'disputed' && 'Job is disputed. Chat is read-only during resolution.'}
                {job.status === 'cancelled' && 'Job cancelled. Chat is read-only.'}
              </p>
              <div className="flex items-center gap-2 text-xs opacity-75">
                <div className={`w-2 h-2 rounded-full ${
                  job.status === 'active' ? 'bg-green-300 animate-pulse' : 'bg-white/50'
                }`} />
                {job.status === 'active' ? 'Live messaging enabled' : 'Read-only mode'}
              </div>
            </div>
          </div>
        </div>
      )}


      {activeTab === 'dispute' && dispute && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <ScaleIcon className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">{dispute.title}</h3>
                <p className="text-sm text-gray-500 capitalize">{dispute.dispute_type} Dispute</p>
              </div>
            </div>
            {onViewDispute && (
              <button
                onClick={() => onViewDispute(dispute)}
                className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                View Full Details
              </button>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Status</h4>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                dispute.status === 'open' ? 'bg-yellow-100 text-yellow-700' :
                dispute.status === 'under_review' ? 'bg-blue-100 text-blue-700' :
                dispute.status === 'resolved' ? 'bg-green-100 text-green-700' :
                dispute.status === 'escalated' ? 'bg-red-100 text-red-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {dispute.status.replace('_', ' ')}
              </span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Amount Disputed</h4>
              <p className="text-gray-900">
                {dispute.amount_disputed ? `$${dispute.amount_disputed.toLocaleString()}` : 'Not specified'}
              </p>
            </div>
            <div className="md:col-span-2">
              <h4 className="font-semibold text-gray-700 mb-2">Description</h4>
              <p className="text-gray-600">{dispute.description}</p>
            </div>
          </div>
        </div>
      )}

      {/* Assign Team Modal */}
      <AssignTeamToJobModal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        job={job}
        ownerId={userId}
        onAssignmentChanged={fetchAssignedMembers}
      />

      {/* Initiate Dispute Modal */}
      <InitiateDisputeModal
        isOpen={showDisputeModal}
        onClose={() => setShowDisputeModal(false)}
        job={job}
        userId={userId}
        onDisputeCreated={handleDisputeCreated}
      />
    </div>
  );
};

export default JobDetail;
