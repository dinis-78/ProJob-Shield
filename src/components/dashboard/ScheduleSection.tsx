import React, { useState, useEffect } from 'react';
import { Job, Milestone } from '@/types';
import { 
  Plus, 
  Calendar, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  CheckCircle,
  Circle,
  AlertTriangle,
  Flag,
  Edit2,
  Trash2,
  GanttChart,
  List,
  Filter
} from 'lucide-react';

interface ScheduleTask {
  id: string;
  job_id: string;
  title: string;
  description?: string;
  start_date: string;
  end_date: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'delayed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigned_to?: string;
  dependencies?: string[];
  completion_percentage: number;
  color: string;
}

interface ScheduleSectionProps {
  userId: string;
  jobs: Job[];
}

const priorityColors = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700'
};

const statusColors = {
  not_started: 'bg-gray-400',
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
  delayed: 'bg-red-500'
};

const taskColors = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
];

const ScheduleSection: React.FC<ScheduleSectionProps> = ({ userId, jobs }) => {
  const [tasks, setTasks] = useState<ScheduleTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'timeline' | 'list'>('timeline');
  const [selectedJob, setSelectedJob] = useState<string>('all');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<ScheduleTask | null>(null);

  const [formData, setFormData] = useState({
    job_id: '',
    title: '',
    description: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    priority: 'medium' as const,
    assigned_to: '',
    completion_percentage: '0'
  });

  useEffect(() => {
    fetchTasks();
  }, [userId]);

  const fetchTasks = async () => {
    try {
      const sampleTasks: ScheduleTask[] = [
        {
          id: '1',
          job_id: jobs[0]?.id || '1',
          title: 'Foundation Work',
          description: 'Complete foundation and footings',
          start_date: '2025-12-01',
          end_date: '2025-12-10',
          status: 'completed',
          priority: 'high',
          assigned_to: 'Foundation Crew',
          completion_percentage: 100,
          color: taskColors[0]
        },
        {
          id: '2',
          job_id: jobs[0]?.id || '1',
          title: 'Framing',
          description: 'Wall and roof framing',
          start_date: '2025-12-08',
          end_date: '2025-12-20',
          status: 'in_progress',
          priority: 'high',
          assigned_to: 'Framing Team',
          dependencies: ['1'],
          completion_percentage: 65,
          color: taskColors[1]
        },
        {
          id: '3',
          job_id: jobs[0]?.id || '1',
          title: 'Electrical Rough-In',
          description: 'Run electrical wiring',
          start_date: '2025-12-15',
          end_date: '2025-12-22',
          status: 'in_progress',
          priority: 'medium',
          assigned_to: 'ABC Electric',
          dependencies: ['2'],
          completion_percentage: 30,
          color: taskColors[2]
        },
        {
          id: '4',
          job_id: jobs[0]?.id || '1',
          title: 'Plumbing Rough-In',
          description: 'Install plumbing lines',
          start_date: '2025-12-15',
          end_date: '2025-12-23',
          status: 'in_progress',
          priority: 'medium',
          assigned_to: 'Pro Plumbing',
          dependencies: ['2'],
          completion_percentage: 25,
          color: taskColors[3]
        },
        {
          id: '5',
          job_id: jobs[0]?.id || '1',
          title: 'HVAC Installation',
          description: 'Install ductwork and units',
          start_date: '2025-12-18',
          end_date: '2025-12-28',
          status: 'not_started',
          priority: 'medium',
          assigned_to: 'Cool Air HVAC',
          dependencies: ['2'],
          completion_percentage: 0,
          color: taskColors[4]
        },
        {
          id: '6',
          job_id: jobs[0]?.id || '1',
          title: 'Insulation',
          description: 'Wall and attic insulation',
          start_date: '2025-12-24',
          end_date: '2025-12-28',
          status: 'not_started',
          priority: 'medium',
          dependencies: ['3', '4', '5'],
          completion_percentage: 0,
          color: taskColors[5]
        },
        {
          id: '7',
          job_id: jobs[0]?.id || '1',
          title: 'Drywall',
          description: 'Hang and finish drywall',
          start_date: '2025-12-29',
          end_date: '2026-01-08',
          status: 'not_started',
          priority: 'high',
          assigned_to: 'Drywall Pros',
          dependencies: ['6'],
          completion_percentage: 0,
          color: taskColors[6]
        },
        {
          id: '8',
          job_id: jobs[1]?.id || '2',
          title: 'Kitchen Renovation',
          description: 'Complete kitchen remodel',
          start_date: '2025-12-10',
          end_date: '2025-12-30',
          status: 'in_progress',
          priority: 'high',
          completion_percentage: 45,
          color: taskColors[7]
        }
      ];
      setTasks(sampleTasks);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTask: ScheduleTask = {
      id: Date.now().toString(),
      job_id: formData.job_id,
      title: formData.title,
      description: formData.description,
      start_date: formData.start_date,
      end_date: formData.end_date,
      status: 'not_started',
      priority: formData.priority,
      assigned_to: formData.assigned_to,
      completion_percentage: parseInt(formData.completion_percentage),
      color: taskColors[tasks.length % taskColors.length]
    };

    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? { ...newTask, id: editingTask.id, color: editingTask.color } : t));
    } else {
      setTasks([...tasks, newTask]);
    }

    setShowForm(false);
    setEditingTask(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      job_id: '',
      title: '',
      description: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      priority: 'medium',
      assigned_to: '',
      completion_percentage: '0'
    });
  };

  const handleEdit = (task: ScheduleTask) => {
    setEditingTask(task);
    setFormData({
      job_id: task.job_id,
      title: task.title,
      description: task.description || '',
      start_date: task.start_date,
      end_date: task.end_date,
      priority: task.priority,
      assigned_to: task.assigned_to || '',
      completion_percentage: task.completion_percentage.toString()
    });
    setShowForm(true);
  };

  const handleDelete = (taskId: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      setTasks(tasks.filter(t => t.id !== taskId));
    }
  };

  const updateTaskStatus = (taskId: string, status: ScheduleTask['status']) => {
    setTasks(tasks.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          status,
          completion_percentage: status === 'completed' ? 100 : t.completion_percentage
        };
      }
      return t;
    }));
  };

  const filteredTasks = tasks.filter(task => 
    selectedJob === 'all' || task.job_id === selectedJob
  );

  const getJobTitle = (jobId: string) => {
    return jobs.find(j => j.id === jobId)?.title || 'Unknown Project';
  };

  // Calendar helpers
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + (direction === 'next' ? 1 : -1),
      1
    ));
  };

  // Timeline view helpers
  const getTaskPosition = (task: ScheduleTask) => {
    const startDate = new Date(task.start_date);
    const endDate = new Date(task.end_date);
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    const daysInMonth = getDaysInMonth(currentMonth);

    const effectiveStart = startDate < monthStart ? monthStart : startDate;
    const effectiveEnd = endDate > monthEnd ? monthEnd : endDate;

    const startDay = effectiveStart.getDate();
    const endDay = effectiveEnd.getDate();
    const duration = endDay - startDay + 1;

    const left = ((startDay - 1) / daysInMonth) * 100;
    const width = (duration / daysInMonth) * 100;

    return { left: `${left}%`, width: `${Math.max(width, 3)}%` };
  };

  const isTaskInMonth = (task: ScheduleTask) => {
    const startDate = new Date(task.start_date);
    const endDate = new Date(task.end_date);
    const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

    return startDate <= monthEnd && endDate >= monthStart;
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
          <h1 className="text-2xl font-bold text-gray-900">Schedule</h1>
          <p className="text-gray-600">Plan and track project timelines</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setView('timeline')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                view === 'timeline' ? 'bg-white shadow text-gray-900' : 'text-gray-600'
              }`}
            >
              <GanttChart className="w-4 h-4 inline mr-1" />
              Timeline
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                view === 'list' ? 'bg-white shadow text-gray-900' : 'text-gray-600'
              }`}
            >
              <List className="w-4 h-4 inline mr-1" />
              List
            </button>
          </div>
          <button
            onClick={() => { setShowForm(true); setEditingTask(null); resetForm(); }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-5 h-5" />
            Add Task
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

          {view === 'timeline' && (
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="font-semibold text-gray-900 min-w-[150px] text-center">
                {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <button
                onClick={() => navigateMonth('next')}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">
                {editingTask ? 'Edit Task' : 'New Task'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Task Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="e.g., Foundation Work"
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assigned To</label>
                  <input
                    type="text"
                    value={formData.assigned_to}
                    onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                    placeholder="Team or person"
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditingTask(null); }}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingTask ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Timeline View */}
      {view === 'timeline' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Days Header */}
          <div className="border-b border-gray-100 bg-gray-50">
            <div className="flex">
              <div className="w-64 flex-shrink-0 p-3 border-r border-gray-200 font-medium text-gray-700">
                Task
              </div>
              <div className="flex-1 flex">
                {Array.from({ length: getDaysInMonth(currentMonth) }, (_, i) => (
                  <div
                    key={i}
                    className="flex-1 text-center text-xs text-gray-500 py-2 border-r border-gray-100 last:border-r-0"
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tasks */}
          <div className="divide-y divide-gray-100">
            {filteredTasks.filter(isTaskInMonth).map(task => (
              <div key={task.id} className="flex hover:bg-gray-50">
                <div className="w-64 flex-shrink-0 p-3 border-r border-gray-200">
                  <div className="flex items-start gap-2">
                    <div
                      className="w-3 h-3 rounded-full mt-1 flex-shrink-0"
                      style={{ backgroundColor: task.color }}
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate">{task.title}</p>
                      <p className="text-xs text-gray-500 truncate">{getJobTitle(task.job_id)}</p>
                    </div>
                  </div>
                </div>
                <div className="flex-1 relative h-16 py-2">
                  <div
                    className="absolute top-1/2 -translate-y-1/2 h-8 rounded-lg flex items-center px-2 text-white text-xs font-medium overflow-hidden"
                    style={{
                      ...getTaskPosition(task),
                      backgroundColor: task.color
                    }}
                  >
                    <span className="truncate">{task.completion_percentage}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredTasks.filter(isTaskInMonth).length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No tasks scheduled for this month
            </div>
          )}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="space-y-4">
          {filteredTasks.map(task => (
            <div key={task.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div
                    className="w-4 h-4 rounded-full mt-1"
                    style={{ backgroundColor: task.color }}
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900">{task.title}</h3>
                    <p className="text-sm text-blue-600">{getJobTitle(task.job_id)}</p>
                    {task.description && (
                      <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(task.start_date).toLocaleDateString()} - {new Date(task.end_date).toLocaleDateString()}
                      </span>
                      {task.assigned_to && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {task.assigned_to}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[task.priority]}`}>
                    {task.priority}
                  </span>
                  <select
                    value={task.status}
                    onChange={(e) => updateTaskStatus(task.id, e.target.value as any)}
                    className="text-sm border border-gray-200 rounded-lg px-2 py-1"
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="delayed">Delayed</option>
                  </select>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-600">Progress</span>
                  <span className="font-medium">{task.completion_percentage}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${task.completion_percentage}%`,
                      backgroundColor: task.color
                    }}
                  />
                </div>
              </div>

              <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                <button
                  onClick={() => handleEdit(task)}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <Edit2 className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(task.id)}
                  className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          ))}

          {filteredTasks.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Tasks Scheduled</h3>
              <p className="text-gray-500 mb-4">Start planning your project timeline</p>
              <button
                onClick={() => setShowForm(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add First Task
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ScheduleSection;
