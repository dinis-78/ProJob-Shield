import React, { useState, useEffect, useCallback } from 'react';
import { Job, ProofEntry, Milestone, ClientAccess } from '@/types';
import { supabase } from '@/lib/supabase';
import { 
  ShieldCheckIcon, 
  LocationIcon, 
  CalendarIcon, 
  CameraIcon,
  DocumentIcon,
  ClockIcon,
  CheckCircleIcon,
  PhotoIcon,
  VideoIcon,
  StarIcon,
  PhoneIcon,
  MailIcon,
} from '@/components/icons/Icons';
import { 
  Eye, 
  Clock, 
  FileText, 
  Flag, 
  Bell, 
  RefreshCw,
  ChevronRight,
  Activity,
  Users,
  FileSignature,
  Shield,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { projectImages, contractorImages, teamMemberData, subcontractorData } from '@/data/sampleData';
import ClientActivityTimeline from './ClientActivityTimeline';
import ClientSignatureCapture, { SignatureData } from './ClientSignatureCapture';

interface ClientPortalProps {
  accessToken: string;
}

// Sample contractor info for the portal
const contractorInfo = {
  name: 'Rodriguez Construction',
  owner: 'Marcus Rodriguez',
  image: contractorImages[0],
  phone: '(555) 123-4567',
  email: 'marcus@rodriguezconst.com',
  license: 'CA-789456',
  rating: 4.9,
  reviewCount: 127,
  yearsInBusiness: 15,
};

type TabType = 'overview' | 'timeline' | 'milestones' | 'team';

const ClientPortal: React.FC<ClientPortalProps> = ({ accessToken }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [proofEntries, setProofEntries] = useState<ProofEntry[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [clientAccess, setClientAccess] = useState<ClientAccess | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('timeline');
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    loadPortalData();
  }, [accessToken]);

  // Set up real-time subscription for proof entries
  useEffect(() => {
    if (!job?.id) return;

    const channel = supabase
      .channel(`client-portal-${job.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'proof_entries',
          filter: `job_id=eq.${job.id}`
        },
        (payload) => {
          console.log('Real-time update received:', payload);
          loadProofEntries(job.id);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'milestones',
          filter: `job_id=eq.${job.id}`
        },
        (payload) => {
          console.log('Milestone update received:', payload);
          loadMilestones(job.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [job?.id]);

  const loadPortalData = async () => {
    try {
      // Verify access token and get job ID
      const { data: accessData, error: accessError } = await supabase
        .from('client_access')
        .select('*')
        .eq('access_token', accessToken)
        .single();

      if (accessError || !accessData) {
        setError('Invalid or expired access link.');
        setLoading(false);
        return;
      }

      // Check if expired
      if (accessData.expires_at && new Date(accessData.expires_at) < new Date()) {
        setError('This access link has expired.');
        setLoading(false);
        return;
      }

      setClientAccess(accessData);

      // Update view count and track client view
      await supabase
        .from('client_access')
        .update({ 
          view_count: (accessData.view_count || 0) + 1,
          last_viewed_at: new Date().toISOString()
        })
        .eq('id', accessData.id);

      // Fetch job data
      const { data: jobData, error: jobError } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', accessData.job_id)
        .single();

      if (jobError || !jobData) {
        setError('Job not found.');
        setLoading(false);
        return;
      }

      setJob(jobData);

      // Load proof entries and milestones
      await Promise.all([
        loadProofEntries(accessData.job_id),
        loadMilestones(accessData.job_id)
      ]);

      // Create notification for contractor about client view
      await supabase.from('notifications').insert({
        user_id: jobData.user_id,
        type: 'client_view',
        title: 'Client Viewed Portal',
        message: `${accessData.client_name || 'A client'} viewed the portal for "${jobData.title}".`,
        job_id: jobData.id,
      });

      // Log the client view in activity logs
      await supabase.from('activity_logs').insert({
        user_id: jobData.user_id,
        action_type: 'client_viewed',
        entity_type: 'job',
        entity_id: jobData.id,
        description: `${accessData.client_name || 'Client'} viewed the project timeline`,
        metadata: {
          client_name: accessData.client_name,
          client_email: accessData.client_email,
          view_count: (accessData.view_count || 0) + 1
        }
      });

    } catch (err) {
      console.error('Error loading portal:', err);
      setError('Failed to load portal data.');
    } finally {
      setLoading(false);
    }
  };

  const loadProofEntries = async (jobId: string) => {
    const { data: proofData } = await supabase
      .from('proof_entries')
      .select('*')
      .eq('job_id', jobId)
      .order('timestamp', { ascending: false });

    setProofEntries(proofData || []);
  };

  const loadMilestones = async (jobId: string) => {
    const { data: milestoneData } = await supabase
      .from('milestones')
      .select('*')
      .eq('job_id', jobId)
      .order('due_date', { ascending: true });

    setMilestones(milestoneData || []);
  };

  const handleRefresh = async () => {
    if (!job?.id) return;
    setRefreshing(true);
    await Promise.all([
      loadProofEntries(job.id),
      loadMilestones(job.id)
    ]);
    setLastRefresh(new Date());
    setRefreshing(false);
  };

  const handleApproveProof = async (proofId: string, comment?: string) => {
    if (!job || !clientAccess) return;

    // Update proof entry status
    await supabase
      .from('proof_entries')
      .update({ 
        status: 'accepted',
        updated_at: new Date().toISOString()
      })
      .eq('id', proofId);

    // Create notification for contractor
    await supabase.from('notifications').insert({
      user_id: job.user_id,
      type: 'proof_accepted',
      title: 'Proof Entry Approved',
      message: `${clientAccess.client_name || 'Client'} approved a proof entry${comment ? `: "${comment}"` : ''}.`,
      job_id: job.id,
    });

    // Log the approval in activity logs
    await supabase.from('activity_logs').insert({
      user_id: job.user_id,
      action_type: 'client_approved_proof',
      entity_type: 'proof_entry',
      entity_id: proofId,
      description: `${clientAccess.client_name || 'Client'} approved proof entry`,
      metadata: {
        client_name: clientAccess.client_name,
        comment: comment
      }
    });

    // Refresh proof entries
    await loadProofEntries(job.id);
  };

  const handleRejectProof = async (proofId: string, reason: string) => {
    if (!job || !clientAccess) return;

    // Update proof entry status
    await supabase
      .from('proof_entries')
      .update({ 
        status: 'rejected',
        rejection_reason: reason,
        updated_at: new Date().toISOString()
      })
      .eq('id', proofId);

    // Create notification for contractor
    await supabase.from('notifications').insert({
      user_id: job.user_id,
      type: 'proof_rejected',
      title: 'Proof Entry Rejected',
      message: `${clientAccess.client_name || 'Client'} rejected a proof entry: "${reason}"`,
      job_id: job.id,
    });

    // Log the rejection in activity logs
    await supabase.from('activity_logs').insert({
      user_id: job.user_id,
      action_type: 'client_rejected_proof',
      entity_type: 'proof_entry',
      entity_id: proofId,
      description: `${clientAccess.client_name || 'Client'} rejected proof entry`,
      metadata: {
        client_name: clientAccess.client_name,
        reason: reason
      }
    });

    // Refresh proof entries
    await loadProofEntries(job.id);
  };

  const handleMilestoneSignOff = (milestoneId: string) => {
    const milestone = milestones.find(m => m.id === milestoneId);
    if (milestone) {
      setSelectedMilestone(milestone);
      setSignatureModalOpen(true);
    }
  };

  const handleSignatureSubmit = async (signatureData: SignatureData) => {
    if (!job || !clientAccess || !selectedMilestone) return;

    try {
      // Upload signature image to storage
      const signatureBlob = await fetch(signatureData.signatureDataUrl).then(r => r.blob());
      const fileName = `signatures/${job.id}/${selectedMilestone.id}-${Date.now()}.png`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('proof-files')
        .upload(fileName, signatureBlob, {
          contentType: 'image/png'
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('proof-files')
        .getPublicUrl(fileName);

      // Create a proof entry for the signature
      await supabase.from('proof_entries').insert({
        job_id: job.id,
        user_id: job.user_id,
        entry_type: 'signature',
        title: `Client Sign-off: ${selectedMilestone.title}`,
        description: `Milestone signed off by ${clientAccess.client_name || 'Client'}`,
        file_url: urlData.publicUrl,
        gps_latitude: signatureData.gpsLocation?.latitude,
        gps_longitude: signatureData.gpsLocation?.longitude,
        timestamp: signatureData.signedAt,
        status: 'accepted'
      });

      // Update milestone status
      await supabase
        .from('milestones')
        .update({
          status: 'completed',
          completed_date: new Date().toISOString()
        })
        .eq('id', selectedMilestone.id);

      // Create notification for contractor
      await supabase.from('notifications').insert({
        user_id: job.user_id,
        type: 'milestone_completed',
        title: 'Milestone Signed Off',
        message: `${clientAccess.client_name || 'Client'} signed off on milestone: "${selectedMilestone.title}"`,
        job_id: job.id,
      });

      // Log the sign-off in activity logs
      await supabase.from('activity_logs').insert({
        user_id: job.user_id,
        action_type: 'client_signed_milestone',
        entity_type: 'milestone',
        entity_id: selectedMilestone.id,
        description: `${clientAccess.client_name || 'Client'} signed off on milestone: ${selectedMilestone.title}`,
        metadata: {
          client_name: clientAccess.client_name,
          signature_url: urlData.publicUrl,
          gps_location: signatureData.gpsLocation
        }
      });

      // Refresh data
      await Promise.all([
        loadProofEntries(job.id),
        loadMilestones(job.id)
      ]);

      setSignatureModalOpen(false);
      setSelectedMilestone(null);
    } catch (error) {
      console.error('Error submitting signature:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-500">Loading project portal...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheckIcon className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!job) return null;

  const statusColors = {
    active: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
    disputed: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-700',
  };

  const imageIndex = parseInt(job.id) % projectImages.length;

  // Get team members assigned to this job (sample data)
  const assignedTeam = teamMemberData.slice(0, 4);
  const assignedSubs = subcontractorData.slice(0, 3);

  // Calculate stats
  const pendingProofs = proofEntries.filter(p => !p.status || p.status === 'pending').length;
  const approvedProofs = proofEntries.filter(p => p.status === 'accepted').length;
  const completedMilestones = milestones.filter(m => m.status === 'completed').length;

  const tabs: { id: TabType; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'timeline', label: 'Activity Timeline', icon: <Activity className="w-4 h-4" />, badge: pendingProofs > 0 ? pendingProofs : undefined },
    { id: 'overview', label: 'Overview', icon: <Eye className="w-4 h-4" /> },
    { id: 'milestones', label: 'Milestones', icon: <Flag className="w-4 h-4" /> },
    { id: 'team', label: 'Team', icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheckIcon className="w-8 h-8 text-blue-600" />
            <span className="text-xl font-bold">
              ProJob<span className="text-cyan-500">Shield</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <div className="text-sm text-gray-500 hidden sm:block">
              Last updated: {lastRefresh.toLocaleTimeString()}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-6 lg:p-8 text-white mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <p className="text-blue-100 mb-1">Welcome, {clientAccess?.client_name || 'Client'}</p>
              <h1 className="text-2xl lg:text-3xl font-bold">{job.title}</h1>
              <p className="text-blue-100 mt-2">Track your project progress in real-time</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${statusColors[job.status]}`}>
                {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
              </span>
              {pendingProofs > 0 && (
                <span className="px-4 py-2 rounded-full text-sm font-semibold bg-orange-100 text-orange-700 flex items-center gap-1">
                  <Bell className="w-4 h-4" />
                  {pendingProofs} awaiting review
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <CameraIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{proofEntries.length}</p>
                <p className="text-sm text-gray-500">Proof Entries</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{approvedProofs}</p>
                <p className="text-sm text-gray-500">Approved</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Flag className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{completedMilestones}/{milestones.length}</p>
                <p className="text-sm text-gray-500">Milestones</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Shield className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{proofEntries.filter(p => p.gps_latitude).length}</p>
                <p className="text-sm text-gray-500">GPS Verified</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
          <div className="flex overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.badge && (
                  <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-medium rounded-full">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'timeline' && (
          <ClientActivityTimeline
            job={job}
            clientName={clientAccess?.client_name || 'Client'}
            clientAccessId={clientAccess?.id || ''}
            proofEntries={proofEntries}
            milestones={milestones}
            onApproveProof={handleApproveProof}
            onRejectProof={handleRejectProof}
            onMilestoneSignOff={handleMilestoneSignOff}
          />
        )}

        {activeTab === 'overview' && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Project Image */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <img
                  src={projectImages[imageIndex]}
                  alt={job.title}
                  className="w-full h-64 object-cover"
                />
              </div>

              {/* Description */}
              {job.description && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-3">Project Description</h2>
                  <p className="text-gray-600">{job.description}</p>
                </div>
              )}

              {/* Recent Activity Preview */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
                  <button
                    onClick={() => setActiveTab('timeline')}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                  >
                    View All
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  {proofEntries.slice(0, 3).map(entry => (
                    <div key={entry.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        {entry.entry_type === 'photo' ? (
                          <PhotoIcon className="w-4 h-4 text-blue-600" />
                        ) : entry.entry_type === 'video' ? (
                          <VideoIcon className="w-4 h-4 text-blue-600" />
                        ) : (
                          <DocumentIcon className="w-4 h-4 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{entry.title}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(entry.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                      {entry.status === 'pending' || !entry.status ? (
                        <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded-full">
                          Needs Review
                        </span>
                      ) : entry.status === 'accepted' ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Project Details */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Project Details</h2>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <LocationIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <div className="text-sm text-gray-500">Location</div>
                      <div className="font-medium text-gray-900">
                        {job.address}<br />
                        {job.city}, {job.state}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CalendarIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <div className="text-sm text-gray-500">Timeline</div>
                      <div className="font-medium text-gray-900">
                        {job.start_date ? new Date(job.start_date).toLocaleDateString() : 'TBD'} - {job.end_date ? new Date(job.end_date).toLocaleDateString() : 'TBD'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contractor Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Your Contractor</h2>
                <div className="text-center mb-4">
                  <img
                    src={contractorInfo.image}
                    alt={contractorInfo.owner}
                    className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-4 border-blue-100 shadow-lg"
                  />
                  <h3 className="font-bold text-gray-900">{contractorInfo.owner}</h3>
                  <p className="text-sm text-gray-600">{contractorInfo.name}</p>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    {[...Array(5)].map((_, i) => (
                      <StarIcon 
                        key={i} 
                        className={`w-4 h-4 ${i < Math.floor(contractorInfo.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                      />
                    ))}
                    <span className="text-sm text-gray-600 ml-1">{contractorInfo.rating}</span>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <a href={`tel:${contractorInfo.phone}`} className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors">
                    <PhoneIcon className="w-4 h-4" />
                    <span>{contractorInfo.phone}</span>
                  </a>
                  <a href={`mailto:${contractorInfo.email}`} className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors">
                    <MailIcon className="w-4 h-4" />
                    <span>{contractorInfo.email}</span>
                  </a>
                  <div className="flex items-center gap-2 text-gray-600">
                    <DocumentIcon className="w-4 h-4" />
                    <span>License: {contractorInfo.license}</span>
                  </div>
                </div>
              </div>

              {/* Verification Badge */}
              <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">
                <ShieldCheckIcon className="w-12 h-12 text-green-600 mx-auto mb-3" />
                <h3 className="font-bold text-green-800 mb-1">Verified Documentation</h3>
                <p className="text-sm text-green-600">
                  All entries are timestamped and GPS-verified for authenticity.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'milestones' && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Project Milestones</h2>
                <p className="text-sm text-gray-500">{completedMilestones} of {milestones.length} completed</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full transition-all"
                    style={{ width: `${milestones.length > 0 ? (completedMilestones / milestones.length) * 100 : 0}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700">
                  {milestones.length > 0 ? Math.round((completedMilestones / milestones.length) * 100) : 0}%
                </span>
              </div>
            </div>

            {milestones.length > 0 ? (
              <div className="space-y-4">
                {milestones.map((milestone, index) => (
                  <div 
                    key={milestone.id} 
                    className={`p-4 rounded-xl border transition-all ${
                      milestone.status === 'completed' 
                        ? 'bg-green-50 border-green-200' 
                        : milestone.status === 'in_progress'
                        ? 'bg-blue-50 border-blue-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        milestone.status === 'completed' 
                          ? 'bg-green-100' 
                          : milestone.status === 'in_progress'
                          ? 'bg-blue-100'
                          : 'bg-gray-200'
                      }`}>
                        {milestone.status === 'completed' ? (
                          <CheckCircleIcon className="w-6 h-6 text-green-600" />
                        ) : (
                          <span className="text-lg font-bold text-gray-500">{index + 1}</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className={`font-semibold ${
                              milestone.status === 'completed' ? 'text-green-800' : 'text-gray-900'
                            }`}>
                              {milestone.title}
                            </h3>
                            {milestone.description && (
                              <p className="text-sm text-gray-600 mt-1">{milestone.description}</p>
                            )}
                            <div className="flex items-center gap-4 mt-2 text-sm">
                              {milestone.due_date && (
                                <span className="flex items-center gap-1 text-gray-500">
                                  <CalendarIcon className="w-4 h-4" />
                                  Due: {new Date(milestone.due_date).toLocaleDateString()}
                                </span>
                              )}
                              {milestone.amount && (
                                <span className="flex items-center gap-1 text-gray-500">
                                  ${milestone.amount.toLocaleString()}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              milestone.status === 'completed' 
                                ? 'bg-green-100 text-green-700' 
                                : milestone.status === 'in_progress'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              {milestone.status === 'completed' ? 'Completed' : milestone.status === 'in_progress' ? 'In Progress' : 'Pending'}
                            </span>
                            {milestone.status === 'completed' && !milestone.completed_date && (
                              <button
                                onClick={() => handleMilestoneSignOff(milestone.id)}
                                className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-sm rounded-lg font-medium hover:from-blue-700 hover:to-cyan-700 transition-all flex items-center gap-1"
                              >
                                <FileSignature className="w-4 h-4" />
                                Sign Off
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Flag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No milestones set for this project</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'team' && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Your Project Team</h2>
            <p className="text-gray-600 text-sm mb-6">Meet the professionals working on your project</p>
            
            {/* Main Contractor */}
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl mb-6">
              <img
                src={contractorInfo.image}
                alt={contractorInfo.owner}
                className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-gray-900">{contractorInfo.owner}</h3>
                  <span className="px-2 py-0.5 bg-blue-600 text-white text-xs font-medium rounded-full">Lead Contractor</span>
                </div>
                <p className="text-sm text-gray-600">{contractorInfo.name}</p>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-1">
                    <StarIcon className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm font-medium text-gray-700">{contractorInfo.rating}</span>
                    <span className="text-xs text-gray-500">({contractorInfo.reviewCount} reviews)</span>
                  </div>
                  <span className="text-xs text-gray-500">{contractorInfo.yearsInBusiness} years in business</span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <a href={`tel:${contractorInfo.phone}`} className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                  <PhoneIcon className="w-4 h-4 text-blue-600" />
                  Call
                </a>
                <a href={`mailto:${contractorInfo.email}`} className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                  <MailIcon className="w-4 h-4 text-blue-600" />
                  Email
                </a>
              </div>
            </div>

            {/* Team Members Grid */}
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Team Members</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {assignedTeam.map((member) => (
                <div key={member.id} className="text-center p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-12 h-12 rounded-full object-cover mx-auto mb-2 border-2 border-white shadow-md"
                  />
                  <p className="text-sm font-medium text-gray-900 truncate">{member.name}</p>
                  <p className="text-xs text-gray-500 truncate">{member.role}</p>
                </div>
              ))}
            </div>

            {/* Subcontractors */}
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Specialty Contractors</h4>
            <div className="space-y-3">
              {assignedSubs.map((sub) => (
                <div key={sub.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <img
                    src={sub.image}
                    alt={sub.contact_name}
                    className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{sub.contact_name}</p>
                    <p className="text-xs text-gray-500">{sub.company_name}</p>
                  </div>
                  <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded-full">
                    {sub.trade}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12 py-6">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-gray-500">
          <p>Powered by ProJobShield - Protecting contractors and clients worldwide</p>
        </div>
      </footer>

      {/* Signature Modal */}
      {selectedMilestone && (
        <ClientSignatureCapture
          isOpen={signatureModalOpen}
          onClose={() => {
            setSignatureModalOpen(false);
            setSelectedMilestone(null);
          }}
          onSubmit={handleSignatureSubmit}
          milestoneTitle={selectedMilestone.title}
          milestoneDescription={selectedMilestone.description}
          clientName={clientAccess?.client_name || 'Client'}
        />
      )}
    </div>
  );
};

export default ClientPortal;
