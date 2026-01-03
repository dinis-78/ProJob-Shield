import React, { useState, useEffect } from 'react';
import { Job, Permit, PermitType, PermitStatus, PermitInspection, PERMIT_TYPES } from '@/types';
import { 
  FileCheck, 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Building2, 
  Phone, 
  Mail, 
  MapPin, 
  DollarSign, 
  FileText, 
  Upload, 
  Download, 
  Eye, 
  Edit2, 
  Trash2, 
  ChevronDown, 
  ChevronRight,
  ClipboardCheck,
  Users,
  Bell,
  CalendarDays,
  MoreVertical,
  ExternalLink,
  Paperclip
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface PermitsSectionProps {
  userId: string;
  jobs: Job[];
}

interface Agency {
  id: string;
  name: string;
  type: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  contact_person?: string;
  notes?: string;
}

interface PermitDocument {
  id: string;
  permit_id: string;
  name: string;
  file_url: string;
  file_type: string;
  uploaded_at: string;
}

const PermitsSection: React.FC<PermitsSectionProps> = ({ userId, jobs }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'permits' | 'inspections' | 'agencies' | 'calendar'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProject, setFilterProject] = useState('all');
  const [filterStatus, setFilterStatus] = useState<PermitStatus | 'all'>('all');
  const [showNewPermitModal, setShowNewPermitModal] = useState(false);
  const [showNewInspectionModal, setShowNewInspectionModal] = useState(false);
  const [showNewAgencyModal, setShowNewAgencyModal] = useState(false);
  const [selectedPermit, setSelectedPermit] = useState<Permit | null>(null);
  const [expandedPermit, setExpandedPermit] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Sample data
  const [permits, setPermits] = useState<Permit[]>([
    {
      id: '1',
      job_id: jobs[0]?.id || '1',
      user_id: userId,
      permit_type: 'building',
      permit_number: 'BP-2024-001234',
      title: 'Building Permit - Main Structure',
      description: 'Full building permit for new construction including foundation, framing, and envelope',
      jurisdiction: 'City of Austin Building Department',
      status: 'approved',
      applied_date: '2024-10-15',
      approved_date: '2024-11-01',
      expiration_date: '2025-11-01',
      fee_amount: 4500,
      fee_paid: true,
      inspector_name: 'John Martinez',
      inspector_phone: '(512) 555-0123',
      notes: 'Approved with standard conditions',
      created_at: '2024-10-15T10:00:00Z',
      updated_at: '2024-11-01T14:30:00Z'
    },
    {
      id: '2',
      job_id: jobs[0]?.id || '1',
      user_id: userId,
      permit_type: 'electrical',
      permit_number: 'EP-2024-005678',
      title: 'Electrical Permit',
      description: 'Electrical installation for 200A service, panels, and circuits',
      jurisdiction: 'City of Austin Building Department',
      status: 'approved',
      applied_date: '2024-10-20',
      approved_date: '2024-10-28',
      expiration_date: '2025-10-28',
      fee_amount: 850,
      fee_paid: true,
      inspector_name: 'Sarah Chen',
      inspector_phone: '(512) 555-0124',
      created_at: '2024-10-20T09:00:00Z',
      updated_at: '2024-10-28T11:00:00Z'
    },
    {
      id: '3',
      job_id: jobs[0]?.id || '1',
      user_id: userId,
      permit_type: 'plumbing',
      permit_number: 'PP-2024-003456',
      title: 'Plumbing Permit',
      description: 'Plumbing rough-in and fixtures installation',
      jurisdiction: 'City of Austin Building Department',
      status: 'under_review',
      applied_date: '2024-12-01',
      fee_amount: 650,
      fee_paid: true,
      created_at: '2024-12-01T08:00:00Z',
      updated_at: '2024-12-01T08:00:00Z'
    },
    {
      id: '4',
      job_id: jobs[1]?.id || '2',
      user_id: userId,
      permit_type: 'mechanical',
      permit_number: 'MP-2024-007890',
      title: 'HVAC Permit',
      description: 'HVAC system installation including ductwork',
      jurisdiction: 'Travis County Permits Office',
      status: 'applied',
      applied_date: '2024-12-10',
      fee_amount: 750,
      fee_paid: false,
      created_at: '2024-12-10T10:00:00Z',
      updated_at: '2024-12-10T10:00:00Z'
    },
    {
      id: '5',
      job_id: jobs[1]?.id || '2',
      user_id: userId,
      permit_type: 'fire',
      title: 'Fire Alarm Permit',
      description: 'Fire alarm and sprinkler system installation',
      jurisdiction: 'Austin Fire Department',
      status: 'not_applied',
      fee_amount: 1200,
      fee_paid: false,
      created_at: '2024-12-12T09:00:00Z',
      updated_at: '2024-12-12T09:00:00Z'
    },
    {
      id: '6',
      job_id: jobs[0]?.id || '1',
      user_id: userId,
      permit_type: 'demolition',
      permit_number: 'DP-2024-000123',
      title: 'Demolition Permit',
      description: 'Demolition of existing structure',
      jurisdiction: 'City of Austin Building Department',
      status: 'closed',
      applied_date: '2024-09-01',
      approved_date: '2024-09-10',
      expiration_date: '2024-12-10',
      fee_amount: 500,
      fee_paid: true,
      inspector_name: 'Mike Thompson',
      inspector_phone: '(512) 555-0125',
      created_at: '2024-09-01T08:00:00Z',
      updated_at: '2024-12-10T16:00:00Z'
    }
  ]);

  const [inspections, setInspections] = useState<PermitInspection[]>([
    {
      id: '1',
      permit_id: '1',
      inspection_type: 'Foundation',
      scheduled_date: '2024-11-15',
      completed_date: '2024-11-15',
      inspector_name: 'John Martinez',
      result: 'passed',
      notes: 'Foundation meets all code requirements',
      created_at: '2024-11-10T10:00:00Z'
    },
    {
      id: '2',
      permit_id: '1',
      inspection_type: 'Framing',
      scheduled_date: '2024-12-05',
      completed_date: '2024-12-05',
      inspector_name: 'John Martinez',
      result: 'passed',
      notes: 'Framing approved, proceed to insulation',
      created_at: '2024-12-01T09:00:00Z'
    },
    {
      id: '3',
      permit_id: '2',
      inspection_type: 'Rough Electrical',
      scheduled_date: '2024-12-10',
      completed_date: '2024-12-10',
      inspector_name: 'Sarah Chen',
      result: 'partial',
      notes: 'Minor corrections needed in panel labeling',
      corrections_required: ['Label all breakers', 'Add AFCI protection to bedroom circuits'],
      created_at: '2024-12-08T14:00:00Z'
    },
    {
      id: '4',
      permit_id: '1',
      inspection_type: 'Insulation',
      scheduled_date: '2024-12-18',
      inspector_name: 'John Martinez',
      result: 'pending',
      created_at: '2024-12-14T11:00:00Z'
    },
    {
      id: '5',
      permit_id: '2',
      inspection_type: 'Final Electrical',
      scheduled_date: '2024-12-22',
      inspector_name: 'Sarah Chen',
      result: 'pending',
      created_at: '2024-12-15T10:00:00Z'
    },
    {
      id: '6',
      permit_id: '1',
      inspection_type: 'Drywall',
      scheduled_date: '2025-01-05',
      result: 'pending',
      created_at: '2024-12-15T15:00:00Z'
    }
  ]);

  const [agencies, setAgencies] = useState<Agency[]>([
    {
      id: '1',
      name: 'City of Austin Building Department',
      type: 'Building & Safety',
      address: '505 Barton Springs Rd, Austin, TX 78704',
      phone: '(512) 978-4000',
      email: 'building@austintexas.gov',
      website: 'https://www.austintexas.gov/building',
      contact_person: 'Maria Rodriguez',
      notes: 'Main permit office. Hours: Mon-Fri 8am-5pm'
    },
    {
      id: '2',
      name: 'Austin Fire Department',
      type: 'Fire & Life Safety',
      address: '4201 Ed Bluestein Blvd, Austin, TX 78721',
      phone: '(512) 974-0130',
      email: 'fire.prevention@austintexas.gov',
      website: 'https://www.austintexas.gov/fire',
      contact_person: 'Chief David Williams'
    },
    {
      id: '3',
      name: 'Travis County Permits Office',
      type: 'County Permits',
      address: '700 Lavaca St, Austin, TX 78701',
      phone: '(512) 854-9020',
      email: 'permits@traviscountytx.gov',
      website: 'https://www.traviscountytx.gov/tnr/permits',
      contact_person: 'James Wilson'
    },
    {
      id: '4',
      name: 'Austin Water Utility',
      type: 'Water & Sewer',
      address: '625 E 10th St, Austin, TX 78701',
      phone: '(512) 972-0000',
      email: 'water@austintexas.gov',
      website: 'https://www.austintexas.gov/water'
    },
    {
      id: '5',
      name: 'Austin Energy',
      type: 'Electric Utility',
      address: '721 Barton Springs Rd, Austin, TX 78704',
      phone: '(512) 494-9400',
      email: 'customercare@austinenergy.com',
      website: 'https://austinenergy.com'
    }
  ]);

  // New permit form state
  const [newPermit, setNewPermit] = useState({
    job_id: jobs[0]?.id || '',
    permit_type: 'building' as PermitType,
    title: '',
    description: '',
    jurisdiction: '',
    fee_amount: 0
  });

  // New inspection form state
  const [newInspection, setNewInspection] = useState({
    permit_id: '',
    inspection_type: '',
    scheduled_date: '',
    inspector_name: ''
  });

  // New agency form state
  const [newAgency, setNewAgency] = useState({
    name: '',
    type: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    contact_person: '',
    notes: ''
  });

  // Filter permits
  const filteredPermits = permits.filter(permit => {
    const matchesSearch = permit.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      permit.permit_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      permit.jurisdiction.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProject = filterProject === 'all' || permit.job_id === filterProject;
    const matchesStatus = filterStatus === 'all' || permit.status === filterStatus;
    return matchesSearch && matchesProject && matchesStatus;
  });

  // Get job title by ID
  const getJobTitle = (jobId: string) => {
    const job = jobs.find(j => j.id === jobId);
    return job?.title || 'Unknown Project';
  };

  // Status colors and labels
  const statusConfig: Record<PermitStatus, { color: string; bgColor: string; label: string }> = {
    not_applied: { color: 'text-gray-600', bgColor: 'bg-gray-100', label: 'Not Applied' },
    applied: { color: 'text-blue-600', bgColor: 'bg-blue-100', label: 'Applied' },
    under_review: { color: 'text-yellow-600', bgColor: 'bg-yellow-100', label: 'Under Review' },
    approved: { color: 'text-green-600', bgColor: 'bg-green-100', label: 'Approved' },
    denied: { color: 'text-red-600', bgColor: 'bg-red-100', label: 'Denied' },
    expired: { color: 'text-orange-600', bgColor: 'bg-orange-100', label: 'Expired' },
    closed: { color: 'text-gray-600', bgColor: 'bg-gray-200', label: 'Closed' }
  };

  // Inspection result colors
  const inspectionResultConfig: Record<string, { color: string; bgColor: string; label: string }> = {
    pending: { color: 'text-gray-600', bgColor: 'bg-gray-100', label: 'Pending' },
    passed: { color: 'text-green-600', bgColor: 'bg-green-100', label: 'Passed' },
    failed: { color: 'text-red-600', bgColor: 'bg-red-100', label: 'Failed' },
    partial: { color: 'text-yellow-600', bgColor: 'bg-yellow-100', label: 'Partial' }
  };

  // Calculate stats
  const stats = {
    total: permits.length,
    approved: permits.filter(p => p.status === 'approved').length,
    pending: permits.filter(p => ['applied', 'under_review'].includes(p.status)).length,
    expiringSoon: permits.filter(p => {
      if (!p.expiration_date) return false;
      const expDate = new Date(p.expiration_date);
      const today = new Date();
      const daysUntilExpiry = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
    }).length,
    totalFees: permits.reduce((sum, p) => sum + (p.fee_amount || 0), 0),
    paidFees: permits.filter(p => p.fee_paid).reduce((sum, p) => sum + (p.fee_amount || 0), 0),
    upcomingInspections: inspections.filter(i => i.result === 'pending').length
  };

  // Get expiring permits
  const expiringPermits = permits.filter(p => {
    if (!p.expiration_date || p.status === 'closed') return false;
    const expDate = new Date(p.expiration_date);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry > 0 && daysUntilExpiry <= 60;
  }).sort((a, b) => new Date(a.expiration_date!).getTime() - new Date(b.expiration_date!).getTime());

  // Get upcoming inspections
  const upcomingInspections = inspections
    .filter(i => i.result === 'pending')
    .sort((a, b) => new Date(a.scheduled_date).getTime() - new Date(b.scheduled_date).getTime());

  // Handle adding new permit
  const handleAddPermit = () => {
    const permit: Permit = {
      id: Date.now().toString(),
      ...newPermit,
      user_id: userId,
      status: 'not_applied',
      fee_paid: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setPermits([permit, ...permits]);
    setShowNewPermitModal(false);
    setNewPermit({
      job_id: jobs[0]?.id || '',
      permit_type: 'building',
      title: '',
      description: '',
      jurisdiction: '',
      fee_amount: 0
    });
  };

  // Handle adding new inspection
  const handleAddInspection = () => {
    const inspection: PermitInspection = {
      id: Date.now().toString(),
      ...newInspection,
      result: 'pending',
      created_at: new Date().toISOString()
    };
    setInspections([...inspections, inspection]);
    setShowNewInspectionModal(false);
    setNewInspection({
      permit_id: '',
      inspection_type: '',
      scheduled_date: '',
      inspector_name: ''
    });
  };

  // Handle adding new agency
  const handleAddAgency = () => {
    const agency: Agency = {
      id: Date.now().toString(),
      ...newAgency
    };
    setAgencies([...agencies, agency]);
    setShowNewAgencyModal(false);
    setNewAgency({
      name: '',
      type: '',
      address: '',
      phone: '',
      email: '',
      website: '',
      contact_person: '',
      notes: ''
    });
  };

  // Handle status change
  const handleStatusChange = (permitId: string, newStatus: PermitStatus) => {
    setPermits(permits.map(p => {
      if (p.id === permitId) {
        const updates: Partial<Permit> = { status: newStatus, updated_at: new Date().toISOString() };
        if (newStatus === 'applied') updates.applied_date = new Date().toISOString().split('T')[0];
        if (newStatus === 'approved') updates.approved_date = new Date().toISOString().split('T')[0];
        return { ...p, ...updates };
      }
      return p;
    }));
  };

  // Handle inspection result
  const handleInspectionResult = (inspectionId: string, result: 'passed' | 'failed' | 'partial') => {
    setInspections(inspections.map(i => {
      if (i.id === inspectionId) {
        return { ...i, result, completed_date: new Date().toISOString().split('T')[0] };
      }
      return i;
    }));
  };

  // Calendar helpers
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    return { daysInMonth, startingDay };
  };

  const getCalendarEvents = (day: number) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const dateStr = date.toISOString().split('T')[0];
    
    const dayInspections = inspections.filter(i => i.scheduled_date === dateStr);
    const dayExpirations = permits.filter(p => p.expiration_date === dateStr);
    
    return { inspections: dayInspections, expirations: dayExpirations };
  };

  // Render Overview Tab
  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileCheck className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-gray-500">Total Permits</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-sm font-medium text-gray-500">Approved</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.approved}</div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <span className="text-sm font-medium text-gray-500">Pending</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.pending}</div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm font-medium text-gray-500">Upcoming Inspections</span>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stats.upcomingInspections}</div>
        </div>
      </div>

      {/* Cost Summary */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Permit Costs Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-gray-500 mb-1">Total Permit Fees</div>
            <div className="text-2xl font-bold text-gray-900">${stats.totalFees.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Paid</div>
            <div className="text-2xl font-bold text-green-600">${stats.paidFees.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500 mb-1">Outstanding</div>
            <div className="text-2xl font-bold text-orange-600">${(stats.totalFees - stats.paidFees).toLocaleString()}</div>
          </div>
        </div>
        <div className="mt-4">
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-green-500 rounded-full transition-all"
              style={{ width: `${(stats.paidFees / stats.totalFees) * 100}%` }}
            />
          </div>
          <div className="text-sm text-gray-500 mt-2">
            {Math.round((stats.paidFees / stats.totalFees) * 100)}% of permit fees paid
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expiration Alerts */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Expiration Alerts</h3>
            <Bell className="w-5 h-5 text-orange-500" />
          </div>
          {expiringPermits.length > 0 ? (
            <div className="space-y-3">
              {expiringPermits.map(permit => {
                const daysUntil = Math.ceil((new Date(permit.expiration_date!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={permit.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-100">
                    <div>
                      <div className="font-medium text-gray-900">{permit.title}</div>
                      <div className="text-sm text-gray-500">{permit.permit_number}</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-semibold ${daysUntil <= 14 ? 'text-red-600' : 'text-orange-600'}`}>
                        {daysUntil} days
                      </div>
                      <div className="text-xs text-gray-500">until expiry</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-green-500" />
              <p>No permits expiring soon</p>
            </div>
          )}
        </div>

        {/* Upcoming Inspections */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Inspections</h3>
            <CalendarDays className="w-5 h-5 text-blue-500" />
          </div>
          {upcomingInspections.length > 0 ? (
            <div className="space-y-3">
              {upcomingInspections.slice(0, 5).map(inspection => {
                const permit = permits.find(p => p.id === inspection.permit_id);
                const inspDate = new Date(inspection.scheduled_date);
                return (
                  <div key={inspection.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <div>
                      <div className="font-medium text-gray-900">{inspection.inspection_type}</div>
                      <div className="text-sm text-gray-500">{permit?.title}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-blue-600">
                        {inspDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="text-xs text-gray-500">{inspection.inspector_name || 'TBD'}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No upcoming inspections</p>
            </div>
          )}
        </div>
      </div>

      {/* Permit Status by Type */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Permits by Type</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {PERMIT_TYPES.slice(0, 5).map(type => {
            const count = permits.filter(p => p.permit_type === type.value).length;
            const approved = permits.filter(p => p.permit_type === type.value && p.status === 'approved').length;
            return (
              <div key={type.value} className="text-center p-4 bg-gray-50 rounded-xl">
                <div className="text-2xl font-bold text-gray-900">{count}</div>
                <div className="text-sm text-gray-500 mb-2">{type.label}</div>
                <div className="text-xs text-green-600">{approved} approved</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // Render Permits Tab
  const renderPermits = () => (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search permits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <select
          value={filterProject}
          onChange={(e) => setFilterProject(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Projects</option>
          {jobs.map(job => (
            <option key={job.id} value={job.id}>{job.title}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as PermitStatus | 'all')}
          className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Statuses</option>
          {Object.entries(statusConfig).map(([value, config]) => (
            <option key={value} value={value}>{config.label}</option>
          ))}
        </select>
        <button
          onClick={() => setShowNewPermitModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Permit
        </button>
      </div>

      {/* Permits List */}
      <div className="space-y-4">
        {filteredPermits.map(permit => {
          const permitInspections = inspections.filter(i => i.permit_id === permit.id);
          const isExpanded = expandedPermit === permit.id;
          
          return (
            <div key={permit.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div 
                className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpandedPermit(isExpanded ? null : permit.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      permit.status === 'approved' ? 'bg-green-100' :
                      permit.status === 'denied' ? 'bg-red-100' :
                      permit.status === 'expired' ? 'bg-orange-100' :
                      'bg-blue-100'
                    }`}>
                      <FileCheck className={`w-6 h-6 ${
                        permit.status === 'approved' ? 'text-green-600' :
                        permit.status === 'denied' ? 'text-red-600' :
                        permit.status === 'expired' ? 'text-orange-600' :
                        'text-blue-600'
                      }`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900">{permit.title}</h3>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig[permit.status].bgColor} ${statusConfig[permit.status].color}`}>
                          {statusConfig[permit.status].label}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span>{PERMIT_TYPES.find(t => t.value === permit.permit_type)?.label}</span>
                        {permit.permit_number && <span>#{permit.permit_number}</span>}
                        <span>{permit.jurisdiction}</span>
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        Project: {getJobTitle(permit.job_id)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {permit.fee_amount && (
                      <div className="text-right">
                        <div className="text-lg font-semibold text-gray-900">${permit.fee_amount.toLocaleString()}</div>
                        <div className={`text-xs ${permit.fee_paid ? 'text-green-600' : 'text-orange-600'}`}>
                          {permit.fee_paid ? 'Paid' : 'Unpaid'}
                        </div>
                      </div>
                    )}
                    {isExpanded ? <ChevronDown className="w-5 h-5 text-gray-400" /> : <ChevronRight className="w-5 h-5 text-gray-400" />}
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="border-t border-gray-100 p-6 bg-gray-50">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Dates */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Timeline</h4>
                      <div className="space-y-2 text-sm">
                        {permit.applied_date && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Applied:</span>
                            <span className="text-gray-900">{new Date(permit.applied_date).toLocaleDateString()}</span>
                          </div>
                        )}
                        {permit.approved_date && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Approved:</span>
                            <span className="text-gray-900">{new Date(permit.approved_date).toLocaleDateString()}</span>
                          </div>
                        )}
                        {permit.expiration_date && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Expires:</span>
                            <span className={`font-medium ${
                              new Date(permit.expiration_date) < new Date() ? 'text-red-600' : 'text-gray-900'
                            }`}>
                              {new Date(permit.expiration_date).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Inspector Info */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Inspector</h4>
                      {permit.inspector_name ? (
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-900">{permit.inspector_name}</span>
                          </div>
                          {permit.inspector_phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="w-4 h-4 text-gray-400" />
                              <a href={`tel:${permit.inspector_phone}`} className="text-blue-600 hover:underline">
                                {permit.inspector_phone}
                              </a>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">No inspector assigned</p>
                      )}
                    </div>

                    {/* Actions */}
                    <div>
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Actions</h4>
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={permit.status}
                          onChange={(e) => handleStatusChange(permit.id, e.target.value as PermitStatus)}
                          className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                        >
                          {Object.entries(statusConfig).map(([value, config]) => (
                            <option key={value} value={value}>{config.label}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => {
                            setSelectedPermit(permit);
                            setNewInspection({ ...newInspection, permit_id: permit.id });
                            setShowNewInspectionModal(true);
                          }}
                          className="px-3 py-1.5 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                        >
                          Schedule Inspection
                        </button>
                        <button className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                          <Upload className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  {permit.description && (
                    <div className="mt-6">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Description</h4>
                      <p className="text-sm text-gray-600">{permit.description}</p>
                    </div>
                  )}

                  {/* Inspections */}
                  {permitInspections.length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Inspections ({permitInspections.length})</h4>
                      <div className="space-y-2">
                        {permitInspections.map(inspection => (
                          <div key={inspection.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${inspectionResultConfig[inspection.result].bgColor}`}>
                                {inspection.result === 'passed' ? <CheckCircle2 className="w-4 h-4 text-green-600" /> :
                                 inspection.result === 'failed' ? <XCircle className="w-4 h-4 text-red-600" /> :
                                 inspection.result === 'partial' ? <AlertTriangle className="w-4 h-4 text-yellow-600" /> :
                                 <Clock className="w-4 h-4 text-gray-600" />}
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{inspection.inspection_type}</div>
                                <div className="text-sm text-gray-500">
                                  {new Date(inspection.scheduled_date).toLocaleDateString()}
                                  {inspection.inspector_name && ` • ${inspection.inspector_name}`}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${inspectionResultConfig[inspection.result].bgColor} ${inspectionResultConfig[inspection.result].color}`}>
                                {inspectionResultConfig[inspection.result].label}
                              </span>
                              {inspection.result === 'pending' && (
                                <div className="flex gap-1">
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleInspectionResult(inspection.id, 'passed'); }}
                                    className="p-1.5 bg-green-100 text-green-600 rounded hover:bg-green-200"
                                    title="Mark as Passed"
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleInspectionResult(inspection.id, 'partial'); }}
                                    className="p-1.5 bg-yellow-100 text-yellow-600 rounded hover:bg-yellow-200"
                                    title="Mark as Partial"
                                  >
                                    <AlertTriangle className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleInspectionResult(inspection.id, 'failed'); }}
                                    className="p-1.5 bg-red-100 text-red-600 rounded hover:bg-red-200"
                                    title="Mark as Failed"
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {permit.notes && (
                    <div className="mt-6">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">Notes</h4>
                      <p className="text-sm text-gray-600 bg-white p-3 rounded-lg border border-gray-200">{permit.notes}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {filteredPermits.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
            <FileCheck className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Permits Found</h3>
            <p className="text-gray-500 mb-4">No permits match your search criteria.</p>
            <button
              onClick={() => setShowNewPermitModal(true)}
              className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add First Permit
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // Render Inspections Tab
  const renderInspections = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">All Inspections</h3>
        <button
          onClick={() => setShowNewInspectionModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Schedule Inspection
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Inspection Type</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Permit</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Scheduled Date</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Inspector</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Result</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {inspections.map(inspection => {
              const permit = permits.find(p => p.id === inspection.permit_id);
              return (
                <tr key={inspection.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{inspection.inspection_type}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{permit?.title}</div>
                    <div className="text-xs text-gray-500">{permit?.permit_number}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {new Date(inspection.scheduled_date).toLocaleDateString()}
                    </div>
                    {inspection.completed_date && (
                      <div className="text-xs text-gray-500">
                        Completed: {new Date(inspection.completed_date).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{inspection.inspector_name || 'TBD'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${inspectionResultConfig[inspection.result].bgColor} ${inspectionResultConfig[inspection.result].color}`}>
                      {inspectionResultConfig[inspection.result].label}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {inspection.result === 'pending' && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleInspectionResult(inspection.id, 'passed')}
                          className="p-1.5 bg-green-100 text-green-600 rounded hover:bg-green-200"
                          title="Pass"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleInspectionResult(inspection.id, 'partial')}
                          className="p-1.5 bg-yellow-100 text-yellow-600 rounded hover:bg-yellow-200"
                          title="Partial"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleInspectionResult(inspection.id, 'failed')}
                          className="p-1.5 bg-red-100 text-red-600 rounded hover:bg-red-200"
                          title="Fail"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Render Agencies Tab
  const renderAgencies = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Permit Agencies & Contacts</h3>
        <button
          onClick={() => setShowNewAgencyModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Agency
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {agencies.map(agency => (
          <div key={agency.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{agency.name}</h4>
                  <span className="text-sm text-gray-500">{agency.type}</span>
                </div>
              </div>
              <button className="p-2 hover:bg-gray-100 rounded-lg">
                <MoreVertical className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                <span className="text-sm text-gray-600">{agency.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-gray-400" />
                <a href={`tel:${agency.phone}`} className="text-sm text-blue-600 hover:underline">{agency.phone}</a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-gray-400" />
                <a href={`mailto:${agency.email}`} className="text-sm text-blue-600 hover:underline">{agency.email}</a>
              </div>
              {agency.website && (
                <div className="flex items-center gap-3">
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                  <a href={agency.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                    Website
                  </a>
                </div>
              )}
              {agency.contact_person && (
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Contact: {agency.contact_person}</span>
                </div>
              )}
            </div>

            {agency.notes && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">{agency.notes}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  // Render Calendar Tab
  const renderCalendar = () => {
    const { daysInMonth, startingDay } = getDaysInMonth(currentMonth);
    const days = [];
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 bg-gray-50" />);
    }

    // Add cells for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const events = getCalendarEvents(day);
      const isToday = new Date().getDate() === day && 
                      new Date().getMonth() === currentMonth.getMonth() && 
                      new Date().getFullYear() === currentMonth.getFullYear();

      days.push(
        <div key={day} className={`h-24 border border-gray-100 p-2 ${isToday ? 'bg-blue-50' : 'bg-white'}`}>
          <div className={`text-sm font-medium mb-1 ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>{day}</div>
          <div className="space-y-1 overflow-y-auto max-h-16">
            {events.inspections.map(insp => (
              <div key={insp.id} className="text-xs px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded truncate">
                {insp.inspection_type}
              </div>
            ))}
            {events.expirations.map(permit => (
              <div key={permit.id} className="text-xs px-1.5 py-0.5 bg-orange-100 text-orange-700 rounded truncate">
                Expires: {permit.title}
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-600 rotate-180" />
              </button>
              <button
                onClick={() => setCurrentMonth(new Date())}
                className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
              >
                Today
              </button>
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-semibold text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 border-t border-l border-gray-100">
            {days}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-100 rounded" />
              <span className="text-sm text-gray-600">Inspection</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-100 rounded" />
              <span className="text-sm text-gray-600">Permit Expiration</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Permits</h1>
          <p className="text-gray-600">Track permit applications, inspections, and renewals</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6 overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview', icon: ChartIcon },
          { id: 'permits', label: 'Permits', icon: FileCheck },
          { id: 'inspections', label: 'Inspections', icon: ClipboardCheck },
          { id: 'agencies', label: 'Agencies', icon: Building2 },
          { id: 'calendar', label: 'Calendar', icon: Calendar }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'permits' && renderPermits()}
      {activeTab === 'inspections' && renderInspections()}
      {activeTab === 'agencies' && renderAgencies()}
      {activeTab === 'calendar' && renderCalendar()}

      {/* New Permit Modal */}
      {showNewPermitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Add New Permit</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                <select
                  value={newPermit.job_id}
                  onChange={(e) => setNewPermit({ ...newPermit, job_id: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {jobs.map(job => (
                    <option key={job.id} value={job.id}>{job.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Permit Type</label>
                <select
                  value={newPermit.permit_type}
                  onChange={(e) => setNewPermit({ ...newPermit, permit_type: e.target.value as PermitType })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {PERMIT_TYPES.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={newPermit.title}
                  onChange={(e) => setNewPermit({ ...newPermit, title: e.target.value })}
                  placeholder="e.g., Building Permit - Main Structure"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newPermit.description}
                  onChange={(e) => setNewPermit({ ...newPermit, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jurisdiction/Agency</label>
                <input
                  type="text"
                  value={newPermit.jurisdiction}
                  onChange={(e) => setNewPermit({ ...newPermit, jurisdiction: e.target.value })}
                  placeholder="e.g., City of Austin Building Department"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Fee</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    value={newPermit.fee_amount}
                    onChange={(e) => setNewPermit({ ...newPermit, fee_amount: parseFloat(e.target.value) || 0 })}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
              <button
                onClick={() => setShowNewPermitModal(false)}
                className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddPermit}
                disabled={!newPermit.title || !newPermit.jurisdiction}
                className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Permit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Inspection Modal */}
      {showNewInspectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Schedule Inspection</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Permit</label>
                <select
                  value={newInspection.permit_id}
                  onChange={(e) => setNewInspection({ ...newInspection, permit_id: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a permit</option>
                  {permits.filter(p => p.status === 'approved').map(permit => (
                    <option key={permit.id} value={permit.id}>{permit.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Inspection Type</label>
                <input
                  type="text"
                  value={newInspection.inspection_type}
                  onChange={(e) => setNewInspection({ ...newInspection, inspection_type: e.target.value })}
                  placeholder="e.g., Foundation, Framing, Final"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Scheduled Date</label>
                <input
                  type="date"
                  value={newInspection.scheduled_date}
                  onChange={(e) => setNewInspection({ ...newInspection, scheduled_date: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Inspector Name (Optional)</label>
                <input
                  type="text"
                  value={newInspection.inspector_name}
                  onChange={(e) => setNewInspection({ ...newInspection, inspector_name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
              <button
                onClick={() => setShowNewInspectionModal(false)}
                className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddInspection}
                disabled={!newInspection.permit_id || !newInspection.inspection_type || !newInspection.scheduled_date}
                className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Agency Modal */}
      {showNewAgencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">Add Agency/Contact</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Agency Name</label>
                <input
                  type="text"
                  value={newAgency.name}
                  onChange={(e) => setNewAgency({ ...newAgency, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <input
                  type="text"
                  value={newAgency.type}
                  onChange={(e) => setNewAgency({ ...newAgency, type: e.target.value })}
                  placeholder="e.g., Building & Safety, Fire Department"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={newAgency.address}
                  onChange={(e) => setNewAgency({ ...newAgency, address: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={newAgency.phone}
                    onChange={(e) => setNewAgency({ ...newAgency, phone: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={newAgency.email}
                    onChange={(e) => setNewAgency({ ...newAgency, email: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Website (Optional)</label>
                <input
                  type="url"
                  value={newAgency.website}
                  onChange={(e) => setNewAgency({ ...newAgency, website: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person (Optional)</label>
                <input
                  type="text"
                  value={newAgency.contact_person}
                  onChange={(e) => setNewAgency({ ...newAgency, contact_person: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                <textarea
                  value={newAgency.notes}
                  onChange={(e) => setNewAgency({ ...newAgency, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3 justify-end">
              <button
                onClick={() => setShowNewAgencyModal(false)}
                className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddAgency}
                disabled={!newAgency.name || !newAgency.phone || !newAgency.email}
                className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Agency
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Chart Icon component for tabs
const ChartIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

export default PermitsSection;
