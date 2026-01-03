import React, { useState, useEffect } from 'react';
import { Job, TeamMember } from '@/types';
import { SearchIcon, FilterIcon, PlusIcon, ChevronDownIcon } from '@/components/icons/Icons';
import { supabase } from '@/lib/supabase';
import JobCard from './JobCard';
import AssignTeamToJobModal from '@/components/modals/AssignTeamToJobModal';

interface JobsListProps {
  jobs: Job[];
  onNewJob: () => void;
  onViewJob: (job: Job) => void;
  onAddProof: (job: Job) => void;
  onShareJob?: (job: Job) => void;
  userId?: string;
}

const JobsList: React.FC<JobsListProps> = ({ jobs, onNewJob, onViewJob, onAddProof, onShareJob, userId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [jobAssignmentCounts, setJobAssignmentCounts] = useState<Record<string, number>>({});
  const [hasTeamMembers, setHasTeamMembers] = useState(false);

  useEffect(() => {
    if (userId) {
      fetchTeamAssignments();
      checkTeamMembers();
    }
  }, [userId, jobs]);

  const checkTeamMembers = async () => {
    if (!userId) return;
    try {
      const { count, error } = await supabase
        .from('team_members')
        .select('*', { count: 'exact', head: true })
        .eq('owner_id', userId);

      if (!error && count && count > 0) {
        setHasTeamMembers(true);
      }
    } catch (err) {
      console.error('Error checking team members:', err);
    }
  };

  const fetchTeamAssignments = async () => {
    if (!userId) return;
    try {
      const { data, error } = await supabase
        .from('team_job_assignments')
        .select('job_id');

      if (error) throw error;

      const counts: Record<string, number> = {};
      data?.forEach(assignment => {
        counts[assignment.job_id] = (counts[assignment.job_id] || 0) + 1;
      });
      setJobAssignmentCounts(counts);
    } catch (err) {
      console.error('Error fetching team assignments:', err);
    }
  };

  const handleAssignTeam = (job: Job) => {
    setSelectedJob(job);
    setShowAssignModal(true);
  };

  const filteredJobs = jobs
    .filter((job) => {
      const matchesSearch = 
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.city.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'value-high':
          return (b.contract_amount || 0) - (a.contract_amount || 0);
        case 'value-low':
          return (a.contract_amount || 0) - (b.contract_amount || 0);
        default:
          return 0;
      }
    });

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-1">My Jobs</h1>
          <p className="text-gray-600">{jobs.length} total jobs</p>
        </div>
        <button
          onClick={onNewJob}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="w-5 h-5" />
          Create New Job
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search jobs by title, client, or location..."
              className="w-full pl-10 pr-4 py-3 bg-gray-100 border border-transparent rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none w-full lg:w-40 px-4 py-3 bg-gray-100 border border-transparent rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all pr-10"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="disputed">Disputed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none w-full lg:w-44 px-4 py-3 bg-gray-100 border border-transparent rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all pr-10"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="value-high">Highest Value</option>
              <option value="value-low">Lowest Value</option>
            </select>
            <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Jobs Grid */}
      {filteredJobs.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onView={onViewJob}
              onAddProof={onAddProof}
              onShare={onShareJob}
              onAssignTeam={hasTeamMembers && userId ? handleAssignTeam : undefined}
              assignedCount={jobAssignmentCounts[job.id]}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl flex items-center justify-center">
            <svg className="w-10 h-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            {searchQuery || statusFilter !== 'all' ? 'No jobs found' : 'Create your first protected job'}
          </h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            {searchQuery || statusFilter !== 'all'
              ? 'Try adjusting your search or filters to find what you\'re looking for.'
              : 'Start documenting your work with timestamped photos, GPS verification, and professional reports. Protect yourself from disputes.'}
          </p>
          {!searchQuery && statusFilter === 'all' && (
            <button
              onClick={onNewJob}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all shadow-lg hover:shadow-blue-500/25"
            >
              <PlusIcon className="w-5 h-5" />
              Create Your First Job
            </button>
          )}
        </div>
      )}

      {/* Assign Team Modal */}
      {selectedJob && userId && (
        <AssignTeamToJobModal
          isOpen={showAssignModal}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedJob(null);
          }}
          job={selectedJob}
          ownerId={userId}
          onAssignmentChanged={fetchTeamAssignments}
        />
      )}
    </div>
  );
};

export default JobsList;
