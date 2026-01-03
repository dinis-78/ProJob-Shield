import React, { useState } from 'react';
import { Job, RFI, RFIStatus, RFIPriority, RFI_CATEGORIES } from '@/types';
import { 
  MessageSquare, 
  Plus, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  AlertCircle,
  User,
  Calendar,
  DollarSign,
  Paperclip,
  Send,
  X,
  ChevronRight
} from 'lucide-react';

interface RFISectionProps {
  userId: string;
  jobs: Job[];
}

const sampleRFIs: RFI[] = [
  {
    id: '1',
    job_id: 'job-1',
    user_id: 'user-1',
    rfi_number: 'RFI-001',
    title: 'Clarification on Foundation Detail at Grid B-3',
    question: 'The structural drawings show a 24" deep footing at Grid B-3, but the geotechnical report recommends 30" minimum depth. Please clarify which dimension should be used.',
    response: 'Use 30" depth as per geotechnical report. Structural drawings will be updated in next revision.',
    status: 'answered',
    priority: 'high',
    category: 'Design Clarification',
    submitted_by: 'user-1',
    submitted_by_name: 'Mike Johnson',
    assigned_to: 'consultant-1',
    assigned_to_name: 'Sarah Chen, SE',
    due_date: '2024-12-10',
    responded_at: '2024-12-08T14:30:00Z',
    responded_by: 'Sarah Chen',
    cost_impact: 2500,
    schedule_impact_days: 0,
    created_at: '2024-12-05T09:00:00Z',
    updated_at: '2024-12-08T14:30:00Z',
  },
  {
    id: '2',
    job_id: 'job-1',
    user_id: 'user-1',
    rfi_number: 'RFI-002',
    title: 'Window Type Substitution Request',
    question: 'The specified Marvin Ultimate windows have a 16-week lead time. Can we substitute with Pella Architect Series which has similar specs and 8-week lead time?',
    status: 'under_review',
    priority: 'medium',
    category: 'Material Substitution',
    submitted_by: 'user-1',
    submitted_by_name: 'Mike Johnson',
    assigned_to: 'architect-1',
    assigned_to_name: 'David Park, AIA',
    due_date: '2024-12-15',
    created_at: '2024-12-10T11:00:00Z',
    updated_at: '2024-12-10T11:00:00Z',
  },
  {
    id: '3',
    job_id: 'job-1',
    user_id: 'user-1',
    rfi_number: 'RFI-003',
    title: 'Fire Rating for Corridor Walls',
    question: 'Plans show 1-hour fire rating for corridor walls but code requires 2-hour for this occupancy type. Please confirm required rating.',
    status: 'submitted',
    priority: 'urgent',
    category: 'Code Compliance',
    submitted_by: 'user-1',
    submitted_by_name: 'Mike Johnson',
    due_date: '2024-12-12',
    created_at: '2024-12-11T08:00:00Z',
    updated_at: '2024-12-11T08:00:00Z',
  },
  {
    id: '4',
    job_id: 'job-2',
    user_id: 'user-1',
    rfi_number: 'RFI-004',
    title: 'HVAC Duct Routing Conflict',
    question: 'The main supply duct conflicts with structural beam at Grid C-4. Please advise on routing solution.',
    status: 'draft',
    priority: 'medium',
    category: 'Coordination',
    submitted_by: 'user-1',
    submitted_by_name: 'Mike Johnson',
    created_at: '2024-12-12T10:00:00Z',
    updated_at: '2024-12-12T10:00:00Z',
  },
  {
    id: '5',
    job_id: 'job-1',
    user_id: 'user-1',
    rfi_number: 'RFI-005',
    title: 'Existing Condition - Unexpected Rock',
    question: 'Excavation revealed rock at 4\' depth, not shown in geotech report. Request direction on removal method and cost allocation.',
    response: 'Rock removal to be handled as change order. Use mechanical breaking, no blasting. Submit CO for additional costs.',
    status: 'closed',
    priority: 'high',
    category: 'Field Condition',
    submitted_by: 'user-1',
    submitted_by_name: 'Mike Johnson',
    assigned_to: 'owner-1',
    assigned_to_name: 'Client Representative',
    due_date: '2024-11-20',
    responded_at: '2024-11-18T16:00:00Z',
    responded_by: 'Client Representative',
    cost_impact: 15000,
    schedule_impact_days: 3,
    created_at: '2024-11-15T09:00:00Z',
    updated_at: '2024-11-20T10:00:00Z',
  },
];

const RFISection: React.FC<RFISectionProps> = ({ userId, jobs }) => {
  const [rfis, setRfis] = useState<RFI[]>(sampleRFIs);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<RFIStatus | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<RFIPriority | 'all'>('all');
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [showNewRFIModal, setShowNewRFIModal] = useState(false);
  const [selectedRFI, setSelectedRFI] = useState<RFI | null>(null);

  const filteredRFIs = rfis.filter(rfi => {
    const matchesSearch = rfi.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rfi.rfi_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rfi.question.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || rfi.status === selectedStatus;
    const matchesPriority = selectedPriority === 'all' || rfi.priority === selectedPriority;
    const matchesJob = selectedJob === 'all' || rfi.job_id === selectedJob;
    return matchesSearch && matchesStatus && matchesPriority && matchesJob;
  });

  const statusColors: Record<RFIStatus, string> = {
    draft: 'bg-gray-100 text-gray-700',
    submitted: 'bg-blue-100 text-blue-700',
    under_review: 'bg-yellow-100 text-yellow-700',
    answered: 'bg-green-100 text-green-700',
    closed: 'bg-slate-100 text-slate-700',
    void: 'bg-red-100 text-red-700',
  };

  const priorityColors: Record<RFIPriority, string> = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-orange-100 text-orange-700',
    urgent: 'bg-red-100 text-red-700',
  };

  const stats = {
    total: rfis.length,
    open: rfis.filter(r => ['submitted', 'under_review'].includes(r.status)).length,
    answered: rfis.filter(r => r.status === 'answered').length,
    overdue: rfis.filter(r => r.due_date && new Date(r.due_date) < new Date() && !['answered', 'closed'].includes(r.status)).length,
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">RFI Management</h1>
          <p className="text-gray-600">Track and manage Requests for Information</p>
        </div>
        <button
          onClick={() => setShowNewRFIModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New RFI
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-500">Total RFIs</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.open}</p>
              <p className="text-sm text-gray-500">Open</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.answered}</p>
              <p className="text-sm text-gray-500">Answered</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.overdue}</p>
              <p className="text-sm text-gray-500">Overdue</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search RFIs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as RFIStatus | 'all')}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="answered">Answered</option>
            <option value="closed">Closed</option>
          </select>
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value as RFIPriority | 'all')}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Projects</option>
            {jobs.map(job => (
              <option key={job.id} value={job.id}>{job.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* RFI List */}
      <div className="space-y-4">
        {filteredRFIs.map((rfi) => (
          <div
            key={rfi.id}
            onClick={() => setSelectedRFI(rfi)}
            className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 hover:shadow-lg transition-shadow cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded">{rfi.rfi_number}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[rfi.status]}`}>
                    {rfi.status.replace('_', ' ')}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[rfi.priority]}`}>
                    {rfi.priority}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{rfi.title}</h3>
                <p className="text-gray-600 text-sm line-clamp-2">{rfi.question}</p>
                
                <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {rfi.submitted_by_name}
                  </span>
                  {rfi.assigned_to_name && (
                    <span className="flex items-center gap-1">
                      <ChevronRight className="w-4 h-4" />
                      {rfi.assigned_to_name}
                    </span>
                  )}
                  {rfi.due_date && (
                    <span className={`flex items-center gap-1 ${new Date(rfi.due_date) < new Date() && !['answered', 'closed'].includes(rfi.status) ? 'text-red-600' : ''}`}>
                      <Calendar className="w-4 h-4" />
                      Due: {new Date(rfi.due_date).toLocaleDateString()}
                    </span>
                  )}
                  {(rfi.cost_impact !== undefined && rfi.cost_impact > 0) && (
                    <span className="flex items-center gap-1 text-orange-600">
                      <DollarSign className="w-4 h-4" />
                      ${rfi.cost_impact.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
            </div>
          </div>
        ))}
      </div>

      {filteredRFIs.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
          <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No RFIs found</h3>
          <p className="text-gray-500">Create a new RFI or adjust your filters</p>
        </div>
      )}

      {/* RFI Detail Modal */}
      {selectedRFI && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedRFI(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-sm font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded">{selectedRFI.rfi_number}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[selectedRFI.status]}`}>
                    {selectedRFI.status.replace('_', ' ')}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-gray-900">{selectedRFI.title}</h2>
              </div>
              <button onClick={() => setSelectedRFI(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Meta Info */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Priority</p>
                  <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium ${priorityColors[selectedRFI.priority]}`}>
                    {selectedRFI.priority}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Category</p>
                  <p className="font-medium text-gray-900">{selectedRFI.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Due Date</p>
                  <p className="font-medium text-gray-900">{selectedRFI.due_date ? new Date(selectedRFI.due_date).toLocaleDateString() : 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Submitted</p>
                  <p className="font-medium text-gray-900">{new Date(selectedRFI.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Question */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Question</h3>
                <p className="text-gray-900">{selectedRFI.question}</p>
                <div className="flex items-center gap-2 mt-3 text-sm text-gray-500">
                  <User className="w-4 h-4" />
                  <span>Submitted by {selectedRFI.submitted_by_name}</span>
                </div>
              </div>

              {/* Response */}
              {selectedRFI.response && (
                <div className="bg-green-50 rounded-xl p-4">
                  <h3 className="text-sm font-medium text-green-800 mb-2">Response</h3>
                  <p className="text-green-900">{selectedRFI.response}</p>
                  <div className="flex items-center gap-2 mt-3 text-sm text-green-700">
                    <CheckCircle className="w-4 h-4" />
                    <span>Answered by {selectedRFI.responded_by} on {new Date(selectedRFI.responded_at!).toLocaleDateString()}</span>
                  </div>
                </div>
              )}

              {/* Impact */}
              {(selectedRFI.cost_impact || selectedRFI.schedule_impact_days) && (
                <div className="grid grid-cols-2 gap-4">
                  {selectedRFI.cost_impact !== undefined && (
                    <div className="bg-orange-50 rounded-xl p-4">
                      <h3 className="text-sm font-medium text-orange-800 mb-1">Cost Impact</h3>
                      <p className="text-2xl font-bold text-orange-900">${selectedRFI.cost_impact.toLocaleString()}</p>
                    </div>
                  )}
                  {selectedRFI.schedule_impact_days !== undefined && (
                    <div className="bg-purple-50 rounded-xl p-4">
                      <h3 className="text-sm font-medium text-purple-800 mb-1">Schedule Impact</h3>
                      <p className="text-2xl font-bold text-purple-900">{selectedRFI.schedule_impact_days} days</p>
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              {!selectedRFI.response && (
                <div className="border-t pt-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Add Response</h3>
                  <textarea
                    placeholder="Enter your response..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    rows={4}
                  />
                  <div className="flex justify-end gap-3 mt-3">
                    <button className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                      <Paperclip className="w-4 h-4" />
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      <Send className="w-4 h-4" />
                      Submit Response
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New RFI Modal */}
      {showNewRFIModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowNewRFIModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">New RFI</h2>
              <button onClick={() => setShowNewRFIModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                <select className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  {jobs.map(job => (
                    <option key={job.id} value={job.id}>{job.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input type="text" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Brief description of the question" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                    {RFI_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
                <textarea
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  rows={4}
                  placeholder="Describe your question in detail..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input type="date" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
              </div>

              <div className="flex gap-3 pt-4">
                <button onClick={() => setShowNewRFIModal(false)} className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors">
                  Save Draft
                </button>
                <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Submit RFI
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RFISection;
