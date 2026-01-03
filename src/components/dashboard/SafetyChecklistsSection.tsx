import React, { useState, useEffect } from 'react';
import { Job } from '@/types';
import { 
  Plus, 
  Shield, 
  CheckCircle2, 
  Circle,
  AlertTriangle,
  FileText,
  Calendar,
  User,
  ChevronDown,
  ChevronRight,
  Edit2,
  Trash2,
  Copy,
  Download,
  Clock
} from 'lucide-react';

interface SafetyCheckItem {
  id: string;
  text: string;
  checked: boolean;
  notes?: string;
}

interface SafetyChecklist {
  id: string;
  job_id: string;
  title: string;
  type: 'daily' | 'weekly' | 'pre-task' | 'equipment' | 'incident';
  date: string;
  completed_by?: string;
  status: 'pending' | 'in_progress' | 'completed';
  items: SafetyCheckItem[];
  notes?: string;
  created_at: string;
}

interface SafetyChecklistsSectionProps {
  userId: string;
  jobs: Job[];
}

const checklistTemplates = {
  daily: {
    title: 'Daily Safety Inspection',
    items: [
      'All workers wearing required PPE (hard hats, safety glasses, vests)',
      'First aid kit accessible and fully stocked',
      'Fire extinguishers in place and charged',
      'Walkways and exits clear of obstructions',
      'Scaffolding inspected and secure',
      'Ladders in good condition and properly positioned',
      'Electrical cords and tools inspected for damage',
      'Excavations properly shored/sloped',
      'Fall protection systems in place',
      'Hazardous materials properly stored',
      'Tool and equipment guards in place',
      'Emergency contact numbers posted'
    ]
  },
  weekly: {
    title: 'Weekly Safety Audit',
    items: [
      'Review and update safety documentation',
      'Inspect all safety equipment condition',
      'Check fire suppression systems',
      'Verify emergency exits and lighting',
      'Review incident reports from past week',
      'Conduct toolbox talk with crew',
      'Inspect fall protection equipment',
      'Check respiratory protection equipment',
      'Verify MSDS sheets are current',
      'Inspect electrical systems and GFCIs',
      'Review housekeeping standards',
      'Check signage and barricades'
    ]
  },
  'pre-task': {
    title: 'Pre-Task Safety Analysis',
    items: [
      'Task hazards identified and communicated',
      'Required permits obtained',
      'Workers trained for specific task',
      'Proper tools and equipment available',
      'PPE requirements reviewed',
      'Emergency procedures reviewed',
      'Work area inspected',
      'Weather conditions assessed',
      'Communication plan established',
      'Nearby workers notified'
    ]
  },
  equipment: {
    title: 'Equipment Safety Check',
    items: [
      'Equipment operator certified/trained',
      'Pre-operation inspection completed',
      'Safety devices functioning properly',
      'Fluid levels checked',
      'Tires/tracks in good condition',
      'Lights and signals working',
      'Backup alarms functioning',
      'Fire extinguisher on equipment',
      'Seat belt functional',
      'Load charts available and legible'
    ]
  },
  incident: {
    title: 'Incident Investigation',
    items: [
      'Area secured and documented',
      'Witnesses identified and interviewed',
      'Photos/video taken of scene',
      'Equipment involved inspected',
      'Root cause analysis started',
      'Corrective actions identified',
      'Management notified',
      'OSHA reporting requirements reviewed',
      'Workers compensation forms completed',
      'Follow-up actions scheduled'
    ]
  }
};

const SafetyChecklistsSection: React.FC<SafetyChecklistsSectionProps> = ({ userId, jobs }) => {
  const [checklists, setChecklists] = useState<SafetyChecklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [expandedChecklist, setExpandedChecklist] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<keyof typeof checklistTemplates>('daily');

  const [formData, setFormData] = useState({
    job_id: '',
    title: '',
    type: 'daily' as keyof typeof checklistTemplates,
    date: new Date().toISOString().split('T')[0],
    completed_by: ''
  });

  useEffect(() => {
    fetchChecklists();
  }, [userId]);

  const fetchChecklists = async () => {
    try {
      const sampleChecklists: SafetyChecklist[] = [
        {
          id: '1',
          job_id: jobs[0]?.id || '1',
          title: 'Daily Safety Inspection',
          type: 'daily',
          date: new Date().toISOString().split('T')[0],
          completed_by: 'John Smith',
          status: 'completed',
          items: checklistTemplates.daily.items.map((text, i) => ({
            id: `1-${i}`,
            text,
            checked: true
          })),
          notes: 'All items passed inspection. Reminded crew about proper ladder usage.',
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          job_id: jobs[0]?.id || '1',
          title: 'Pre-Task Safety Analysis - Roof Work',
          type: 'pre-task',
          date: new Date().toISOString().split('T')[0],
          completed_by: 'Mike Johnson',
          status: 'in_progress',
          items: checklistTemplates['pre-task'].items.map((text, i) => ({
            id: `2-${i}`,
            text,
            checked: i < 6
          })),
          created_at: new Date().toISOString()
        },
        {
          id: '3',
          job_id: jobs[0]?.id || '1',
          title: 'Weekly Safety Audit',
          type: 'weekly',
          date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
          completed_by: 'Safety Manager',
          status: 'completed',
          items: checklistTemplates.weekly.items.map((text, i) => ({
            id: `3-${i}`,
            text,
            checked: true,
            notes: i === 4 ? 'One minor incident reported - slip on wet floor, no injury' : undefined
          })),
          notes: 'Overall safety compliance is good. Need to improve housekeeping in storage area.',
          created_at: new Date(Date.now() - 86400000 * 3).toISOString()
        }
      ];
      setChecklists(sampleChecklists);
    } catch (err) {
      console.error('Error fetching checklists:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    const template = checklistTemplates[formData.type];
    const newChecklist: SafetyChecklist = {
      id: Date.now().toString(),
      job_id: formData.job_id,
      title: formData.title || template.title,
      type: formData.type,
      date: formData.date,
      completed_by: formData.completed_by,
      status: 'pending',
      items: template.items.map((text, i) => ({
        id: `${Date.now()}-${i}`,
        text,
        checked: false
      })),
      created_at: new Date().toISOString()
    };

    setChecklists([newChecklist, ...checklists]);
    setShowForm(false);
    setExpandedChecklist(newChecklist.id);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      job_id: '',
      title: '',
      type: 'daily',
      date: new Date().toISOString().split('T')[0],
      completed_by: ''
    });
  };

  const toggleItem = (checklistId: string, itemId: string) => {
    setChecklists(checklists.map(cl => {
      if (cl.id === checklistId) {
        const updatedItems = cl.items.map(item => 
          item.id === itemId ? { ...item, checked: !item.checked } : item
        );
        const allChecked = updatedItems.every(item => item.checked);
        const someChecked = updatedItems.some(item => item.checked);
        return {
          ...cl,
          items: updatedItems,
          status: allChecked ? 'completed' : someChecked ? 'in_progress' : 'pending'
        };
      }
      return cl;
    }));
  };

  const handleDelete = (checklistId: string) => {
    if (confirm('Are you sure you want to delete this checklist?')) {
      setChecklists(checklists.filter(cl => cl.id !== checklistId));
    }
  };

  const duplicateChecklist = (checklist: SafetyChecklist) => {
    const newChecklist: SafetyChecklist = {
      ...checklist,
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
      items: checklist.items.map((item, i) => ({
        ...item,
        id: `${Date.now()}-${i}`,
        checked: false
      })),
      notes: undefined,
      created_at: new Date().toISOString()
    };
    setChecklists([newChecklist, ...checklists]);
  };

  const getCompletionPercentage = (checklist: SafetyChecklist) => {
    const completed = checklist.items.filter(item => item.checked).length;
    return Math.round((completed / checklist.items.length) * 100);
  };

  const getJobTitle = (jobId: string) => {
    return jobs.find(j => j.id === jobId)?.title || 'Unknown Project';
  };

  const filteredChecklists = checklists.filter(cl =>
    selectedJob === 'all' || cl.job_id === selectedJob
  );

  const statusColors = {
    pending: 'bg-gray-100 text-gray-700',
    in_progress: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700'
  };

  const typeColors = {
    daily: 'bg-blue-100 text-blue-700',
    weekly: 'bg-purple-100 text-purple-700',
    'pre-task': 'bg-orange-100 text-orange-700',
    equipment: 'bg-cyan-100 text-cyan-700',
    incident: 'bg-red-100 text-red-700'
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
          <h1 className="text-2xl font-bold text-gray-900">Safety Checklists</h1>
          <p className="text-gray-600">OSHA compliance and safety inspections</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          New Checklist
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {checklists.filter(cl => cl.status === 'completed').length}
              </p>
              <p className="text-sm text-gray-500">Completed</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {checklists.filter(cl => cl.status === 'in_progress').length}
              </p>
              <p className="text-sm text-gray-500">In Progress</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <Circle className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {checklists.filter(cl => cl.status === 'pending').length}
              </p>
              <p className="text-sm text-gray-500">Pending</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{checklists.length}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
        <select
          value={selectedJob}
          onChange={(e) => setSelectedJob(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Projects</option>
          {jobs.map(job => (
            <option key={job.id} value={job.id}>{job.title}</option>
          ))}
        </select>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">New Safety Checklist</h2>
            </div>
            <form onSubmit={handleCreateChecklist} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project *</label>
                <select
                  value={formData.job_id}
                  onChange={(e) => setFormData({ ...formData, job_id: e.target.value })}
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Checklist Type *</label>
                <select
                  value={formData.type}
                  onChange={(e) => {
                    const type = e.target.value as keyof typeof checklistTemplates;
                    setFormData({ 
                      ...formData, 
                      type,
                      title: checklistTemplates[type].title
                    });
                  }}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="daily">Daily Safety Inspection</option>
                  <option value="weekly">Weekly Safety Audit</option>
                  <option value="pre-task">Pre-Task Safety Analysis</option>
                  <option value="equipment">Equipment Safety Check</option>
                  <option value="incident">Incident Investigation</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder={checklistTemplates[formData.type].title}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Completed By</label>
                  <input
                    type="text"
                    value={formData.completed_by}
                    onChange={(e) => setFormData({ ...formData, completed_by: e.target.value })}
                    placeholder="Name"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Template Preview:</p>
                <ul className="text-sm text-gray-600 space-y-1 max-h-32 overflow-y-auto">
                  {checklistTemplates[formData.type].items.slice(0, 5).map((item, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Circle className="w-3 h-3 text-gray-400" />
                      {item}
                    </li>
                  ))}
                  {checklistTemplates[formData.type].items.length > 5 && (
                    <li className="text-gray-400">
                      +{checklistTemplates[formData.type].items.length - 5} more items...
                    </li>
                  )}
                </ul>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create Checklist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Checklists */}
      {filteredChecklists.length > 0 ? (
        <div className="space-y-4">
          {filteredChecklists.map(checklist => (
            <div key={checklist.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div
                className="p-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedChecklist(expandedChecklist === checklist.id ? null : checklist.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Shield className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{checklist.title}</h3>
                      <p className="text-sm text-blue-600">{getJobTitle(checklist.job_id)}</p>
                      <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(checklist.date).toLocaleDateString()}
                        </span>
                        {checklist.completed_by && (
                          <span className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            {checklist.completed_by}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[checklist.type]}`}>
                      {checklist.type.replace('-', ' ')}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[checklist.status]}`}>
                      {getCompletionPercentage(checklist)}%
                    </span>
                    {expandedChecklist === checklist.id ? (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        checklist.status === 'completed' ? 'bg-green-500' :
                        checklist.status === 'in_progress' ? 'bg-yellow-500' : 'bg-gray-300'
                      }`}
                      style={{ width: `${getCompletionPercentage(checklist)}%` }}
                    />
                  </div>
                </div>
              </div>

              {expandedChecklist === checklist.id && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-4">
                  <div className="space-y-2">
                    {checklist.items.map(item => (
                      <div
                        key={item.id}
                        className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                          item.checked ? 'bg-green-50' : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                        onClick={() => toggleItem(checklist.id, item.id)}
                      >
                        {item.checked ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className={`text-sm ${item.checked ? 'text-green-800' : 'text-gray-700'}`}>
                            {item.text}
                          </p>
                          {item.notes && (
                            <p className="text-xs text-gray-500 mt-1">{item.notes}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {checklist.notes && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-800 mb-1">Notes</p>
                      <p className="text-sm text-blue-700">{checklist.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                    <button
                      onClick={(e) => { e.stopPropagation(); duplicateChecklist(checklist); }}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      <Copy className="w-4 h-4" /> Duplicate
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(checklist.id); }}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Safety Checklists</h3>
          <p className="text-gray-500 mb-4">Start tracking safety compliance on your projects</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Create First Checklist
          </button>
        </div>
      )}
    </div>
  );
};

export default SafetyChecklistsSection;
