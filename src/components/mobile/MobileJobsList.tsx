import React, { useState, useCallback, useRef } from 'react';
import { Job } from '@/types';
import { SearchIcon, FilterIcon, PlusIcon, ChevronDownIcon, RefreshIcon } from '@/components/icons/Icons';
import MobileJobCard from './MobileJobCard';
import { usePullToRefresh } from '@/hooks/useSwipeGesture';

interface MobileJobsListProps {
  jobs: Job[];
  onNewJob: () => void;
  onViewJob: (job: Job) => void;
  onAddProof: (job: Job) => void;
  onShareJob?: (job: Job) => void;
  onRefresh?: () => Promise<void>;
}

const MobileJobsList: React.FC<MobileJobsListProps> = ({
  jobs,
  onNewJob,
  onViewJob,
  onAddProof,
  onShareJob,
  onRefresh
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Pull to refresh
  const { pullDistance, isRefreshing, canRefresh, handlers: pullHandlers } = usePullToRefresh({
    onRefresh: onRefresh || (async () => {}),
    threshold: 80,
    maxPull: 120,
  });

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const scrollTop = scrollRef.current?.scrollTop || 0;
    pullHandlers.onTouchStart(e.nativeEvent as unknown as TouchEvent, scrollTop);
  }, [pullHandlers]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    pullHandlers.onTouchMove(e.nativeEvent as unknown as TouchEvent);
  }, [pullHandlers]);

  const handleTouchEnd = useCallback(() => {
    pullHandlers.onTouchEnd();
  }, [pullHandlers]);

  const filteredJobs = jobs
    .filter((job) => {
      const matchesSearch = 
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.city.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const statusCounts = {
    all: jobs.length,
    active: jobs.filter(j => j.status === 'active').length,
    completed: jobs.filter(j => j.status === 'completed').length,
    disputed: jobs.filter(j => j.status === 'disputed').length,
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Pull to Refresh Indicator */}
      {pullDistance > 0 && (
        <div 
          className="absolute top-0 left-0 right-0 flex items-center justify-center z-10 bg-gray-50"
          style={{ height: pullDistance }}
        >
          <div className={`transition-transform ${canRefresh ? 'scale-110' : 'scale-100'}`}>
            <RefreshIcon 
              className={`w-6 h-6 text-emerald-600 ${isRefreshing ? 'animate-spin' : ''}`}
              style={{ transform: `rotate(${pullDistance * 2}deg)` }}
            />
          </div>
        </div>
      )}

      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-100 px-4 pt-4 pb-3 safe-area-top">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Jobs</h1>
            <p className="text-gray-500 text-sm">{jobs.length} total jobs</p>
          </div>
          <button
            onClick={onNewJob}
            className="w-12 h-12 bg-emerald-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 active:scale-95 transition-transform touch-target"
          >
            <PlusIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search jobs..."
            className="w-full pl-12 pr-4 py-3.5 bg-gray-100 border border-transparent rounded-xl focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all text-base"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
              showFilters || statusFilter !== 'all' ? 'bg-emerald-100 text-emerald-600' : 'text-gray-400'
            }`}
          >
            <FilterIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Pills */}
        {showFilters && (
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
            {[
              { value: 'all', label: 'All' },
              { value: 'active', label: 'Active' },
              { value: 'completed', label: 'Completed' },
              { value: 'disputed', label: 'Disputed' },
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => setStatusFilter(filter.value)}
                className={`flex-shrink-0 px-4 py-2.5 rounded-full text-sm font-medium transition-all active:scale-95 touch-target ${
                  statusFilter === filter.value
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {filter.label}
                <span className={`ml-1.5 ${statusFilter === filter.value ? 'text-emerald-100' : 'text-gray-400'}`}>
                  {statusCounts[filter.value as keyof typeof statusCounts]}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Jobs List */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 pt-4 pb-24"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ transform: `translateY(${pullDistance}px)` }}
      >
        {filteredJobs.length > 0 ? (
          <div className="space-y-1">
            {/* Swipe hint for first-time users */}
            {filteredJobs.length > 0 && (
              <p className="text-center text-gray-400 text-xs mb-3">
                Swipe right to add proof, left to archive
              </p>
            )}
            
            {filteredJobs.map((job) => (
              <MobileJobCard
                key={job.id}
                job={job}
                onView={onViewJob}
                onAddProof={onAddProof}
                onShare={onShareJob}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FilterIcon className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No jobs found</h3>
            <p className="text-gray-500 text-center mb-6 px-8">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your search or filters.'
                : 'Create your first job to get started.'}
            </p>
            {!searchQuery && statusFilter === 'all' && (
              <button
                onClick={onNewJob}
                className="px-6 py-3.5 bg-emerald-500 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/30 active:scale-95 transition-transform touch-target"
              >
                Create Your First Job
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileJobsList;
