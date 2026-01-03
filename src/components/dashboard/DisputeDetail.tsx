import React, { useState, useEffect } from 'react';
import { 
  ArrowLeftIcon, 
  ScaleIcon, 
  ClockIcon, 
  DollarIcon,
  DocumentIcon,
  DownloadIcon,
  PlusIcon,
  PhotoIcon,
  VideoIcon,
  LocationIcon,
  CheckCircleIcon,
  FlagIcon,
  ChatIcon,
  ExclamationIcon,
  FolderIcon
} from '@/components/icons/Icons';
import { Job, Dispute, DisputeNote, DisputeEvidence, ProofEntry } from '@/types';
import { supabase } from '@/lib/supabase';

interface DisputeDetailProps {
  dispute: Dispute;
  job: Job;
  userId: string;
  onBack: () => void;
  onDisputeUpdated: (dispute: Dispute) => void;
}

const DisputeDetail: React.FC<DisputeDetailProps> = ({
  dispute,
  job,
  userId,
  onBack,
  onDisputeUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'evidence' | 'timeline' | 'reports'>('overview');
  const [notes, setNotes] = useState<DisputeNote[]>([]);
  const [evidence, setEvidence] = useState<DisputeEvidence[]>([]);
  const [proofEntries, setProofEntries] = useState<ProofEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState<DisputeNote['note_type']>('note');
  const [addingNote, setAddingNote] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchDisputeData();
  }, [dispute.id]);

  const fetchDisputeData = async () => {
    setLoading(true);
    try {
      // Fetch dispute notes
      const { data: notesData } = await supabase
        .from('dispute_notes')
        .select('*')
        .eq('dispute_id', dispute.id)
        .order('created_at', { ascending: false });

      // Fetch dispute evidence
      const { data: evidenceData } = await supabase
        .from('dispute_evidence')
        .select('*')
        .eq('dispute_id', dispute.id)
        .order('timestamp', { ascending: false });

      // Fetch proof entries for the job
      const { data: proofData } = await supabase
        .from('proof_entries')
        .select('*')
        .eq('job_id', job.id)
        .order('timestamp', { ascending: false });

      setNotes(notesData || []);
      setEvidence(evidenceData || []);
      setProofEntries(proofData || []);
    } catch (err) {
      console.error('Error fetching dispute data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    setAddingNote(true);

    try {
      const { data, error } = await supabase
        .from('dispute_notes')
        .insert({
          dispute_id: dispute.id,
          user_id: userId,
          note_type: noteType,
          content: newNote,
          is_internal: false,
        })
        .select()
        .single();

      if (error) throw error;

      setNotes([data, ...notes]);
      setNewNote('');
    } catch (err) {
      console.error('Error adding note:', err);
    } finally {
      setAddingNote(false);
    }
  };

  const handleAddEvidenceFromProof = async (proofEntry: ProofEntry) => {
    try {
      const { data, error } = await supabase
        .from('dispute_evidence')
        .insert({
          dispute_id: dispute.id,
          proof_entry_id: proofEntry.id,
          evidence_type: proofEntry.entry_type as any,
          title: proofEntry.title,
          description: proofEntry.description,
          file_url: proofEntry.file_url,
          is_gps_verified: !!(proofEntry.gps_latitude && proofEntry.gps_longitude),
          timestamp: proofEntry.timestamp,
        })
        .select()
        .single();

      if (error) throw error;

      setEvidence([data, ...evidence]);

      // Add timeline note
      await supabase
        .from('dispute_notes')
        .insert({
          dispute_id: dispute.id,
          user_id: userId,
          note_type: 'evidence_added',
          content: `Evidence added: ${proofEntry.title}`,
          is_internal: false,
        });

      fetchDisputeData();
    } catch (err) {
      console.error('Error adding evidence:', err);
    }
  };

  const handleUpdateStatus = async (newStatus: Dispute['status']) => {
    try {
      const { data, error } = await supabase
        .from('disputes')
        .update({ 
          status: newStatus, 
          updated_at: new Date().toISOString(),
          ...(newStatus === 'resolved' || newStatus === 'closed' ? { resolved_at: new Date().toISOString() } : {})
        })
        .eq('id', dispute.id)
        .select()
        .single();

      if (error) throw error;

      // Add status change note
      await supabase
        .from('dispute_notes')
        .insert({
          dispute_id: dispute.id,
          user_id: userId,
          note_type: 'status_change',
          content: `Status changed to: ${newStatus.replace('_', ' ')}`,
          is_internal: false,
        });

      onDisputeUpdated(data);
      fetchDisputeData();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleGenerateReport = async (reportType: 'summary' | 'full' | 'legal') => {
    setGeneratingReport(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-pdf-report', {
        body: {
          job,
          dispute,
          proofEntries: evidence.length > 0 ? proofEntries.filter(p => 
            evidence.some(e => e.proof_entry_id === p.id)
          ) : proofEntries,
          disputeNotes: notes,
          reportType,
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
    } finally {
      setGeneratingReport(false);
    }
  };

  const statusColors: Record<string, string> = {
    open: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    under_review: 'bg-blue-100 text-blue-700 border-blue-200',
    resolved: 'bg-green-100 text-green-700 border-green-200',
    escalated: 'bg-red-100 text-red-700 border-red-200',
    closed: 'bg-gray-100 text-gray-700 border-gray-200',
  };

  const noteTypeIcons: Record<string, React.ReactNode> = {
    note: <ChatIcon className="w-4 h-4" />,
    evidence_added: <FolderIcon className="w-4 h-4" />,
    status_change: <FlagIcon className="w-4 h-4" />,
    communication: <ChatIcon className="w-4 h-4" />,
    legal: <ScaleIcon className="w-4 h-4" />,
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
          Back to Job
        </button>

        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-100 rounded-xl">
                <ScaleIcon className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">{dispute.title}</h1>
                <p className="text-gray-600">{job.title} - {job.client_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-3">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${statusColors[dispute.status]}`}>
                {dispute.status.replace('_', ' ').charAt(0).toUpperCase() + dispute.status.replace('_', ' ').slice(1)}
              </span>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-600 capitalize">
                {dispute.dispute_type}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="relative group">
              <button
                disabled={generatingReport}
                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <DownloadIcon className="w-5 h-5" />
                {generatingReport ? 'Generating...' : 'Generate Report'}
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                <button
                  onClick={() => handleGenerateReport('summary')}
                  className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 rounded-t-xl"
                >
                  Summary Report
                </button>
                <button
                  onClick={() => handleGenerateReport('full')}
                  className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50"
                >
                  Full Report
                </button>
                <button
                  onClick={() => handleGenerateReport('legal')}
                  className="w-full px-4 py-3 text-left text-sm hover:bg-gray-50 rounded-b-xl font-medium text-red-600"
                >
                  Legal Documentation
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FolderIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{evidence.length}</div>
              <div className="text-sm text-gray-500">Evidence Items</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <LocationIcon className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{gpsVerifiedCount}</div>
              <div className="text-sm text-gray-500">GPS Verified</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <ChatIcon className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{notes.length}</div>
              <div className="text-sm text-gray-500">Timeline Events</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <DollarIcon className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {dispute.amount_disputed ? `$${dispute.amount_disputed.toLocaleString()}` : 'N/A'}
              </div>
              <div className="text-sm text-gray-500">Amount Disputed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'evidence', label: `Evidence (${evidence.length})` },
          { id: 'timeline', label: `Timeline (${notes.length})` },
          { id: 'reports', label: 'Reports' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-3 font-medium transition-colors border-b-2 -mb-px whitespace-nowrap ${
              activeTab === tab.id
                ? 'text-red-600 border-red-600'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Dispute Description */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Dispute Description</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{dispute.description}</p>
            </div>

            {/* Claims & Response */}
            <div className="grid md:grid-cols-2 gap-6">
              {dispute.client_claim && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <ExclamationIcon className="w-5 h-5 text-red-500" />
                    Client's Claim
                  </h3>
                  <p className="text-gray-600">{dispute.client_claim}</p>
                </div>
              )}
              {dispute.contractor_response && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <CheckCircleIcon className="w-5 h-5 text-green-500" />
                    Your Response
                  </h3>
                  <p className="text-gray-600">{dispute.contractor_response}</p>
                </div>
              )}
            </div>

            {/* Recent Evidence */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Recent Evidence</h3>
                <button
                  onClick={() => setActiveTab('evidence')}
                  className="text-blue-600 font-medium hover:underline"
                >
                  View All
                </button>
              </div>
              {evidence.length > 0 ? (
                <div className="space-y-3">
                  {evidence.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        {item.evidence_type === 'photo' ? (
                          <PhotoIcon className="w-6 h-6 text-blue-600" />
                        ) : item.evidence_type === 'video' ? (
                          <VideoIcon className="w-6 h-6 text-blue-600" />
                        ) : (
                          <DocumentIcon className="w-6 h-6 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{item.title}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-2">
                          {new Date(item.timestamp).toLocaleString()}
                          {item.is_gps_verified && (
                            <span className="text-green-600 flex items-center gap-1">
                              <LocationIcon className="w-3 h-3" /> GPS
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No evidence added yet.</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Management */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Update Status</h3>
              <div className="space-y-2">
                {(['open', 'under_review', 'escalated', 'resolved', 'closed'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => handleUpdateStatus(status)}
                    disabled={dispute.status === status}
                    className={`w-full px-4 py-2 text-left rounded-lg transition-colors ${
                      dispute.status === status
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className={`inline-block w-3 h-3 rounded-full mr-2 ${
                      status === 'open' ? 'bg-yellow-500' :
                      status === 'under_review' ? 'bg-blue-500' :
                      status === 'escalated' ? 'bg-red-500' :
                      status === 'resolved' ? 'bg-green-500' :
                      'bg-gray-500'
                    }`} />
                    {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Dispute Info */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Dispute Details</h3>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Opened</div>
                  <div className="font-medium text-gray-900">
                    {new Date(dispute.opened_at).toLocaleDateString()}
                  </div>
                </div>
                {dispute.resolved_at && (
                  <div>
                    <div className="text-sm text-gray-500">Resolved</div>
                    <div className="font-medium text-gray-900">
                      {new Date(dispute.resolved_at).toLocaleDateString()}
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-sm text-gray-500">Days Open</div>
                  <div className="font-medium text-gray-900">
                    {Math.ceil((new Date().getTime() - new Date(dispute.opened_at).getTime()) / (1000 * 60 * 60 * 24))} days
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl p-6 text-white">
              <h3 className="font-bold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => setActiveTab('evidence')}
                  className="w-full px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors text-left"
                >
                  Add Evidence
                </button>
                <button
                  onClick={() => handleGenerateReport('legal')}
                  className="w-full px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors text-left"
                >
                  Generate Legal Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'evidence' && (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Evidence List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Compiled Evidence ({evidence.length})</h3>
              {evidence.length > 0 ? (
                <div className="space-y-4">
                  {evidence.map((item, index) => (
                    <div key={item.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                      <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        {item.evidence_type === 'photo' ? (
                          <PhotoIcon className="w-8 h-8 text-blue-600" />
                        ) : item.evidence_type === 'video' ? (
                          <VideoIcon className="w-8 h-8 text-blue-600" />
                        ) : (
                          <DocumentIcon className="w-8 h-8 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                            <h4 className="font-semibold text-gray-900">{item.title}</h4>
                          </div>
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full capitalize">
                            {item.evidence_type}
                          </span>
                        </div>
                        {item.description && (
                          <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <ClockIcon className="w-4 h-4" />
                            {new Date(item.timestamp).toLocaleString()}
                          </span>
                          {item.is_gps_verified && (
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
                <p className="text-gray-500 text-center py-8">No evidence compiled yet. Add evidence from your proof entries.</p>
              )}
            </div>
          </div>

          {/* Add Evidence from Proof */}
          <div>
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Add from Proof Entries</h3>
              <p className="text-sm text-gray-500 mb-4">
                Select proof entries to add as evidence for this dispute.
              </p>
              {proofEntries.length > 0 ? (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {proofEntries.map((entry) => {
                    const isAdded = evidence.some(e => e.proof_entry_id === entry.id);
                    return (
                      <div
                        key={entry.id}
                        className={`p-3 rounded-lg border ${
                          isAdded ? 'border-green-200 bg-green-50' : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-gray-900 text-sm truncate">{entry.title}</div>
                            <div className="text-xs text-gray-500">
                              {new Date(entry.timestamp).toLocaleDateString()}
                              {entry.gps_latitude && ' • GPS'}
                            </div>
                          </div>
                          {isAdded ? (
                            <span className="text-green-600 text-xs font-medium">Added</span>
                          ) : (
                            <button
                              onClick={() => handleAddEvidenceFromProof(entry)}
                              className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-4">No proof entries available for this job.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Timeline */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Dispute Timeline</h3>
              {notes.length > 0 ? (
                <div className="space-y-0">
                  {notes.map((note, index) => (
                    <div key={note.id} className="relative pl-8 pb-6">
                      {index !== notes.length - 1 && (
                        <div className="absolute left-3 top-6 bottom-0 w-0.5 bg-gray-200" />
                      )}
                      <div className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center ${
                        note.note_type === 'status_change' ? 'bg-blue-100 text-blue-600' :
                        note.note_type === 'evidence_added' ? 'bg-green-100 text-green-600' :
                        note.note_type === 'legal' ? 'bg-red-100 text-red-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {noteTypeIcons[note.note_type]}
                      </div>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-gray-500 uppercase">
                            {note.note_type.replace('_', ' ')}
                          </span>
                          <span className="text-xs text-gray-400">
                            {new Date(note.created_at).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-gray-700">{note.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No timeline events yet.</p>
              )}
            </div>
          </div>

          {/* Add Note */}
          <div>
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Add Timeline Entry</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Entry Type</label>
                  <select
                    value={noteType}
                    onChange={(e) => setNoteType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="note">General Note</option>
                    <option value="communication">Communication</option>
                    <option value="legal">Legal Note</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[100px]"
                    placeholder="Enter your note..."
                  />
                </div>
                <button
                  onClick={handleAddNote}
                  disabled={!newNote.trim() || addingNote}
                  className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {addingNote ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <PlusIcon className="w-4 h-4" />
                      Add Entry
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
              <DocumentIcon className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Summary Report</h3>
            <p className="text-gray-600 text-sm mb-4">
              A brief overview of the dispute with key facts and current status.
            </p>
            <button
              onClick={() => handleGenerateReport('summary')}
              disabled={generatingReport}
              className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              Generate Summary
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
              <FolderIcon className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Full Report</h3>
            <p className="text-gray-600 text-sm mb-4">
              Complete documentation including all evidence, timeline, and GPS data.
            </p>
            <button
              onClick={() => handleGenerateReport('full')}
              disabled={generatingReport}
              className="w-full px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              Generate Full Report
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow border-2 border-red-200">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-4">
              <ScaleIcon className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Legal Documentation</h3>
            <p className="text-gray-600 text-sm mb-4">
              Court-ready documentation with verification hashes and legal notices.
            </p>
            <button
              onClick={() => handleGenerateReport('legal')}
              disabled={generatingReport}
              className="w-full px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              Generate Legal Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DisputeDetail;
