import React, { useState, useEffect } from 'react';
import { Job, ClientApproval, ProofEntry } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  CheckCircleIcon,
  ClockIcon,
  XIcon,
  AlertIcon,
} from '@/components/icons/Icons';
import { 
  Send, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  RefreshCw,
  Eye,
  FileText,
  MessageSquare,
  Mail,
  Link2,
  Copy,
  ExternalLink,
  Shield,
  User,
  Calendar,
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface ClientApprovalFlowProps {
  job: Job;
  userId: string;
  onApprovalUpdated?: () => void;
}

interface ApprovalRequest {
  id: string;
  job_id: string;
  approval_type: 'milestone' | 'phase' | 'final' | 'change_order' | 'material';
  title: string;
  description?: string;
  status: 'pending' | 'approved' | 'rejected' | 'revision_requested';
  client_email?: string;
  client_name?: string;
  requested_at: string;
  responded_at?: string;
  client_comments?: string;
  approval_token?: string;
  expires_at?: string;
  proof_entries?: string[];
  amount?: number;
}

const ClientApprovalFlow: React.FC<ClientApprovalFlowProps> = ({ job, userId, onApprovalUpdated }) => {
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewRequest, setShowNewRequest] = useState(false);
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRequest | null>(null);
  const [proofEntries, setProofEntries] = useState<ProofEntry[]>([]);
  
  // New request form state
  const [newRequest, setNewRequest] = useState({
    type: 'milestone' as ApprovalRequest['approval_type'],
    title: '',
    description: '',
    clientEmail: job.client_email || '',
    clientName: job.client_name || '',
    selectedProofs: [] as string[],
    amount: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    fetchApprovals();
    fetchProofEntries();
  }, [job.id]);

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('client_approvals')
        .select('*')
        .eq('job_id', job.id)
        .order('requested_at', { ascending: false });

      if (error) throw error;
      setApprovals(data || []);
    } catch (err) {
      console.error('Error fetching approvals:', err);
      // Use sample data for demo
      setApprovals([
        {
          id: '1',
          job_id: job.id,
          approval_type: 'milestone',
          title: 'Foundation Complete',
          description: 'Foundation work has been completed as per specifications.',
          status: 'approved',
          client_name: job.client_name,
          client_email: job.client_email,
          requested_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          responded_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          client_comments: 'Looks great! Approved.',
          amount: 25000
        },
        {
          id: '2',
          job_id: job.id,
          approval_type: 'phase',
          title: 'Framing Phase Approval',
          description: 'Structural framing is complete and ready for inspection.',
          status: 'pending',
          client_name: job.client_name,
          client_email: job.client_email,
          requested_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          approval_token: 'abc123',
          expires_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          amount: 45000
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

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
    }
  };

  const handleSubmitRequest = async () => {
    if (!newRequest.title || !newRequest.clientEmail) return;
    
    setSubmitting(true);
    try {
      const approvalToken = Math.random().toString(36).substring(2, 15);
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      const { data, error } = await supabase
        .from('client_approvals')
        .insert({
          job_id: job.id,
          user_id: userId,
          approval_type: newRequest.type,
          title: newRequest.title,
          description: newRequest.description,
          client_email: newRequest.clientEmail,
          client_name: newRequest.clientName,
          status: 'pending',
          requested_at: new Date().toISOString(),
          approval_token: approvalToken,
          expires_at: expiresAt,
          proof_entries: newRequest.selectedProofs,
          amount: newRequest.amount ? parseFloat(newRequest.amount) : null
        })
        .select()
        .single();

      if (error) throw error;

      // Send email notification
      await supabase.functions.invoke('send-email', {
        body: {
          to: newRequest.clientEmail,
          subject: `Approval Request: ${newRequest.title}`,
          template: 'approval_request',
          data: {
            clientName: newRequest.clientName,
            jobTitle: job.title,
            approvalTitle: newRequest.title,
            approvalLink: `${window.location.origin}/approve/${approvalToken}`,
            expiresAt: new Date(expiresAt).toLocaleDateString()
          }
        }
      });

      setApprovals([data, ...approvals]);
      setShowNewRequest(false);
      setNewRequest({
        type: 'milestone',
        title: '',
        description: '',
        clientEmail: job.client_email || '',
        clientName: job.client_name || '',
        selectedProofs: [],
        amount: ''
      });
      onApprovalUpdated?.();
    } catch (err) {
      console.error('Error creating approval request:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const copyApprovalLink = (token: string) => {
    const link = `${window.location.origin}/approve/${token}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const getStatusConfig = (status: ApprovalRequest['status']) => {
    const configs = {
      pending: { 
        icon: <Clock className="w-5 h-5" />, 
        color: 'text-yellow-600', 
        bg: 'bg-yellow-100', 
        border: 'border-yellow-200',
        label: 'Pending Review'
      },
      approved: { 
        icon: <CheckCircle2 className="w-5 h-5" />, 
        color: 'text-green-600', 
        bg: 'bg-green-100', 
        border: 'border-green-200',
        label: 'Approved'
      },
      rejected: { 
        icon: <XCircle className="w-5 h-5" />, 
        color: 'text-red-600', 
        bg: 'bg-red-100', 
        border: 'border-red-200',
        label: 'Rejected'
      },
      revision_requested: { 
        icon: <RefreshCw className="w-5 h-5" />, 
        color: 'text-orange-600', 
        bg: 'bg-orange-100', 
        border: 'border-orange-200',
        label: 'Revision Requested'
      }
    };
    return configs[status];
  };

  const getTypeLabel = (type: ApprovalRequest['approval_type']) => {
    const labels = {
      milestone: 'Milestone',
      phase: 'Phase Completion',
      final: 'Final Approval',
      change_order: 'Change Order',
      material: 'Material Selection'
    };
    return labels[type];
  };

  // Stats
  const stats = {
    total: approvals.length,
    pending: approvals.filter(a => a.status === 'pending').length,
    approved: approvals.filter(a => a.status === 'approved').length,
    rejected: approvals.filter(a => a.status === 'rejected' || a.status === 'revision_requested').length,
    approvalRate: approvals.length > 0 
      ? Math.round((approvals.filter(a => a.status === 'approved').length / approvals.filter(a => a.status !== 'pending').length) * 100) || 0
      : 0
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Client Approvals</h3>
            <p className="text-sm text-gray-500">Request and track client approvals for milestones and deliverables</p>
          </div>
          <button
            onClick={() => setShowNewRequest(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
          >
            <Send className="w-4 h-4" />
            Request Approval
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <div className="text-sm text-gray-500">Total Requests</div>
          </div>
          <div className="bg-yellow-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
          <div className="bg-green-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
            <div className="text-sm text-gray-500">Approved</div>
          </div>
          <div className="bg-blue-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-blue-600">{stats.approvalRate}%</div>
            <div className="text-sm text-gray-500">Approval Rate</div>
          </div>
        </div>
      </div>

      {/* Approval Workflow Visual */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-6 text-white">
        <h4 className="font-bold mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          Approval Workflow
        </h4>
        <div className="flex items-center justify-between">
          {[
            { step: 1, label: 'Request Sent', icon: <Send className="w-5 h-5" /> },
            { step: 2, label: 'Client Review', icon: <Eye className="w-5 h-5" /> },
            { step: 3, label: 'Decision Made', icon: <CheckCircle2 className="w-5 h-5" /> },
            { step: 4, label: 'Documented', icon: <Shield className="w-5 h-5" /> },
          ].map((item, index) => (
            <React.Fragment key={item.step}>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-2">
                  {item.icon}
                </div>
                <span className="text-sm font-medium text-center">{item.label}</span>
              </div>
              {index < 3 && (
                <ArrowRight className="w-6 h-6 text-white/50" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Approval List */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h4 className="font-semibold text-gray-900">Approval Requests</h4>
        </div>
        
        {approvals.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {approvals.map((approval) => {
              const statusConfig = getStatusConfig(approval.status);
              return (
                <div
                  key={approval.id}
                  className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => setSelectedApproval(approval)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl ${statusConfig.bg}`}>
                        <div className={statusConfig.color}>{statusConfig.icon}</div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h5 className="font-semibold text-gray-900">{approval.title}</h5>
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                            {getTypeLabel(approval.approval_type)}
                          </span>
                        </div>
                        {approval.description && (
                          <p className="text-sm text-gray-600 mb-2">{approval.description}</p>
                        )}
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            {approval.client_name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(approval.requested_at).toLocaleDateString()}
                          </span>
                          {approval.amount && (
                            <span className="font-medium text-gray-900">
                              ${approval.amount.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig.bg} ${statusConfig.color} ${statusConfig.border} border`}>
                        {statusConfig.label}
                      </span>
                      {approval.status === 'pending' && approval.approval_token && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            copyApprovalLink(approval.approval_token!);
                          }}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Copy approval link"
                        >
                          {copiedLink ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Client Response */}
                  {approval.client_comments && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg border-l-4 border-blue-500">
                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                        <MessageSquare className="w-4 h-4" />
                        Client Response
                      </div>
                      <p className="text-sm text-gray-700">{approval.client_comments}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No Approval Requests</h4>
            <p className="text-gray-500 mb-4">Create your first approval request to get client sign-off on milestones.</p>
            <button
              onClick={() => setShowNewRequest(true)}
              className="px-6 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
            >
              Request Approval
            </button>
          </div>
        )}
      </div>

      {/* New Request Modal */}
      {showNewRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowNewRequest(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Request Client Approval</h3>
                <button onClick={() => setShowNewRequest(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <XIcon className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Approval Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Approval Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['milestone', 'phase', 'final', 'change_order'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => setNewRequest({ ...newRequest, type })}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        newRequest.type === type
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {getTypeLabel(type)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                <input
                  type="text"
                  value={newRequest.title}
                  onChange={(e) => setNewRequest({ ...newRequest, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Foundation Work Complete"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={newRequest.description}
                  onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[100px]"
                  placeholder="Describe what you're requesting approval for..."
                />
              </div>

              {/* Client Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Client Name</label>
                  <input
                    type="text"
                    value={newRequest.clientName}
                    onChange={(e) => setNewRequest({ ...newRequest, clientName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Client Email *</label>
                  <input
                    type="email"
                    value={newRequest.clientEmail}
                    onChange={(e) => setNewRequest({ ...newRequest, clientEmail: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount (Optional)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    value={newRequest.amount}
                    onChange={(e) => setNewRequest({ ...newRequest, amount: e.target.value })}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Attach Proof Entries */}
              {proofEntries.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Attach Proof Entries</label>
                  <div className="max-h-40 overflow-y-auto space-y-2 border border-gray-200 rounded-lg p-2">
                    {proofEntries.slice(0, 10).map(proof => (
                      <label
                        key={proof.id}
                        className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={newRequest.selectedProofs.includes(proof.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewRequest({ ...newRequest, selectedProofs: [...newRequest.selectedProofs, proof.id] });
                            } else {
                              setNewRequest({ ...newRequest, selectedProofs: newRequest.selectedProofs.filter(id => id !== proof.id) });
                            }
                          }}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                        <span className="text-sm text-gray-700">{proof.title}</span>
                        <span className="text-xs text-gray-400">{new Date(proof.timestamp).toLocaleDateString()}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button
                onClick={() => setShowNewRequest(false)}
                className="flex-1 py-2 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitRequest}
                disabled={!newRequest.title || !newRequest.clientEmail || submitting}
                className="flex-1 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Request
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientApprovalFlow;
