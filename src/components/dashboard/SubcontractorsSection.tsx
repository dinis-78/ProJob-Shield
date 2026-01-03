import React, { useState, useEffect } from 'react';
import { Job } from '@/types';
import { subcontractorData } from '@/data/sampleData';
import { 
  Plus, 
  Users, 
  Phone,
  Mail,
  Building2,
  FileText,
  DollarSign,
  Calendar,
  Star,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronRight,
  Search,
  Filter,
  CheckCircle,
  Clock,
  AlertTriangle,
  ExternalLink,
  UserPlus,
  Briefcase
} from 'lucide-react';

interface Subcontractor {
  id: string;
  company_name: string;
  contact_name: string;
  trade: string;
  email: string;
  phone: string;
  address?: string;
  license_number?: string;
  insurance_expiry?: string;
  rating: number;
  status: 'active' | 'inactive' | 'pending';
  notes?: string;
  image?: string;
  created_at: string;
}

interface SubcontractorAssignment {
  id: string;
  subcontractor_id: string;
  job_id: string;
  scope_of_work: string;
  contract_amount: number;
  paid_amount: number;
  start_date: string;
  end_date?: string;
  status: 'pending' | 'active' | 'completed' | 'on_hold';
}

interface SubcontractorsSectionProps {
  userId: string;
  jobs: Job[];
}

const trades = [
  'Electrical', 'Plumbing', 'HVAC', 'Roofing', 'Drywall', 'Painting', 
  'Flooring', 'Framing', 'Concrete', 'Masonry', 'Landscaping', 'Demolition',
  'Insulation', 'Siding', 'Windows & Doors', 'Tile', 'Cabinetry', 'Steel', 'Other'
];

const SubcontractorsSection: React.FC<SubcontractorsSectionProps> = ({ userId, jobs }) => {
  const [subcontractors, setSubcontractors] = useState<Subcontractor[]>([]);
  const [assignments, setAssignments] = useState<SubcontractorAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrade, setSelectedTrade] = useState<string>('all');
  const [expandedSub, setExpandedSub] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [editingSub, setEditingSub] = useState<Subcontractor | null>(null);
  const [selectedSubForAssign, setSelectedSubForAssign] = useState<Subcontractor | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [formData, setFormData] = useState({
    company_name: '',
    contact_name: '',
    trade: '',
    email: '',
    phone: '',
    address: '',
    license_number: '',
    insurance_expiry: '',
    notes: ''
  });

  const [assignFormData, setAssignFormData] = useState({
    job_id: '',
    scope_of_work: '',
    contract_amount: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: ''
  });

  useEffect(() => {
    fetchData();
  }, [userId]);

  const fetchData = async () => {
    try {
      // Use sample data with images
      const sampleSubs: Subcontractor[] = subcontractorData.map((sub, index) => ({
        id: sub.id,
        company_name: sub.company_name,
        contact_name: sub.contact_name,
        trade: sub.trade,
        email: sub.email,
        phone: sub.phone,
        address: index % 2 === 0 ? '123 Main St, City, ST 12345' : undefined,
        license_number: index % 3 === 0 ? `LIC-${10000 + index}` : undefined,
        insurance_expiry: index % 2 === 0 ? '2026-06-30' : '2025-12-31',
        rating: sub.rating,
        status: sub.status as 'active' | 'inactive' | 'pending',
        notes: index === 0 ? 'Excellent work, always on time' : index === 2 ? 'Specializes in commercial systems' : undefined,
        image: sub.image,
        created_at: new Date().toISOString()
      }));

      const sampleAssignments: SubcontractorAssignment[] = [
        {
          id: '1',
          subcontractor_id: '1',
          job_id: jobs[0]?.id || '1',
          scope_of_work: 'Complete electrical rough-in and finish',
          contract_amount: 15000,
          paid_amount: 7500,
          start_date: '2025-12-10',
          end_date: '2025-12-25',
          status: 'active'
        },
        {
          id: '2',
          subcontractor_id: '2',
          job_id: jobs[0]?.id || '1',
          scope_of_work: 'Plumbing rough-in for bathrooms and kitchen',
          contract_amount: 12000,
          paid_amount: 4000,
          start_date: '2025-12-12',
          end_date: '2025-12-28',
          status: 'active'
        },
        {
          id: '3',
          subcontractor_id: '3',
          job_id: jobs[0]?.id || '1',
          scope_of_work: 'HVAC system installation',
          contract_amount: 18000,
          paid_amount: 0,
          start_date: '2025-12-20',
          status: 'pending'
        }
      ];

      setSubcontractors(sampleSubs);
      setAssignments(sampleAssignments);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSub: Subcontractor = {
      id: Date.now().toString(),
      ...formData,
      rating: 0,
      status: 'active',
      created_at: new Date().toISOString()
    };

    if (editingSub) {
      setSubcontractors(subcontractors.map(s => s.id === editingSub.id ? { ...newSub, id: editingSub.id, rating: editingSub.rating, image: editingSub.image } : s));
    } else {
      setSubcontractors([newSub, ...subcontractors]);
    }

    setShowForm(false);
    setEditingSub(null);
    resetForm();
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubForAssign) return;

    const newAssignment: SubcontractorAssignment = {
      id: Date.now().toString(),
      subcontractor_id: selectedSubForAssign.id,
      job_id: assignFormData.job_id,
      scope_of_work: assignFormData.scope_of_work,
      contract_amount: parseFloat(assignFormData.contract_amount),
      paid_amount: 0,
      start_date: assignFormData.start_date,
      end_date: assignFormData.end_date || undefined,
      status: 'pending'
    };

    setAssignments([...assignments, newAssignment]);
    setShowAssignForm(false);
    setSelectedSubForAssign(null);
    resetAssignForm();
  };

  const resetForm = () => {
    setFormData({
      company_name: '',
      contact_name: '',
      trade: '',
      email: '',
      phone: '',
      address: '',
      license_number: '',
      insurance_expiry: '',
      notes: ''
    });
  };

  const resetAssignForm = () => {
    setAssignFormData({
      job_id: '',
      scope_of_work: '',
      contract_amount: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: ''
    });
  };

  const handleEdit = (sub: Subcontractor) => {
    setEditingSub(sub);
    setFormData({
      company_name: sub.company_name,
      contact_name: sub.contact_name,
      trade: sub.trade,
      email: sub.email,
      phone: sub.phone,
      address: sub.address || '',
      license_number: sub.license_number || '',
      insurance_expiry: sub.insurance_expiry || '',
      notes: sub.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = (subId: string) => {
    if (confirm('Are you sure you want to delete this subcontractor?')) {
      setSubcontractors(subcontractors.filter(s => s.id !== subId));
      setAssignments(assignments.filter(a => a.subcontractor_id !== subId));
    }
  };

  const getSubAssignments = (subId: string) => {
    return assignments.filter(a => a.subcontractor_id === subId);
  };

  const getJobTitle = (jobId: string) => {
    return jobs.find(j => j.id === jobId)?.title || 'Unknown Project';
  };

  const getTotalOwed = (subId: string) => {
    const subAssignments = getSubAssignments(subId);
    return subAssignments.reduce((sum, a) => sum + (a.contract_amount - a.paid_amount), 0);
  };

  const filteredSubs = subcontractors.filter(sub => {
    const matchesSearch = sub.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.contact_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTrade = selectedTrade === 'all' || sub.trade === selectedTrade;
    return matchesSearch && matchesTrade;
  });

  const statusColors = {
    active: 'bg-green-100 text-green-700',
    inactive: 'bg-gray-100 text-gray-700',
    pending: 'bg-yellow-100 text-yellow-700'
  };

  const assignmentStatusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    active: 'bg-blue-100 text-blue-700',
    completed: 'bg-green-100 text-green-700',
    on_hold: 'bg-gray-100 text-gray-700'
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subcontractors</h1>
          <p className="text-gray-600">Manage your trusted subcontractor network</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditingSub(null); resetForm(); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-600 shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          <UserPlus className="w-5 h-5" />
          Add Subcontractor
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{subcontractors.length}</p>
              <p className="text-sm text-gray-500">Total Subs</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {subcontractors.filter(s => s.status === 'active').length}
              </p>
              <p className="text-sm text-gray-500">Active</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {assignments.filter(a => a.status === 'active').length}
              </p>
              <p className="text-sm text-gray-500">Active Jobs</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                ${assignments.reduce((sum, a) => sum + a.contract_amount, 0).toLocaleString()}
              </p>
              <p className="text-sm text-gray-500">Total Contracts</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search subcontractors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={selectedTrade}
            onChange={(e) => setSelectedTrade(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Trades</option>
            {trades.map(trade => (
              <option key={trade} value={trade}>{trade}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2.5 rounded-xl transition-colors ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2.5 rounded-xl transition-colors ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {editingSub ? 'Edit Subcontractor' : 'Add Subcontractor'}
              </h2>
              <p className="text-sm text-gray-500">Add a new subcontractor to your network</p>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
                <input
                  type="text"
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  required
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name *</label>
                  <input
                    type="text"
                    value={formData.contact_name}
                    onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Trade *</label>
                  <select
                    value={formData.trade}
                    onChange={(e) => setFormData({ ...formData, trade: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Trade</option>
                    {trades.map(trade => (
                      <option key={trade} value={trade}>{trade}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">License Number</label>
                  <input
                    type="text"
                    value={formData.license_number}
                    onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Insurance Expiry</label>
                  <input
                    type="date"
                    value={formData.insurance_expiry}
                    onChange={(e) => setFormData({ ...formData, insurance_expiry: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditingSub(null); }}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700"
                >
                  {editingSub ? 'Update' : 'Add Subcontractor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {showAssignForm && selectedSubForAssign && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-4">
                {selectedSubForAssign.image ? (
                  <img src={selectedSubForAssign.image} alt={selectedSubForAssign.contact_name} className="w-12 h-12 rounded-xl object-cover" />
                ) : (
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold">
                    {selectedSubForAssign.company_name.charAt(0)}
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Assign to Project</h2>
                  <p className="text-sm text-gray-500">{selectedSubForAssign.company_name}</p>
                </div>
              </div>
            </div>
            <form onSubmit={handleAssignSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project *</label>
                <select
                  value={assignFormData.job_id}
                  onChange={(e) => setAssignFormData({ ...assignFormData, job_id: e.target.value })}
                  required
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Project</option>
                  {jobs.map(job => (
                    <option key={job.id} value={job.id}>{job.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Scope of Work *</label>
                <textarea
                  value={assignFormData.scope_of_work}
                  onChange={(e) => setAssignFormData({ ...assignFormData, scope_of_work: e.target.value })}
                  required
                  rows={2}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract Amount *</label>
                <input
                  type="number"
                  value={assignFormData.contract_amount}
                  onChange={(e) => setAssignFormData({ ...assignFormData, contract_amount: e.target.value })}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    value={assignFormData.start_date}
                    onChange={(e) => setAssignFormData({ ...assignFormData, start_date: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={assignFormData.end_date}
                    onChange={(e) => setAssignFormData({ ...assignFormData, end_date: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowAssignForm(false); setSelectedSubForAssign(null); }}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700"
                >
                  Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subcontractors Grid/List */}
      {filteredSubs.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredSubs.map(sub => {
              const subAssignments = getSubAssignments(sub.id);
              const totalOwed = getTotalOwed(sub.id);

              return (
                <div key={sub.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition-shadow group">
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      {sub.image ? (
                        <img 
                          src={sub.image} 
                          alt={sub.contact_name}
                          className="w-16 h-16 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
                          {sub.company_name.charAt(0)}
                        </div>
                      )}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[sub.status]}`}>
                        {sub.status}
                      </span>
                    </div>
                    
                    <h3 className="font-bold text-gray-900 mb-1">{sub.company_name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{sub.contact_name}</p>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-lg">{sub.trade}</span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star
                            key={star}
                            className={`w-3 h-3 ${star <= sub.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                    </div>

                    {totalOwed > 0 && (
                      <div className="p-2 bg-orange-50 rounded-lg mb-3">
                        <p className="text-xs text-orange-600 font-medium">Balance Due: ${totalOwed.toLocaleString()}</p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-3 border-t border-gray-100">
                      <a href={`tel:${sub.phone}`} className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Phone className="w-4 h-4" />
                      </a>
                      <a href={`mailto:${sub.email}`} className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Mail className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => { setSelectedSubForAssign(sub); setShowAssignForm(true); }}
                        className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(sub)}
                        className="flex-1 flex items-center justify-center gap-1 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSubs.map(sub => {
              const subAssignments = getSubAssignments(sub.id);
              const totalOwed = getTotalOwed(sub.id);

              return (
                <div key={sub.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div
                    className="p-4 cursor-pointer hover:bg-gray-50"
                    onClick={() => setExpandedSub(expandedSub === sub.id ? null : sub.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        {sub.image ? (
                          <img 
                            src={sub.image} 
                            alt={sub.contact_name}
                            className="w-14 h-14 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                            {sub.company_name.charAt(0)}
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-gray-900">{sub.company_name}</h3>
                          <p className="text-sm text-gray-600">{sub.contact_name} • {sub.trade}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[sub.status]}`}>
                              {sub.status}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map(star => (
                                <Star
                                  key={star}
                                  className={`w-3.5 h-3.5 ${star <= sub.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {totalOwed > 0 && (
                          <div className="text-right">
                            <p className="text-sm text-gray-500">Balance Due</p>
                            <p className="font-semibold text-orange-600">${totalOwed.toLocaleString()}</p>
                          </div>
                        )}
                        {expandedSub === sub.id ? (
                          <ChevronDown className="w-5 h-5 text-gray-400" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {expandedSub === sub.id && (
                    <div className="px-4 pb-4 border-t border-gray-100 pt-4">
                      {/* Contact Info */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                        <a href={`tel:${sub.phone}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600">
                          <Phone className="w-4 h-4" /> {sub.phone}
                        </a>
                        <a href={`mailto:${sub.email}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600">
                          <Mail className="w-4 h-4" /> {sub.email}
                        </a>
                        {sub.license_number && (
                          <span className="flex items-center gap-2 text-sm text-gray-600">
                            <FileText className="w-4 h-4" /> License: {sub.license_number}
                          </span>
                        )}
                      </div>

                      {sub.insurance_expiry && (
                        <div className={`p-3 rounded-lg mb-4 ${
                          new Date(sub.insurance_expiry) < new Date() ? 'bg-red-50' :
                          new Date(sub.insurance_expiry) < new Date(Date.now() + 30 * 86400000) ? 'bg-yellow-50' : 'bg-green-50'
                        }`}>
                          <p className={`text-sm font-medium ${
                            new Date(sub.insurance_expiry) < new Date() ? 'text-red-700' :
                            new Date(sub.insurance_expiry) < new Date(Date.now() + 30 * 86400000) ? 'text-yellow-700' : 'text-green-700'
                          }`}>
                            Insurance Expires: {new Date(sub.insurance_expiry).toLocaleDateString()}
                          </p>
                        </div>
                      )}

                      {/* Assignments */}
                      {subAssignments.length > 0 && (
                        <div className="mb-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Project Assignments</h4>
                          <div className="space-y-2">
                            {subAssignments.map(assignment => (
                              <div key={assignment.id} className="p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <p className="font-medium text-gray-900">{getJobTitle(assignment.job_id)}</p>
                                    <p className="text-sm text-gray-600">{assignment.scope_of_work}</p>
                                  </div>
                                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${assignmentStatusColors[assignment.status]}`}>
                                    {assignment.status}
                                  </span>
                                </div>
                                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                  <span>Contract: ${assignment.contract_amount.toLocaleString()}</span>
                                  <span>Paid: ${assignment.paid_amount.toLocaleString()}</span>
                                  <span>Due: ${(assignment.contract_amount - assignment.paid_amount).toLocaleString()}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {sub.notes && (
                        <div className="p-3 bg-blue-50 rounded-lg mb-4">
                          <p className="text-sm text-blue-700">{sub.notes}</p>
                        </div>
                      )}

                      <div className="flex gap-2 pt-2 border-t border-gray-100">
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelectedSubForAssign(sub); setShowAssignForm(true); }}
                          className="flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Plus className="w-4 h-4" /> Assign to Project
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleEdit(sub); }}
                          className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                          <Edit2 className="w-4 h-4" /> Edit
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(sub.id); }}
                          className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-10 h-10 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Subcontractors Yet</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">Start building your trusted subcontractor network. Add your first subcontractor to manage assignments and track payments.</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-600 shadow-lg hover:shadow-blue-500/25 transition-all"
          >
            Add First Subcontractor
          </button>
        </div>
      )}
    </div>
  );
};

export default SubcontractorsSection;
