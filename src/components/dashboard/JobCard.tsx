import React from 'react';
import { Job } from '@/types';
import { LocationIcon, CalendarIcon, DollarIcon, EyeIcon, CameraIcon, ShareIcon, UserGroupIcon, ScaleIcon, ClockIcon } from '@/components/icons/Icons';
import { projectImages, teamMemberData } from '@/data/sampleData';
import { AlertTriangle, CheckCircle, Clock, Zap } from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  image: string;
  role?: string;
}

interface JobCardProps {
  job: Job;
  onView: (job: Job) => void;
  onAddProof: (job: Job) => void;
  onShare?: (job: Job) => void;
  onAssignTeam?: (job: Job) => void;
  assignedCount?: number;
  assignedMembers?: TeamMember[];
}

const JobCard: React.FC<JobCardProps> = ({ job, onView, onAddProof, onShare, onAssignTeam, assignedCount, assignedMembers }) => {
  // Enhanced status colors matching the brief
  const statusConfig = {
    active: { 
      bg: 'bg-blue-100', 
      text: 'text-blue-700', 
      border: 'border-blue-200',
      label: 'In Progress',
      icon: Clock
    },
    completed: { 
      bg: 'bg-green-100', 
      text: 'text-green-700', 
      border: 'border-green-200',
      label: 'Completed',
      icon: CheckCircle
    },
    disputed: { 
      bg: 'bg-red-100', 
      text: 'text-red-700', 
      border: 'border-red-200',
      label: 'Disputed',
      icon: AlertTriangle
    },
    cancelled: { 
      bg: 'bg-gray-100', 
      text: 'text-gray-700', 
      border: 'border-gray-200',
      label: 'Cancelled',
      icon: Clock
    },
    pending: { 
      bg: 'bg-gray-100', 
      text: 'text-gray-600', 
      border: 'border-gray-200',
      label: 'Pending',
      icon: Clock
    },
  };

  // Priority indicator
  const getPriorityConfig = () => {
    // Mock priority based on deadline proximity
    const deadline = job.end_date ? new Date(job.end_date) : null;
    const now = new Date();
    const daysUntilDeadline = deadline ? Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null;
    
    if (daysUntilDeadline !== null && daysUntilDeadline <= 3) {
      return { color: 'bg-orange-500', label: 'Urgent', show: true };
    }
    if (daysUntilDeadline !== null && daysUntilDeadline <= 7) {
      return { color: 'bg-amber-500', label: 'High', show: true };
    }
    return { color: 'bg-gray-300', label: 'Normal', show: false };
  };

  const priority = getPriorityConfig();
  const status = statusConfig[job.status] || statusConfig.pending;
  const StatusIcon = status.icon;

  const imageIndex = parseInt(job.id) % projectImages.length;
  const isDisputed = job.status === 'disputed';

  // Get assigned team members or use sample data for demo
  const displayMembers = assignedMembers || teamMemberData.slice(0, assignedCount || 3).map(m => ({
    id: m.id,
    name: m.name,
    image: m.image,
    role: m.role,
  }));

  const maxVisibleAvatars = 3;
  const visibleMembers = displayMembers.slice(0, maxVisibleAvatars);
  const remainingCount = displayMembers.length - maxVisibleAvatars;

  return (
    <div className={`bg-white rounded-2xl shadow-sm border overflow-hidden hover:shadow-lg hover:border-gray-200 transition-all duration-300 group ${
      isDisputed ? 'border-red-200 ring-1 ring-red-100' : 'border-gray-100'
    }`}>
      {/* Image */}
      <div className="relative h-36 overflow-hidden">
        <img
          src={projectImages[imageIndex]}
          alt={job.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        {/* Status Badge */}
        <div className={`absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${status.bg} ${status.text} backdrop-blur-sm`}>
          <StatusIcon className="w-3.5 h-3.5" />
          {status.label}
        </div>

        {/* Priority Indicator */}
        {priority.show && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-700">
            <span className={`w-2 h-2 rounded-full ${priority.color}`}></span>
            {priority.label}
          </div>
        )}

        {/* Dispute Warning Overlay */}
        {isDisputed && (
          <div className="absolute bottom-0 left-0 right-0 bg-red-600/90 backdrop-blur-sm px-3 py-2 flex items-center gap-2">
            <ScaleIcon className="w-4 h-4 text-white" />
            <span className="text-white text-xs font-semibold">Dispute Active - Action Required</span>
          </div>
        )}

        {/* Share Button */}
        {onShare && !isDisputed && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onShare(job);
            }}
            className="absolute bottom-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-white transition-colors shadow-sm"
            title="Share with client"
          >
            <ShareIcon className="w-4 h-4 text-gray-700" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-1 group-hover:text-blue-600 transition-colors">{job.title}</h3>
        
        {/* Job Details */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <LocationIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span className="line-clamp-1">{job.city}, {job.state}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <CalendarIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span>{job.start_date ? new Date(job.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Not set'}</span>
          </div>
          {job.contract_amount && (
            <div className="flex items-center gap-2 text-gray-600 text-sm">
              <DollarIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="font-medium">${job.contract_amount.toLocaleString()}</span>
            </div>
          )}
        </div>

        {/* Client Info */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
          <div className="text-sm">
            <span className="text-gray-500">Client: </span>
            <span className="font-medium text-gray-900">{job.client_name}</span>
          </div>
        </div>

        {/* Team Members Avatar Stack */}
        {displayMembers.length > 0 && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {visibleMembers.map((member, index) => (
                  <div
                    key={member.id}
                    className="relative group/avatar"
                    style={{ zIndex: maxVisibleAvatars - index }}
                  >
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-sm hover:scale-110 hover:z-10 transition-transform cursor-pointer"
                    />
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover/avatar:opacity-100 transition-opacity pointer-events-none z-50">
                      {member.name}
                    </div>
                  </div>
                ))}
                {remainingCount > 0 && (
                  <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600">
                    +{remainingCount}
                  </div>
                )}
              </div>
              <span className="text-xs text-gray-500">
                {displayMembers.length} member{displayMembers.length !== 1 ? 's' : ''}
              </span>
            </div>
            {onAssignTeam && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAssignTeam(job);
                }}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                title="Manage team"
              >
                <UserGroupIcon className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onView(job)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 font-medium rounded-xl transition-all duration-200 ${
              isDisputed 
                ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <EyeIcon className="w-4 h-4" />
            View
          </button>
          <button
            onClick={() => onAddProof(job)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-blue-600/20"
          >
            <CameraIcon className="w-4 h-4" />
            Add Proof
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
