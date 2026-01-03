import React, { useState, useEffect } from 'react';
import { XIcon, BriefcaseIcon, CheckIcon, SearchIcon } from '@/components/icons/Icons';
import { supabase } from '@/lib/supabase';
import { TeamMember, Job } from '@/types';

interface AssignJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamMember: TeamMember;
  ownerId: string;
  onAssignmentChanged: () => void;
}

const AssignJobModal: React.FC<AssignJobModalProps> = ({
  isOpen,
  onClose,
  teamMember,
  ownerId,
  onAssignmentChanged,
}) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [assignedJobIds, setAssignedJobIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchJobsAndAssignments();
    }
  }, [isOpen, teamMember.id]);

  const fetchJobsAndAssignments = async () => {
    setLoading(true);
    try {
      // Fetch all jobs for the owner
      const { data: jobsData, error: jobsError } = await supabase
        .from('jobs')
        .select('*')
        .eq('user_id', ownerId)
        .order('created_at', { ascending: false });

      if (jobsError) throw jobsError;
      setJobs(jobsData || []);

      // Fetch current assignments for this team member
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('team_job_assignments')
        .select('job_id')
        .eq('team_member_id', teamMember.id);

      if (assignmentsError) throw assignmentsError;
      
      const assignedIds = new Set(assignmentsData?.map(a => a.job_id) || []);
      setAssignedJobIds(assignedIds);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleJobAssignment = async (jobId: string) => {
    setSaving(true);
    try {
      if (assignedJobIds.has(jobId)) {
        // Remove assignment
        const { error } = await supabase
          .from('team_job_assignments')
          .delete()
          .eq('team_member_id', teamMember.id)
          .eq('job_id', jobId);

        if (error) throw error;
        
        setAssignedJobIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(jobId);
          return newSet;
        });
      } else {
        // Add assignment
        const { error } = await supabase
          .from('team_job_assignments')
          .insert({
            team_member_id: teamMember.id,
            job_id: jobId,
            assigned_by: ownerId,
          });

        if (error) throw error;
        
        setAssignedJobIds(prev => new Set([...prev, jobId]));
      }

      onAssignmentChanged();
    } catch (err) {
      console.error('Error toggling assignment:', err);
    } finally {
      setSaving(false);
    }
  };

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <BriefcaseIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Assign Jobs</h2>
              <p className="text-sm text-gray-500">
                Select jobs for {teamMember.full_name || teamMember.email}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jobs..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Jobs List */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              {searchQuery ? 'No jobs match your search' : 'No jobs available'}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredJobs.map((job) => {
                const isAssigned = assignedJobIds.has(job.id);
                return (
                  <button
                    key={job.id}
                    onClick={() => toggleJobAssignment(job.id)}
                    disabled={saving}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                      isAssigned
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        isAssigned ? 'bg-blue-500 text-white' : 'bg-gray-200'
                      }`}>
                        {isAssigned && <CheckIcon className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className={`font-semibold truncate ${isAssigned ? 'text-blue-700' : 'text-gray-900'}`}>
                            {job.title}
                          </h3>
                          <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                            job.status === 'active' ? 'bg-green-100 text-green-700' :
                            job.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                            job.status === 'disputed' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {job.status}
                          </span>
                        </div>
                        <p className={`text-sm truncate ${isAssigned ? 'text-blue-600' : 'text-gray-500'}`}>
                          {job.client_name} • {job.address}, {job.city}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              {assignedJobIds.size} job{assignedJobIds.size !== 1 ? 's' : ''} assigned
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignJobModal;
