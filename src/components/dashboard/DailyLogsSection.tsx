import React, { useState, useEffect } from 'react';
import { Job } from '@/types';
import { supabase } from '@/lib/supabase';
import { 
  Plus, 
  Calendar, 
  Cloud, 
  Sun, 
  CloudRain, 
  CloudSnow, 
  Wind,
  Users,
  Truck,
  Clock,
  FileText,
  ChevronDown,
  ChevronRight,
  Edit2,
  Trash2,
  Camera,
  CheckCircle,
  AlertTriangle,
  Search,
  Filter
} from 'lucide-react';

interface DailyLog {
  id: string;
  job_id: string;
  date: string;
  weather: string;
  temperature?: number;
  work_performed: string;
  crew_count: number;
  crew_names?: string[];
  equipment_used?: string[];
  materials_delivered?: string[];
  visitors?: string[];
  delays?: string;
  safety_incidents?: string;
  notes?: string;
  photos?: string[];
  created_by: string;
  created_at: string;
}

interface DailyLogsSectionProps {
  userId: string;
  jobs: Job[];
}

const weatherOptions = [
  { value: 'sunny', label: 'Sunny', icon: Sun },
  { value: 'cloudy', label: 'Cloudy', icon: Cloud },
  { value: 'rainy', label: 'Rainy', icon: CloudRain },
  { value: 'snowy', label: 'Snowy', icon: CloudSnow },
  { value: 'windy', label: 'Windy', icon: Wind },
];

const DailyLogsSection: React.FC<DailyLogsSectionProps> = ({ userId, jobs }) => {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [editingLog, setEditingLog] = useState<DailyLog | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    job_id: '',
    date: new Date().toISOString().split('T')[0],
    weather: 'sunny',
    temperature: '',
    work_performed: '',
    crew_count: '1',
    crew_names: '',
    equipment_used: '',
    materials_delivered: '',
    visitors: '',
    delays: '',
    safety_incidents: '',
    notes: ''
  });

  useEffect(() => {
    fetchLogs();
  }, [userId]);

  const fetchLogs = async () => {
    try {
      // For demo, use sample data
      const sampleLogs: DailyLog[] = [
        {
          id: '1',
          job_id: jobs[0]?.id || '1',
          date: new Date().toISOString().split('T')[0],
          weather: 'sunny',
          temperature: 72,
          work_performed: 'Completed framing for second floor. Installed roof trusses on east wing. Ran electrical rough-in for bedrooms.',
          crew_count: 8,
          crew_names: ['John Smith', 'Mike Johnson', 'Carlos Rodriguez', 'David Lee'],
          equipment_used: ['Crane', 'Nail guns', 'Circular saws', 'Scaffolding'],
          materials_delivered: ['2x6 lumber (200 pcs)', 'Roof trusses (12)', 'Electrical wire (500ft)'],
          visitors: ['Building Inspector - Passed framing inspection'],
          delays: '',
          safety_incidents: '',
          notes: 'Good progress today. On track for schedule.',
          created_by: userId,
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          job_id: jobs[0]?.id || '1',
          date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
          weather: 'cloudy',
          temperature: 65,
          work_performed: 'Continued wall framing. Installed windows on first floor. Started HVAC ductwork.',
          crew_count: 6,
          crew_names: ['John Smith', 'Mike Johnson', 'Carlos Rodriguez'],
          equipment_used: ['Forklift', 'Nail guns', 'Window installation tools'],
          materials_delivered: ['Windows (8)', 'HVAC ducts'],
          visitors: [],
          delays: 'Minor delay due to late window delivery (2 hours)',
          safety_incidents: '',
          notes: 'Windows arrived late but team made up time.',
          created_by: userId,
          created_at: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: '3',
          job_id: jobs[1]?.id || '2',
          date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
          weather: 'rainy',
          temperature: 58,
          work_performed: 'Interior work only due to rain. Completed drywall installation in living areas. Primed walls.',
          crew_count: 4,
          crew_names: ['David Lee', 'Tom Wilson'],
          equipment_used: ['Drywall lift', 'Spray equipment'],
          materials_delivered: ['Drywall sheets (50)', 'Primer (10 gal)'],
          visitors: [],
          delays: 'Exterior work postponed due to weather',
          safety_incidents: '',
          notes: 'Focused on interior to maintain productivity despite rain.',
          created_by: userId,
          created_at: new Date(Date.now() - 172800000).toISOString()
        }
      ];
      setLogs(sampleLogs);
    } catch (err) {
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newLog: DailyLog = {
      id: Date.now().toString(),
      job_id: formData.job_id,
      date: formData.date,
      weather: formData.weather,
      temperature: formData.temperature ? parseInt(formData.temperature) : undefined,
      work_performed: formData.work_performed,
      crew_count: parseInt(formData.crew_count),
      crew_names: formData.crew_names.split(',').map(n => n.trim()).filter(Boolean),
      equipment_used: formData.equipment_used.split(',').map(e => e.trim()).filter(Boolean),
      materials_delivered: formData.materials_delivered.split(',').map(m => m.trim()).filter(Boolean),
      visitors: formData.visitors.split(',').map(v => v.trim()).filter(Boolean),
      delays: formData.delays,
      safety_incidents: formData.safety_incidents,
      notes: formData.notes,
      created_by: userId,
      created_at: new Date().toISOString()
    };

    if (editingLog) {
      setLogs(logs.map(l => l.id === editingLog.id ? { ...newLog, id: editingLog.id } : l));
      setEditingLog(null);
    } else {
      setLogs([newLog, ...logs]);
    }

    setShowForm(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      job_id: '',
      date: new Date().toISOString().split('T')[0],
      weather: 'sunny',
      temperature: '',
      work_performed: '',
      crew_count: '1',
      crew_names: '',
      equipment_used: '',
      materials_delivered: '',
      visitors: '',
      delays: '',
      safety_incidents: '',
      notes: ''
    });
  };

  const handleEdit = (log: DailyLog) => {
    setEditingLog(log);
    setFormData({
      job_id: log.job_id,
      date: log.date,
      weather: log.weather,
      temperature: log.temperature?.toString() || '',
      work_performed: log.work_performed,
      crew_count: log.crew_count.toString(),
      crew_names: log.crew_names?.join(', ') || '',
      equipment_used: log.equipment_used?.join(', ') || '',
      materials_delivered: log.materials_delivered?.join(', ') || '',
      visitors: log.visitors?.join(', ') || '',
      delays: log.delays || '',
      safety_incidents: log.safety_incidents || '',
      notes: log.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = (logId: string) => {
    if (confirm('Are you sure you want to delete this daily log?')) {
      setLogs(logs.filter(l => l.id !== logId));
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesJob = selectedJob === 'all' || log.job_id === selectedJob;
    const matchesSearch = log.work_performed.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.notes?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesJob && matchesSearch;
  });

  const getJobTitle = (jobId: string) => {
    return jobs.find(j => j.id === jobId)?.title || 'Unknown Project';
  };

  const getWeatherIcon = (weather: string) => {
    const option = weatherOptions.find(w => w.value === weather);
    if (option) {
      const Icon = option.icon;
      return <Icon className="w-5 h-5" />;
    }
    return <Sun className="w-5 h-5" />;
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
          <h1 className="text-2xl font-bold text-gray-900">Daily Logs</h1>
          <p className="text-gray-600">Track daily work activities, crew, and progress</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditingLog(null); resetForm(); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Daily Log
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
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

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {editingLog ? 'Edit Daily Log' : 'New Daily Log'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weather</label>
                  <select
                    value={formData.weather}
                    onChange={(e) => setFormData({ ...formData, weather: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {weatherOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Temperature (°F)</label>
                  <input
                    type="number"
                    value={formData.temperature}
                    onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                    placeholder="72"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Work Performed *</label>
                <textarea
                  value={formData.work_performed}
                  onChange={(e) => setFormData({ ...formData, work_performed: e.target.value })}
                  required
                  rows={3}
                  placeholder="Describe the work completed today..."
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Crew Count *</label>
                  <input
                    type="number"
                    value={formData.crew_count}
                    onChange={(e) => setFormData({ ...formData, crew_count: e.target.value })}
                    required
                    min="1"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Crew Names</label>
                  <input
                    type="text"
                    value={formData.crew_names}
                    onChange={(e) => setFormData({ ...formData, crew_names: e.target.value })}
                    placeholder="John, Mike, Carlos (comma separated)"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Equipment Used</label>
                <input
                  type="text"
                  value={formData.equipment_used}
                  onChange={(e) => setFormData({ ...formData, equipment_used: e.target.value })}
                  placeholder="Crane, Forklift, Nail guns (comma separated)"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Materials Delivered</label>
                <input
                  type="text"
                  value={formData.materials_delivered}
                  onChange={(e) => setFormData({ ...formData, materials_delivered: e.target.value })}
                  placeholder="Lumber, Drywall, Pipes (comma separated)"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Visitors</label>
                <input
                  type="text"
                  value={formData.visitors}
                  onChange={(e) => setFormData({ ...formData, visitors: e.target.value })}
                  placeholder="Inspector, Client, Architect (comma separated)"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delays</label>
                <input
                  type="text"
                  value={formData.delays}
                  onChange={(e) => setFormData({ ...formData, delays: e.target.value })}
                  placeholder="Any delays or issues encountered"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Safety Incidents</label>
                <input
                  type="text"
                  value={formData.safety_incidents}
                  onChange={(e) => setFormData({ ...formData, safety_incidents: e.target.value })}
                  placeholder="Any safety incidents or near-misses"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  placeholder="Any other notes..."
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditingLog(null); }}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingLog ? 'Update Log' : 'Save Log'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Logs List */}
      {filteredLogs.length > 0 ? (
        <div className="space-y-4">
          {filteredLogs.map(log => (
            <div key={log.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div
                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {new Date(log.date).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </h3>
                        <div className="flex items-center gap-1 text-gray-500">
                          {getWeatherIcon(log.weather)}
                          {log.temperature && <span className="text-sm">{log.temperature}°F</span>}
                        </div>
                      </div>
                      <p className="text-sm text-blue-600">{getJobTitle(log.job_id)}</p>
                      <p className="text-gray-600 mt-1 line-clamp-2">{log.work_performed}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-4 text-sm text-gray-500 mr-4">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {log.crew_count}
                      </span>
                      {log.equipment_used && log.equipment_used.length > 0 && (
                        <span className="flex items-center gap-1">
                          <Truck className="w-4 h-4" />
                          {log.equipment_used.length}
                        </span>
                      )}
                    </div>
                    {expandedLog === log.id ? (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {expandedLog === log.id && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {log.crew_names && log.crew_names.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Users className="w-4 h-4" /> Crew Members
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {log.crew_names.map((name, i) => (
                            <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {log.equipment_used && log.equipment_used.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Truck className="w-4 h-4" /> Equipment Used
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {log.equipment_used.map((equip, i) => (
                            <span key={i} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">
                              {equip}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {log.materials_delivered && log.materials_delivered.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Materials Delivered</h4>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {log.materials_delivered.map((mat, i) => (
                            <li key={i} className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              {mat}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {log.visitors && log.visitors.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Visitors</h4>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {log.visitors.map((visitor, i) => (
                            <li key={i}>{visitor}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {log.delays && (
                    <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                      <h4 className="text-sm font-medium text-yellow-800 mb-1 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" /> Delays
                      </h4>
                      <p className="text-sm text-yellow-700">{log.delays}</p>
                    </div>
                  )}

                  {log.safety_incidents && (
                    <div className="mt-4 p-3 bg-red-50 rounded-lg">
                      <h4 className="text-sm font-medium text-red-800 mb-1 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" /> Safety Incidents
                      </h4>
                      <p className="text-sm text-red-700">{log.safety_incidents}</p>
                    </div>
                  )}

                  {log.notes && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-1">Notes</h4>
                      <p className="text-sm text-gray-600">{log.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleEdit(log); }}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" /> Edit
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(log.id); }}
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg"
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
            <FileText className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Daily Logs Yet</h3>
          <p className="text-gray-500 mb-4">Start tracking your daily work activities</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Create First Log
          </button>
        </div>
      )}
    </div>
  );
};

export default DailyLogsSection;
