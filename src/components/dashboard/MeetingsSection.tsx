import React, { useState, useEffect } from 'react';
import { Job } from '@/types';
import {
  Plus,
  Calendar,
  Clock,
  Users,
  MapPin,
  FileText,
  CheckCircle2,
  Circle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Search,
  Filter,
  Video,
  Phone,
  Building2,
  Shield,
  HardHat,
  BookOpen,
  ExternalLink,
  Download,
  Edit2,
  Trash2,
  X,
  Check,
  ClipboardList,
  AlertCircle,
  Info,
  Link as LinkIcon,
  UserPlus,
  Mail,
  Briefcase
} from 'lucide-react';

interface Attendee {
  id: string;
  name: string;
  role: string;
  email: string;
  company?: string;
  type: 'internal' | 'subcontractor' | 'client';
  present: boolean;
  signature?: string;
}

interface Meeting {
  id: string;
  job_id: string;
  title: string;
  type: 'project' | 'safety' | 'toolbox_talk' | 'client' | 'subcontractor' | 'inspection' | 'kickoff';
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  location_type: 'onsite' | 'office' | 'virtual';
  description: string;
  agenda: string[];
  attendees: Attendee[];
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  notes?: string;
  action_items?: { task: string; assignee: string; due_date: string; completed: boolean }[];
  attachments?: { name: string; url: string }[];
  created_at: string;
  recurring?: 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly';
  safety_topics?: string[];
  osha_standards?: string[];
  subcontractors_required?: string[];
}

interface OSHAStandard {
  id: string;
  number: string;
  title: string;
  category: string;
  description: string;
  link: string;
  common_violations?: string[];
}

interface Subcontractor {
  id: string;
  name: string;
  company: string;
  trade: string;
  email: string;
  phone: string;
}

interface MeetingsSectionProps {
  userId: string;
  jobs: Job[];
  userRole?: 'contractor' | 'subcontractor' | 'client';
}

// OSHA Standards Reference Data
const oshaStandards: OSHAStandard[] = [
  {
    id: '1',
    number: '1926.501',
    title: 'Fall Protection - Duty to Have Fall Protection',
    category: 'Fall Protection',
    description: 'Requires employers to provide fall protection for employees working at heights of 6 feet or more in construction.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.501',
    common_violations: ['Unprotected sides and edges', 'Unprotected leading edges', 'Holes not covered or guarded']
  },
  {
    id: '2',
    number: '1926.1053',
    title: 'Ladders',
    category: 'Ladders',
    description: 'Requirements for the safe use of ladders in construction, including design, construction, and use.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.1053',
    common_violations: ['Improper ladder use', 'Damaged ladders in use', 'Incorrect ladder angle']
  },
  {
    id: '3',
    number: '1926.451',
    title: 'Scaffolding - General Requirements',
    category: 'Scaffolding',
    description: 'Requirements for scaffolds used in construction including capacity, platform construction, and access.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.451',
    common_violations: ['Incomplete scaffolding', 'Missing guardrails', 'Improper access']
  },
  {
    id: '4',
    number: '1926.1101',
    title: 'Asbestos',
    category: 'Hazardous Materials',
    description: 'Requirements for asbestos exposure in construction including permissible exposure limits and protective measures.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.1101',
    common_violations: ['No exposure assessment', 'Inadequate PPE', 'Improper disposal']
  },
  {
    id: '5',
    number: '1926.62',
    title: 'Lead',
    category: 'Hazardous Materials',
    description: 'Requirements for occupational exposure to lead in construction.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.62',
    common_violations: ['No blood lead monitoring', 'Inadequate hygiene facilities', 'Missing training']
  },
  {
    id: '6',
    number: '1926.651',
    title: 'Excavations - Specific Excavation Requirements',
    category: 'Excavations',
    description: 'Requirements for excavation work including surface encumbrances, underground installations, and access/egress.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.651',
    common_violations: ['No protective system', 'Inadequate access/egress', 'Spoil pile too close']
  },
  {
    id: '7',
    number: '1926.652',
    title: 'Excavations - Requirements for Protective Systems',
    category: 'Excavations',
    description: 'Requirements for sloping, benching, shoring, and shielding in excavations.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.652',
    common_violations: ['Improper sloping', 'No competent person', 'Damaged shoring']
  },
  {
    id: '8',
    number: '1926.20',
    title: 'General Safety and Health Provisions',
    category: 'General',
    description: 'General safety and health requirements for construction including accident prevention programs.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.20',
    common_violations: ['No safety program', 'Inadequate inspections', 'Missing training documentation']
  },
  {
    id: '9',
    number: '1926.21',
    title: 'Safety Training and Education',
    category: 'Training',
    description: 'Requirements for safety training and education programs in construction.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.21',
    common_violations: ['No hazard recognition training', 'Missing documentation', 'Untrained employees']
  },
  {
    id: '10',
    number: '1926.28',
    title: 'Personal Protective Equipment',
    category: 'PPE',
    description: 'Requirements for personal protective equipment in construction.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.28',
    common_violations: ['No PPE provided', 'Damaged PPE in use', 'Improper PPE for hazard']
  },
  {
    id: '11',
    number: '1926.100',
    title: 'Head Protection',
    category: 'PPE',
    description: 'Requirements for head protection (hard hats) in construction.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.100',
    common_violations: ['No hard hats worn', 'Damaged hard hats', 'Improper hard hat type']
  },
  {
    id: '12',
    number: '1926.102',
    title: 'Eye and Face Protection',
    category: 'PPE',
    description: 'Requirements for eye and face protection in construction.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.102',
    common_violations: ['No eye protection', 'Wrong type for hazard', 'Damaged protection']
  },
  {
    id: '13',
    number: '1926.405',
    title: 'Wiring Methods, Components, and Equipment',
    category: 'Electrical',
    description: 'Requirements for electrical wiring methods and equipment in construction.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.405',
    common_violations: ['Damaged cords', 'Missing ground pins', 'Improper splices']
  },
  {
    id: '14',
    number: '1926.404',
    title: 'Wiring Design and Protection',
    category: 'Electrical',
    description: 'Requirements for electrical wiring design including GFCI protection.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.404',
    common_violations: ['No GFCI protection', 'Missing ground fault protection', 'Improper grounding']
  },
  {
    id: '15',
    number: '1926.550',
    title: 'Cranes and Derricks',
    category: 'Cranes',
    description: 'Requirements for cranes and derricks used in construction.',
    link: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.550',
    common_violations: ['No annual inspection', 'Overloading', 'Unqualified operator']
  }
];

// Safety Meeting Topics
const safetyTopics = [
  'Fall Protection & Prevention',
  'Ladder Safety',
  'Scaffold Safety',
  'Personal Protective Equipment (PPE)',
  'Electrical Safety',
  'Excavation & Trenching Safety',
  'Hazard Communication (HazCom)',
  'Fire Prevention & Protection',
  'Tool Safety - Hand & Power Tools',
  'Crane & Rigging Safety',
  'Confined Space Entry',
  'Lockout/Tagout (LOTO)',
  'Heat Illness Prevention',
  'Cold Stress Prevention',
  'Silica Exposure Prevention',
  'Noise & Hearing Conservation',
  'Respiratory Protection',
  'First Aid & Emergency Response',
  'Housekeeping & Slip/Trip/Fall Prevention',
  'Vehicle & Equipment Safety',
  'Struck-By Hazards',
  'Caught-In/Between Hazards',
  'Working at Heights',
  'Material Handling & Ergonomics',
  'Chemical Safety & MSDS/SDS'
];

// Sample subcontractors
const sampleSubcontractors: Subcontractor[] = [
  { id: 'sub1', name: 'David Brown', company: 'ABC Electric', trade: 'Electrical', email: 'david@abcelectric.com', phone: '555-0101' },
  { id: 'sub2', name: 'Maria Garcia', company: 'Premier Plumbing', trade: 'Plumbing', email: 'maria@premierplumb.com', phone: '555-0102' },
  { id: 'sub3', name: 'James Wilson', company: 'Steel Works Inc', trade: 'Structural Steel', email: 'james@steelworks.com', phone: '555-0103' },
  { id: 'sub4', name: 'Lisa Chen', company: 'HVAC Solutions', trade: 'HVAC', email: 'lisa@hvacsolutions.com', phone: '555-0104' },
  { id: 'sub5', name: 'Robert Taylor', company: 'Concrete Masters', trade: 'Concrete', email: 'robert@concretemasters.com', phone: '555-0105' },
  { id: 'sub6', name: 'Sarah Johnson', company: 'Drywall Pro', trade: 'Drywall', email: 'sarah@drywallpro.com', phone: '555-0106' },
  { id: 'sub7', name: 'Michael Lee', company: 'Roofing Experts', trade: 'Roofing', email: 'michael@roofingexperts.com', phone: '555-0107' },
  { id: 'sub8', name: 'Jennifer Martinez', company: 'Paint Perfect', trade: 'Painting', email: 'jennifer@paintperfect.com', phone: '555-0108' }
];

const MeetingsSection: React.FC<MeetingsSectionProps> = ({ userId, jobs, userRole = 'contractor' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'meetings' | 'safety' | 'osha' | 'calendar' | 'subcontractors'>('overview');
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [showNewMeetingModal, setShowNewMeetingModal] = useState(false);
  const [showMeetingDetailModal, setShowMeetingDetailModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [oshaSearchTerm, setOshaSearchTerm] = useState('');
  const [oshaCategory, setOshaCategory] = useState<string>('all');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedSubcontractors, setSelectedSubcontractors] = useState<string[]>([]);

  // New Meeting Form State
  const [newMeeting, setNewMeeting] = useState({
    job_id: '',
    title: '',
    type: 'project' as Meeting['type'],
    date: new Date().toISOString().split('T')[0],
    start_time: '09:00',
    end_time: '10:00',
    location: '',
    location_type: 'onsite' as Meeting['location_type'],
    description: '',
    agenda: [''],
    recurring: 'none' as Meeting['recurring'],
    safety_topics: [] as string[],
    attendees: [] as { name: string; role: string; email: string; company?: string; type: 'internal' | 'subcontractor' | 'client' }[],
    subcontractors_required: [] as string[]
  });

  useEffect(() => {
    fetchMeetings();
  }, [userId]);

  const fetchMeetings = async () => {
    try {
      const sampleMeetings: Meeting[] = [
        {
          id: '1',
          job_id: jobs[0]?.id || '1',
          title: 'Weekly Project Coordination Meeting',
          type: 'project',
          date: new Date().toISOString().split('T')[0],
          start_time: '09:00',
          end_time: '10:00',
          location: 'Job Site Trailer',
          location_type: 'onsite',
          description: 'Weekly coordination meeting to discuss project progress, issues, and upcoming work.',
          agenda: ['Review last week\'s progress', 'Discuss current issues', 'Plan next week\'s activities', 'Safety moment'],
          attendees: [
            { id: '1', name: 'John Smith', role: 'Project Manager', email: 'john@example.com', type: 'internal', present: true },
            { id: '2', name: 'Mike Johnson', role: 'Site Superintendent', email: 'mike@example.com', type: 'internal', present: true },
            { id: '3', name: 'David Brown', role: 'Electrical Foreman', email: 'david@abcelectric.com', company: 'ABC Electric', type: 'subcontractor', present: true },
            { id: '4', name: 'Maria Garcia', role: 'Plumbing Lead', email: 'maria@premierplumb.com', company: 'Premier Plumbing', type: 'subcontractor', present: false }
          ],
          status: 'completed',
          notes: 'Discussed foundation work progress. Concrete pour scheduled for Thursday. Need additional rebar delivery.',
          action_items: [
            { task: 'Order additional rebar', assignee: 'Mike Johnson', due_date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], completed: false },
            { task: 'Confirm concrete delivery', assignee: 'Robert Taylor', due_date: new Date(Date.now() + 86400000).toISOString().split('T')[0], completed: true }
          ],
          created_at: new Date().toISOString(),
          recurring: 'weekly',
          subcontractors_required: ['sub1', 'sub2']
        },
        {
          id: '2',
          job_id: jobs[0]?.id || '1',
          title: 'Morning Safety Toolbox Talk',
          type: 'toolbox_talk',
          date: new Date().toISOString().split('T')[0],
          start_time: '07:00',
          end_time: '07:15',
          location: 'Main Entrance',
          location_type: 'onsite',
          description: 'Daily safety briefing covering fall protection requirements. All workers including subcontractors must attend.',
          agenda: ['Fall protection requirements', 'PPE check', 'Hazard identification', 'Questions'],
          attendees: [
            { id: '1', name: 'Mike Johnson', role: 'Site Superintendent', email: 'mike@example.com', type: 'internal', present: true },
            { id: '2', name: 'Tom Davis', role: 'Foreman', email: 'tom@example.com', type: 'internal', present: true },
            { id: '3', name: 'David Brown', role: 'Electrician', email: 'david@abcelectric.com', company: 'ABC Electric', type: 'subcontractor', present: true },
            { id: '4', name: 'James Wilson', role: 'Steel Worker', email: 'james@steelworks.com', company: 'Steel Works Inc', type: 'subcontractor', present: true },
            { id: '5', name: 'Robert Taylor', role: 'Concrete Lead', email: 'robert@concretemasters.com', company: 'Concrete Masters', type: 'subcontractor', present: true }
          ],
          status: 'completed',
          notes: 'Reviewed fall protection for roof work. All workers verified harness inspection.',
          safety_topics: ['Fall Protection & Prevention', 'Personal Protective Equipment (PPE)'],
          osha_standards: ['1926.501', '1926.502'],
          created_at: new Date().toISOString(),
          recurring: 'daily',
          subcontractors_required: ['sub1', 'sub3', 'sub5']
        },
        {
          id: '3',
          job_id: jobs[0]?.id || '1',
          title: 'Weekly Safety Meeting',
          type: 'safety',
          date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
          start_time: '14:00',
          end_time: '15:00',
          location: 'Conference Room A',
          location_type: 'office',
          description: 'Weekly safety meeting to review incidents, near misses, and upcoming safety training. Subcontractor safety representatives required.',
          agenda: ['Review incident reports', 'Near miss discussion', 'Safety training schedule', 'OSHA compliance update', 'Subcontractor safety concerns', 'Open discussion'],
          attendees: [
            { id: '1', name: 'Sarah Williams', role: 'Safety Manager', email: 'sarah@example.com', type: 'internal', present: false },
            { id: '2', name: 'John Smith', role: 'Project Manager', email: 'john@example.com', type: 'internal', present: false },
            { id: '3', name: 'David Brown', role: 'Safety Rep - Electrical', email: 'david@abcelectric.com', company: 'ABC Electric', type: 'subcontractor', present: false },
            { id: '4', name: 'Lisa Chen', role: 'Safety Rep - HVAC', email: 'lisa@hvacsolutions.com', company: 'HVAC Solutions', type: 'subcontractor', present: false }
          ],
          status: 'scheduled',
          safety_topics: ['Excavation & Trenching Safety', 'Electrical Safety'],
          osha_standards: ['1926.651', '1926.652', '1926.405'],
          created_at: new Date().toISOString(),
          recurring: 'weekly',
          subcontractors_required: ['sub1', 'sub4']
        },
        {
          id: '4',
          job_id: jobs[0]?.id || '1',
          title: 'Subcontractor Coordination - All Trades',
          type: 'subcontractor',
          date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          start_time: '10:00',
          end_time: '11:30',
          location: 'Job Site Trailer',
          location_type: 'onsite',
          description: 'Monthly coordination meeting with all subcontractors to discuss scheduling, conflicts, and upcoming work.',
          agenda: ['Schedule review', 'Trade coordination', 'Material deliveries', 'Safety concerns', 'Change orders', 'Q&A'],
          attendees: [
            { id: '1', name: 'Mike Johnson', role: 'Site Superintendent', email: 'mike@example.com', type: 'internal', present: false },
            { id: '2', name: 'David Brown', role: 'Electrical PM', email: 'david@abcelectric.com', company: 'ABC Electric', type: 'subcontractor', present: false },
            { id: '3', name: 'Maria Garcia', role: 'Plumbing PM', email: 'maria@premierplumb.com', company: 'Premier Plumbing', type: 'subcontractor', present: false },
            { id: '4', name: 'Lisa Chen', role: 'HVAC PM', email: 'lisa@hvacsolutions.com', company: 'HVAC Solutions', type: 'subcontractor', present: false },
            { id: '5', name: 'James Wilson', role: 'Steel PM', email: 'james@steelworks.com', company: 'Steel Works Inc', type: 'subcontractor', present: false }
          ],
          status: 'scheduled',
          created_at: new Date().toISOString(),
          recurring: 'monthly',
          subcontractors_required: ['sub1', 'sub2', 'sub3', 'sub4']
        },
        {
          id: '5',
          job_id: jobs[0]?.id || '1',
          title: 'Electrical Rough-In Coordination',
          type: 'subcontractor',
          date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
          start_time: '13:00',
          end_time: '14:00',
          location: 'Job Site Trailer',
          location_type: 'onsite',
          description: 'Coordination meeting with electrical subcontractor for panel installation.',
          agenda: ['Review electrical drawings', 'Discuss panel locations', 'Coordinate with other trades', 'Schedule rough-in'],
          attendees: [
            { id: '1', name: 'Mike Johnson', role: 'Site Superintendent', email: 'mike@example.com', type: 'internal', present: true },
            { id: '2', name: 'David Brown', role: 'Electrical Foreman', email: 'david@abcelectric.com', company: 'ABC Electric', type: 'subcontractor', present: true }
          ],
          status: 'completed',
          notes: 'Agreed on panel locations. Rough-in to begin next Monday. Need to coordinate with plumber for chase locations.',
          action_items: [
            { task: 'Coordinate with plumber on chase locations', assignee: 'Mike Johnson', due_date: new Date(Date.now() + 86400000).toISOString().split('T')[0], completed: false }
          ],
          created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
          recurring: 'none',
          subcontractors_required: ['sub1']
        },
        {
          id: '6',
          job_id: jobs[0]?.id || '1',
          title: 'Scaffold Safety Training - All Trades',
          type: 'safety',
          date: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
          start_time: '08:00',
          end_time: '12:00',
          location: 'Training Center',
          location_type: 'office',
          description: 'Mandatory scaffold safety training for all workers who will be using scaffolding. Subcontractors must send all workers who will use scaffolds.',
          agenda: ['OSHA scaffold requirements', 'Scaffold types and components', 'Inspection procedures', 'Hands-on practice', 'Certification test'],
          attendees: [],
          status: 'scheduled',
          safety_topics: ['Scaffold Safety'],
          osha_standards: ['1926.451', '1926.452', '1926.454'],
          created_at: new Date().toISOString(),
          recurring: 'none',
          subcontractors_required: ['sub1', 'sub2', 'sub3', 'sub4', 'sub5', 'sub6', 'sub7', 'sub8']
        }
      ];
      setMeetings(sampleMeetings);
    } catch (err) {
      console.error('Error fetching meetings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    const meeting: Meeting = {
      id: Date.now().toString(),
      ...newMeeting,
      attendees: newMeeting.attendees.map((a, i) => ({ ...a, id: `new-${i}`, present: false })),
      status: 'scheduled',
      created_at: new Date().toISOString()
    };
    setMeetings([meeting, ...meetings]);
    setShowNewMeetingModal(false);
    resetNewMeetingForm();
  };

  const resetNewMeetingForm = () => {
    setNewMeeting({
      job_id: '',
      title: '',
      type: 'project',
      date: new Date().toISOString().split('T')[0],
      start_time: '09:00',
      end_time: '10:00',
      location: '',
      location_type: 'onsite',
      description: '',
      agenda: [''],
      recurring: 'none',
      safety_topics: [],
      attendees: [],
      subcontractors_required: []
    });
    setSelectedSubcontractors([]);
  };

  const handleDeleteMeeting = (meetingId: string) => {
    if (confirm('Are you sure you want to delete this meeting?')) {
      setMeetings(meetings.filter(m => m.id !== meetingId));
      setShowMeetingDetailModal(false);
      setSelectedMeeting(null);
    }
  };

  const handleUpdateMeetingStatus = (meetingId: string, status: Meeting['status']) => {
    setMeetings(meetings.map(m => m.id === meetingId ? { ...m, status } : m));
    if (selectedMeeting?.id === meetingId) {
      setSelectedMeeting({ ...selectedMeeting, status });
    }
  };

  const getJobTitle = (jobId: string) => jobs.find(j => j.id === jobId)?.title || 'Unknown Project';

  const filteredMeetings = meetings.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || m.type === filterType;
    const matchesStatus = filterStatus === 'all' || m.status === filterStatus;
    const matchesJob = selectedJob === 'all' || m.job_id === selectedJob;
    return matchesSearch && matchesType && matchesStatus && matchesJob;
  });

  const safetyMeetings = meetings.filter(m => m.type === 'safety' || m.type === 'toolbox_talk');
  const subcontractorMeetings = meetings.filter(m => m.type === 'subcontractor' || (m.subcontractors_required && m.subcontractors_required.length > 0));

  const filteredOshaStandards = oshaStandards.filter(s => {
    const matchesSearch = s.title.toLowerCase().includes(oshaSearchTerm.toLowerCase()) ||
      s.number.toLowerCase().includes(oshaSearchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(oshaSearchTerm.toLowerCase());
    const matchesCategory = oshaCategory === 'all' || s.category === oshaCategory;
    return matchesSearch && matchesCategory;
  });

  const oshaCategories = [...new Set(oshaStandards.map(s => s.category))];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    return { daysInMonth, startingDay };
  };

  const getMeetingsForDate = (date: string) => meetings.filter(m => m.date === date);

  const typeColors: Record<string, string> = {
    project: 'bg-blue-100 text-blue-700',
    safety: 'bg-red-100 text-red-700',
    toolbox_talk: 'bg-orange-100 text-orange-700',
    client: 'bg-purple-100 text-purple-700',
    subcontractor: 'bg-cyan-100 text-cyan-700',
    inspection: 'bg-yellow-100 text-yellow-700',
    kickoff: 'bg-green-100 text-green-700'
  };

  const statusColors: Record<string, string> = {
    scheduled: 'bg-blue-100 text-blue-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-gray-100 text-gray-700'
  };

  const typeIcons: Record<string, React.ReactNode> = {
    project: <ClipboardList className="w-5 h-5" />,
    safety: <Shield className="w-5 h-5" />,
    toolbox_talk: <HardHat className="w-5 h-5" />,
    client: <Users className="w-5 h-5" />,
    subcontractor: <Building2 className="w-5 h-5" />,
    inspection: <CheckCircle2 className="w-5 h-5" />,
    kickoff: <Calendar className="w-5 h-5" />
  };

  const todayMeetings = meetings.filter(m => m.date === new Date().toISOString().split('T')[0]);
  const upcomingMeetings = meetings.filter(m => new Date(m.date) > new Date() && m.status === 'scheduled');
  const completedThisMonth = meetings.filter(m => {
    const meetingDate = new Date(m.date);
    const now = new Date();
    return meetingDate.getMonth() === now.getMonth() && 
           meetingDate.getFullYear() === now.getFullYear() && 
           m.status === 'completed';
  });

  const getSubcontractorById = (id: string) => sampleSubcontractors.find(s => s.id === id);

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
          <h1 className="text-2xl font-bold text-gray-900">Meetings & Safety</h1>
          <p className="text-gray-600">Track meetings, safety talks, and OSHA compliance</p>
        </div>
        <button
          onClick={() => setShowNewMeetingModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          Schedule Meeting
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { id: 'overview', label: 'Overview', icon: <ClipboardList className="w-4 h-4" /> },
          { id: 'meetings', label: 'All Meetings', icon: <Calendar className="w-4 h-4" /> },
          { id: 'safety', label: 'Safety Meetings', icon: <Shield className="w-4 h-4" /> },
          { id: 'subcontractors', label: 'Subcontractor Meetings', icon: <Building2 className="w-4 h-4" /> },
          { id: 'osha', label: 'OSHA Reference', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-4 h-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{todayMeetings.length}</p>
                  <p className="text-sm text-gray-500">Today's Meetings</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{upcomingMeetings.length}</p>
                  <p className="text-sm text-gray-500">Upcoming</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-cyan-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{subcontractorMeetings.length}</p>
                  <p className="text-sm text-gray-500">Subcontractor Meetings</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{completedThisMonth.length}</p>
                  <p className="text-sm text-gray-500">Completed This Month</p>
                </div>
              </div>
            </div>
          </div>

          {/* Today's Schedule */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="p-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">Today's Schedule</h2>
            </div>
            <div className="p-5">
              {todayMeetings.length > 0 ? (
                <div className="space-y-3">
                  {todayMeetings.map(meeting => (
                    <div
                      key={meeting.id}
                      onClick={() => { setSelectedMeeting(meeting); setShowMeetingDetailModal(true); }}
                      className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 cursor-pointer transition-colors"
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${typeColors[meeting.type].split(' ')[0]}`}>
                        {typeIcons[meeting.type]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 truncate">{meeting.title}</h3>
                        <p className="text-sm text-gray-500">{meeting.start_time} - {meeting.end_time} • {meeting.location}</p>
                        {meeting.subcontractors_required && meeting.subcontractors_required.length > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <Building2 className="w-3 h-3 text-cyan-600" />
                            <span className="text-xs text-cyan-600">{meeting.subcontractors_required.length} subcontractors required</span>
                          </div>
                        )}
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[meeting.status]}`}>
                        {meeting.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No meetings scheduled for today</p>
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Safety Meetings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Upcoming Safety Meetings</h2>
                <button
                  onClick={() => setActiveTab('safety')}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View All
                </button>
              </div>
              <div className="p-5">
                {safetyMeetings.filter(m => m.status === 'scheduled').length > 0 ? (
                  <div className="space-y-3">
                    {safetyMeetings.filter(m => m.status === 'scheduled').slice(0, 3).map(meeting => (
                      <div
                        key={meeting.id}
                        onClick={() => { setSelectedMeeting(meeting); setShowMeetingDetailModal(true); }}
                        className="flex items-center gap-4 p-4 bg-orange-50 rounded-xl hover:bg-orange-100 cursor-pointer transition-colors"
                      >
                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                          {meeting.type === 'toolbox_talk' ? <HardHat className="w-5 h-5 text-orange-600" /> : <Shield className="w-5 h-5 text-orange-600" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 truncate">{meeting.title}</h3>
                          <p className="text-sm text-gray-500">
                            {new Date(meeting.date).toLocaleDateString()} • {meeting.start_time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Shield className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No upcoming safety meetings</p>
                  </div>
                )}
              </div>
            </div>

            {/* Upcoming Subcontractor Meetings */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Subcontractor Meetings</h2>
                <button
                  onClick={() => setActiveTab('subcontractors')}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View All
                </button>
              </div>
              <div className="p-5">
                {subcontractorMeetings.filter(m => m.status === 'scheduled').length > 0 ? (
                  <div className="space-y-3">
                    {subcontractorMeetings.filter(m => m.status === 'scheduled').slice(0, 3).map(meeting => (
                      <div
                        key={meeting.id}
                        onClick={() => { setSelectedMeeting(meeting); setShowMeetingDetailModal(true); }}
                        className="flex items-center gap-4 p-4 bg-cyan-50 rounded-xl hover:bg-cyan-100 cursor-pointer transition-colors"
                      >
                        <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-cyan-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 truncate">{meeting.title}</h3>
                          <p className="text-sm text-gray-500">
                            {new Date(meeting.date).toLocaleDateString()} • {meeting.start_time}
                          </p>
                          {meeting.subcontractors_required && (
                            <p className="text-xs text-cyan-600 mt-1">
                              {meeting.subcontractors_required.length} subcontractors
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No upcoming subcontractor meetings</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick OSHA Reference */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Quick OSHA Reference</h2>
              <button
                onClick={() => setActiveTab('osha')}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View All Standards
              </button>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {oshaStandards.slice(0, 6).map(standard => (
                  <a
                    key={standard.id}
                    href={standard.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-4 h-4 text-red-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 text-sm">{standard.number}</p>
                      <p className="text-xs text-gray-500 truncate">{standard.title}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Meetings Tab */}
      {activeTab === 'meetings' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search meetings..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="project">Project</option>
                <option value="safety">Safety</option>
                <option value="toolbox_talk">Toolbox Talk</option>
                <option value="client">Client</option>
                <option value="subcontractor">Subcontractor</option>
                <option value="inspection">Inspection</option>
                <option value="kickoff">Kickoff</option>
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="scheduled">Scheduled</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Meetings List */}
          {filteredMeetings.length > 0 ? (
            <div className="space-y-4">
              {filteredMeetings.map(meeting => (
                <div
                  key={meeting.id}
                  onClick={() => { setSelectedMeeting(meeting); setShowMeetingDetailModal(true); }}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md cursor-pointer transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${typeColors[meeting.type].split(' ')[0]}`}>
                      {typeIcons[meeting.type]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-gray-900">{meeting.title}</h3>
                          <p className="text-sm text-blue-600">{getJobTitle(meeting.job_id)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[meeting.type]}`}>
                            {meeting.type.replace('_', ' ')}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[meeting.status]}`}>
                            {meeting.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(meeting.date).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {meeting.start_time} - {meeting.end_time}
                        </span>
                        <span className="flex items-center gap-1">
                          {meeting.location_type === 'virtual' ? <Video className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
                          {meeting.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {meeting.attendees.length} attendees
                        </span>
                      </div>
                      {meeting.subcontractors_required && meeting.subcontractors_required.length > 0 && (
                        <div className="flex items-center gap-2 mt-2">
                          <Building2 className="w-4 h-4 text-cyan-600" />
                          <span className="text-sm text-cyan-600">
                            {meeting.subcontractors_required.length} subcontractors required
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Meetings Found</h3>
              <p className="text-gray-500 mb-4">Try adjusting your filters or schedule a new meeting</p>
              <button
                onClick={() => setShowNewMeetingModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Schedule Meeting
              </button>
            </div>
          )}
        </div>
      )}

      {/* Safety Meetings Tab */}
      {activeTab === 'safety' && (
        <div className="space-y-6">
          {/* Safety Meeting Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-5 text-white">
              <HardHat className="w-8 h-8 mb-3 opacity-80" />
              <p className="text-3xl font-bold">{safetyMeetings.filter(m => m.type === 'toolbox_talk').length}</p>
              <p className="text-orange-100">Toolbox Talks</p>
            </div>
            <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-5 text-white">
              <Shield className="w-8 h-8 mb-3 opacity-80" />
              <p className="text-3xl font-bold">{safetyMeetings.filter(m => m.type === 'safety').length}</p>
              <p className="text-red-100">Safety Meetings</p>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-5 text-white">
              <CheckCircle2 className="w-8 h-8 mb-3 opacity-80" />
              <p className="text-3xl font-bold">{safetyMeetings.filter(m => m.status === 'completed').length}</p>
              <p className="text-green-100">Completed</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setNewMeeting({ ...newMeeting, type: 'toolbox_talk', title: 'Morning Toolbox Talk' });
                  setShowNewMeetingModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200"
              >
                <HardHat className="w-5 h-5" />
                New Toolbox Talk
              </button>
              <button
                onClick={() => {
                  setNewMeeting({ ...newMeeting, type: 'safety', title: 'Weekly Safety Meeting' });
                  setShowNewMeetingModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
              >
                <Shield className="w-5 h-5" />
                New Safety Meeting
              </button>
              <button
                onClick={() => setActiveTab('osha')}
                className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
              >
                <BookOpen className="w-5 h-5" />
                OSHA Reference
              </button>
            </div>
          </div>

          {/* Safety Topics Quick Reference */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">Safety Topics Quick Reference</h3>
              <p className="text-sm text-gray-500">Common topics for toolbox talks and safety meetings</p>
            </div>
            <div className="p-5">
              <div className="flex flex-wrap gap-2">
                {safetyTopics.map((topic, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 cursor-pointer"
                    onClick={() => {
                      setNewMeeting({ 
                        ...newMeeting, 
                        type: 'toolbox_talk', 
                        title: `Toolbox Talk: ${topic}`,
                        safety_topics: [topic]
                      });
                      setShowNewMeetingModal(true);
                    }}
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Safety Meetings List */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">Safety Meeting History</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {safetyMeetings.length > 0 ? (
                safetyMeetings.map(meeting => (
                  <div
                    key={meeting.id}
                    onClick={() => { setSelectedMeeting(meeting); setShowMeetingDetailModal(true); }}
                    className="p-5 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        meeting.type === 'toolbox_talk' ? 'bg-orange-100' : 'bg-red-100'
                      }`}>
                        {meeting.type === 'toolbox_talk' ? 
                          <HardHat className="w-5 h-5 text-orange-600" /> : 
                          <Shield className="w-5 h-5 text-red-600" />
                        }
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">{meeting.title}</h4>
                            <p className="text-sm text-gray-500">
                              {new Date(meeting.date).toLocaleDateString()} • {meeting.start_time} • {meeting.attendees.filter(a => a.present).length}/{meeting.attendees.length} attended
                            </p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[meeting.status]}`}>
                            {meeting.status}
                          </span>
                        </div>
                        {meeting.subcontractors_required && meeting.subcontractors_required.length > 0 && (
                          <div className="flex items-center gap-1 mt-2">
                            <Building2 className="w-4 h-4 text-cyan-600" />
                            <span className="text-sm text-cyan-600">{meeting.subcontractors_required.length} subcontractors required</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center">
                  <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Safety Meetings</h3>
                  <p className="text-gray-500 mb-4">Schedule your first safety meeting or toolbox talk</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subcontractor Meetings Tab */}
      {activeTab === 'subcontractors' && (
        <div className="space-y-6">
          {/* Subcontractor Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl p-5 text-white">
              <Building2 className="w-8 h-8 mb-3 opacity-80" />
              <p className="text-3xl font-bold">{sampleSubcontractors.length}</p>
              <p className="text-cyan-100">Active Subcontractors</p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-5 text-white">
              <Calendar className="w-8 h-8 mb-3 opacity-80" />
              <p className="text-3xl font-bold">{subcontractorMeetings.filter(m => m.status === 'scheduled').length}</p>
              <p className="text-blue-100">Scheduled Meetings</p>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-5 text-white">
              <CheckCircle2 className="w-8 h-8 mb-3 opacity-80" />
              <p className="text-3xl font-bold">{subcontractorMeetings.filter(m => m.status === 'completed').length}</p>
              <p className="text-green-100">Completed</p>
            </div>
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-5 text-white">
              <HardHat className="w-8 h-8 mb-3 opacity-80" />
              <p className="text-3xl font-bold">{safetyMeetings.filter(m => m.subcontractors_required && m.subcontractors_required.length > 0).length}</p>
              <p className="text-orange-100">Safety w/ Subs</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setNewMeeting({ ...newMeeting, type: 'subcontractor', title: 'Subcontractor Coordination Meeting' });
                  setShowNewMeetingModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-cyan-100 text-cyan-700 rounded-lg hover:bg-cyan-200"
              >
                <Building2 className="w-5 h-5" />
                New Subcontractor Meeting
              </button>
              <button
                onClick={() => {
                  setNewMeeting({ ...newMeeting, type: 'toolbox_talk', title: 'All-Hands Safety Toolbox Talk' });
                  setShowNewMeetingModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200"
              >
                <HardHat className="w-5 h-5" />
                All-Hands Safety Meeting
              </button>
            </div>
          </div>

          {/* Active Subcontractors */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">Active Subcontractors</h3>
              <p className="text-sm text-gray-500">Select subcontractors to invite to meetings</p>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {sampleSubcontractors.map(sub => (
                  <div key={sub.id} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-cyan-100 rounded-full flex items-center justify-center text-cyan-600 font-medium">
                        {sub.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 truncate">{sub.name}</h4>
                        <p className="text-sm text-gray-500 truncate">{sub.company}</p>
                        <span className="inline-block px-2 py-0.5 bg-cyan-100 text-cyan-700 rounded text-xs mt-1">
                          {sub.trade}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <a href={`mailto:${sub.email}`} className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50">
                        <Mail className="w-3 h-3" />
                        Email
                      </a>
                      <a href={`tel:${sub.phone}`} className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50">
                        <Phone className="w-3 h-3" />
                        Call
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Subcontractor Meetings List */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">Subcontractor Meeting History</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {subcontractorMeetings.length > 0 ? (
                subcontractorMeetings.map(meeting => (
                  <div
                    key={meeting.id}
                    onClick={() => { setSelectedMeeting(meeting); setShowMeetingDetailModal(true); }}
                    className="p-5 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-cyan-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">{meeting.title}</h4>
                            <p className="text-sm text-gray-500">
                              {new Date(meeting.date).toLocaleDateString()} • {meeting.start_time}
                            </p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[meeting.status]}`}>
                            {meeting.status}
                          </span>
                        </div>
                        {meeting.subcontractors_required && meeting.subcontractors_required.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {meeting.subcontractors_required.slice(0, 4).map(subId => {
                              const sub = getSubcontractorById(subId);
                              return sub ? (
                                <span key={subId} className="px-2 py-0.5 bg-cyan-100 text-cyan-700 rounded text-xs">
                                  {sub.company}
                                </span>
                              ) : null;
                            })}
                            {meeting.subcontractors_required.length > 4 && (
                              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                                +{meeting.subcontractors_required.length - 4} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center">
                  <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Subcontractor Meetings</h3>
                  <p className="text-gray-500 mb-4">Schedule your first subcontractor coordination meeting</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* OSHA Reference Tab */}
      {activeTab === 'osha' && (
        <div className="space-y-6">
          {/* OSHA Header */}
          <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-xl p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                <BookOpen className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">OSHA Construction Standards</h2>
                <p className="text-red-100">Quick reference guide for 29 CFR 1926 - Safety and Health Regulations for Construction</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 mt-4">
              <a
                href="https://www.osha.gov/laws-regs/regulations/standardnumber/1926"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Full OSHA 1926 Standards
              </a>
              <a
                href="https://www.osha.gov/construction"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                OSHA Construction Portal
              </a>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search OSHA standards..."
                    value={oshaSearchTerm}
                    onChange={(e) => setOshaSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <select
                value={oshaCategory}
                onChange={(e) => setOshaCategory(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                {oshaCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* OSHA Standards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredOshaStandards.map(standard => (
              <div key={standard.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-6 h-6 text-red-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs font-medium">
                            {standard.number}
                          </span>
                          <h3 className="font-semibold text-gray-900 mt-1">{standard.title}</h3>
                        </div>
                        <a
                          href={standard.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <ExternalLink className="w-5 h-5" />
                        </a>
                      </div>
                      <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs mt-2">
                        {standard.category}
                      </span>
                      <p className="text-sm text-gray-600 mt-2">{standard.description}</p>
                      {standard.common_violations && standard.common_violations.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <p className="text-xs font-medium text-gray-500 mb-2">Common Violations:</p>
                          <ul className="space-y-1">
                            {standard.common_violations.map((violation, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                                <AlertCircle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                                {violation}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar Tab */}
      {activeTab === 'calendar' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            {/* Calendar Header */}
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h2 className="text-lg font-semibold text-gray-900">
                  {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h2>
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
              <button
                onClick={() => setCurrentMonth(new Date())}
                className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
              >
                Today
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="p-5">
              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Days */}
              <div className="grid grid-cols-7 gap-1">
                {(() => {
                  const { daysInMonth, startingDay } = getDaysInMonth(currentMonth);
                  const days = [];
                  
                  for (let i = 0; i < startingDay; i++) {
                    days.push(<div key={`empty-${i}`} className="h-24 bg-gray-50 rounded-lg" />);
                  }
                  
                  for (let day = 1; day <= daysInMonth; day++) {
                    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const dayMeetings = getMeetingsForDate(dateStr);
                    const isToday = dateStr === new Date().toISOString().split('T')[0];
                    
                    days.push(
                      <div
                        key={day}
                        className={`h-24 p-1 rounded-lg border ${
                          isToday ? 'border-blue-500 bg-blue-50' : 'border-gray-100 bg-white hover:bg-gray-50'
                        } overflow-hidden`}
                      >
                        <div className={`text-sm font-medium mb-1 ${isToday ? 'text-blue-600' : 'text-gray-900'}`}>
                          {day}
                        </div>
                        <div className="space-y-0.5 overflow-y-auto max-h-16">
                          {dayMeetings.slice(0, 3).map(meeting => (
                            <div
                              key={meeting.id}
                              onClick={() => { setSelectedMeeting(meeting); setShowMeetingDetailModal(true); }}
                              className={`text-xs px-1.5 py-0.5 rounded truncate cursor-pointer ${typeColors[meeting.type]}`}
                            >
                              {meeting.start_time} {meeting.title}
                            </div>
                          ))}
                          {dayMeetings.length > 3 && (
                            <div className="text-xs text-gray-500 px-1">
                              +{dayMeetings.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }
                  
                  return days;
                })()}
              </div>
            </div>

            {/* Legend */}
            <div className="px-5 pb-5">
              <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
                {Object.entries(typeColors).map(([type, color]) => (
                  <div key={type} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded ${color.split(' ')[0]}`} />
                    <span className="text-xs text-gray-600 capitalize">{type.replace('_', ' ')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Meeting Modal */}
      {showNewMeetingModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-900">Schedule New Meeting</h2>
              <button onClick={() => { setShowNewMeetingModal(false); resetNewMeetingForm(); }} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateMeeting} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Title *</label>
                  <input
                    type="text"
                    value={newMeeting.title}
                    onChange={(e) => setNewMeeting({ ...newMeeting, title: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Weekly Project Meeting"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Project *</label>
                  <select
                    value={newMeeting.job_id}
                    onChange={(e) => setNewMeeting({ ...newMeeting, job_id: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Project</option>
                    {jobs.map(job => (
                      <option key={job.id} value={job.id}>{job.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Type *</label>
                  <select
                    value={newMeeting.type}
                    onChange={(e) => setNewMeeting({ ...newMeeting, type: e.target.value as Meeting['type'] })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="project">Project Meeting</option>
                    <option value="safety">Safety Meeting</option>
                    <option value="toolbox_talk">Toolbox Talk</option>
                    <option value="client">Client Meeting</option>
                    <option value="subcontractor">Subcontractor Meeting</option>
                    <option value="inspection">Inspection</option>
                    <option value="kickoff">Project Kickoff</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={newMeeting.date}
                    onChange={(e) => setNewMeeting({ ...newMeeting, date: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Recurring</label>
                  <select
                    value={newMeeting.recurring}
                    onChange={(e) => setNewMeeting({ ...newMeeting, recurring: e.target.value as Meeting['recurring'] })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="none">One-time</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
                  <input
                    type="time"
                    value={newMeeting.start_time}
                    onChange={(e) => setNewMeeting({ ...newMeeting, start_time: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time *</label>
                  <input
                    type="time"
                    value={newMeeting.end_time}
                    onChange={(e) => setNewMeeting({ ...newMeeting, end_time: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location Type</label>
                  <select
                    value={newMeeting.location_type}
                    onChange={(e) => setNewMeeting({ ...newMeeting, location_type: e.target.value as Meeting['location_type'] })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="onsite">On-site</option>
                    <option value="office">Office</option>
                    <option value="virtual">Virtual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                  <input
                    type="text"
                    value={newMeeting.location}
                    onChange={(e) => setNewMeeting({ ...newMeeting, location: e.target.value })}
                    required
                    placeholder={newMeeting.location_type === 'virtual' ? 'Zoom/Teams link' : 'Room or area'}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={newMeeting.description}
                    onChange={(e) => setNewMeeting({ ...newMeeting, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Meeting purpose and objectives..."
                  />
                </div>

                {/* Subcontractor Selection */}
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Invite Subcontractors</label>
                  <div className="flex flex-wrap gap-2 p-3 border border-gray-200 rounded-lg max-h-40 overflow-y-auto">
                    {sampleSubcontractors.map(sub => (
                      <label key={sub.id} className="flex items-center gap-2 cursor-pointer p-2 bg-gray-50 rounded-lg hover:bg-gray-100">
                        <input
                          type="checkbox"
                          checked={newMeeting.subcontractors_required.includes(sub.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNewMeeting({ ...newMeeting, subcontractors_required: [...newMeeting.subcontractors_required, sub.id] });
                            } else {
                              setNewMeeting({ ...newMeeting, subcontractors_required: newMeeting.subcontractors_required.filter(id => id !== sub.id) });
                            }
                          }}
                          className="rounded text-blue-600"
                        />
                        <div>
                          <span className="text-sm text-gray-900">{sub.name}</span>
                          <span className="text-xs text-gray-500 ml-1">({sub.company})</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {(newMeeting.type === 'safety' || newMeeting.type === 'toolbox_talk') && (
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Safety Topics</label>
                    <div className="flex flex-wrap gap-2 p-3 border border-gray-200 rounded-lg max-h-32 overflow-y-auto">
                      {safetyTopics.slice(0, 12).map((topic, i) => (
                        <label key={i} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newMeeting.safety_topics.includes(topic)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setNewMeeting({ ...newMeeting, safety_topics: [...newMeeting.safety_topics, topic] });
                              } else {
                                setNewMeeting({ ...newMeeting, safety_topics: newMeeting.safety_topics.filter(t => t !== topic) });
                              }
                            }}
                            className="rounded text-blue-600"
                          />
                          <span className="text-sm text-gray-700">{topic}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowNewMeetingModal(false); resetNewMeetingForm(); }}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Schedule Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Meeting Detail Modal */}
      {showMeetingDetailModal && selectedMeeting && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${typeColors[selectedMeeting.type].split(' ')[0]}`}>
                  {typeIcons[selectedMeeting.type]}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedMeeting.title}</h2>
                  <p className="text-sm text-gray-500">{getJobTitle(selectedMeeting.job_id)}</p>
                </div>
              </div>
              <button onClick={() => { setShowMeetingDetailModal(false); setSelectedMeeting(null); }} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status and Type */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${typeColors[selectedMeeting.type]}`}>
                  {selectedMeeting.type.replace('_', ' ')}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[selectedMeeting.status]}`}>
                  {selectedMeeting.status.replace('_', ' ')}
                </span>
                {selectedMeeting.recurring !== 'none' && (
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                    Recurring {selectedMeeting.recurring}
                  </span>
                )}
              </div>

              {/* Date, Time, Location */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="font-medium text-gray-900">{new Date(selectedMeeting.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Time</p>
                    <p className="font-medium text-gray-900">{selectedMeeting.start_time} - {selectedMeeting.end_time}</p>
                  </div>
                </div>
                <div className="col-span-2 flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  {selectedMeeting.location_type === 'virtual' ? <Video className="w-5 h-5 text-gray-400" /> : <MapPin className="w-5 h-5 text-gray-400" />}
                  <div>
                    <p className="text-sm text-gray-500">Location ({selectedMeeting.location_type})</p>
                    <p className="font-medium text-gray-900">{selectedMeeting.location}</p>
                  </div>
                </div>
              </div>

              {/* Required Subcontractors */}
              {selectedMeeting.subcontractors_required && selectedMeeting.subcontractors_required.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Required Subcontractors</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedMeeting.subcontractors_required.map(subId => {
                      const sub = getSubcontractorById(subId);
                      return sub ? (
                        <div key={subId} className="flex items-center gap-2 px-3 py-2 bg-cyan-50 rounded-lg">
                          <div className="w-6 h-6 bg-cyan-100 rounded-full flex items-center justify-center text-cyan-600 text-xs font-medium">
                            {sub.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{sub.name}</p>
                            <p className="text-xs text-gray-500">{sub.company} - {sub.trade}</p>
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              {/* Attendees */}
              {selectedMeeting.attendees && selectedMeeting.attendees.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Attendees ({selectedMeeting.attendees.length})</h3>
                  <div className="space-y-2">
                    {selectedMeeting.attendees.map(attendee => (
                      <div key={attendee.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium text-sm ${
                            attendee.type === 'subcontractor' ? 'bg-cyan-100 text-cyan-600' : 
                            attendee.type === 'client' ? 'bg-purple-100 text-purple-600' : 
                            'bg-blue-100 text-blue-600'
                          }`}>
                            {attendee.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{attendee.name}</p>
                            <p className="text-sm text-gray-500">
                              {attendee.role}
                              {attendee.company && <span className="text-cyan-600"> • {attendee.company}</span>}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-xs ${
                            attendee.type === 'subcontractor' ? 'bg-cyan-100 text-cyan-700' : 
                            attendee.type === 'client' ? 'bg-purple-100 text-purple-700' : 
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {attendee.type}
                          </span>
                          {selectedMeeting.status === 'completed' && (
                            <span className={`flex items-center gap-1 text-sm ${attendee.present ? 'text-green-600' : 'text-gray-400'}`}>
                              {attendee.present ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedMeeting.notes && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Meeting Notes</h3>
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <p className="text-gray-700">{selectedMeeting.notes}</p>
                  </div>
                </div>
              )}

              {/* Action Items */}
              {selectedMeeting.action_items && selectedMeeting.action_items.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Action Items</h3>
                  <div className="space-y-2">
                    {selectedMeeting.action_items.map((item, i) => (
                      <div key={i} className={`flex items-start gap-3 p-3 rounded-lg ${item.completed ? 'bg-green-50' : 'bg-gray-50'}`}>
                        {item.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className={`font-medium ${item.completed ? 'text-green-800 line-through' : 'text-gray-900'}`}>
                            {item.task}
                          </p>
                          <p className="text-sm text-gray-500">
                            Assigned to: {item.assignee} • Due: {new Date(item.due_date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                {selectedMeeting.status === 'scheduled' && (
                  <>
                    <button
                      onClick={() => handleUpdateMeetingStatus(selectedMeeting.id, 'in_progress')}
                      className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                    >
                      Start Meeting
                    </button>
                    <button
                      onClick={() => handleUpdateMeetingStatus(selectedMeeting.id, 'cancelled')}
                      className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </>
                )}
                {selectedMeeting.status === 'in_progress' && (
                  <button
                    onClick={() => handleUpdateMeetingStatus(selectedMeeting.id, 'completed')}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Complete Meeting
                  </button>
                )}
                <button
                  onClick={() => handleDeleteMeeting(selectedMeeting.id)}
                  className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MeetingsSection;
