import React, { useState } from 'react';
import { Job } from '@/types';
import { 
  LocationIcon, 
  CalendarIcon, 
  DollarIcon, 
  CameraIcon, 
  ShareIcon,
  TrashIcon,
  CheckIcon,
  ChevronRightIcon,
  ScaleIcon
} from '@/components/icons/Icons';
import { projectImages } from '@/data/sampleData';
import { useSwipeableItem } from '@/hooks/useSwipeGesture';

interface MobileJobCardProps {
  job: Job;
  onView: (job: Job) => void;
  onAddProof: (job: Job) => void;
  onShare?: (job: Job) => void;
  onArchive?: (job: Job) => void;
}

const MobileJobCard: React.FC<MobileJobCardProps> = ({
  job,
  onView,
  onAddProof,
  onShare,
  onArchive
}) => {
  const [showActions, setShowActions] = useState(false);
  
  const { handlers, offset, isRevealed, reset } = useSwipeableItem({
    leftAction: () => onArchive?.(job),
    rightAction: () => onAddProof(job),
    leftThreshold: 60,
    rightThreshold: 60,
    maxSwipe: 100,
  });

  const statusColors = {
    active: 'bg-emerald-100 text-emerald-700',
    completed: 'bg-blue-100 text-blue-700',
    disputed: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-700',
  };

  const imageIndex = parseInt(job.id) % projectImages.length;
  const isDisputed = job.status === 'disputed';

  return (
    <div className="relative overflow-hidden rounded-2xl mb-3">
      {/* Background Actions */}
      <div className="absolute inset-0 flex">
        {/* Right swipe action (Add Proof) */}
        <div 
          className={`flex items-center justify-start pl-4 bg-emerald-500 transition-opacity ${
            offset > 20 ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ width: '100px' }}
        >
          <div className="flex flex-col items-center text-white">
            <CameraIcon className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Add Proof</span>
          </div>
        </div>
        
        {/* Spacer */}
        <div className="flex-1" />
        
        {/* Left swipe action (Archive) */}
        <div 
          className={`flex items-center justify-end pr-4 bg-gray-500 transition-opacity ${
            offset < -20 ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ width: '100px' }}
        >
          <div className="flex flex-col items-center text-white">
            <CheckIcon className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">Archive</span>
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div
        {...handlers}
        onClick={() => !isRevealed && onView(job)}
        className={`relative bg-white border transition-transform duration-200 ease-out touch-pan-y ${
          isDisputed ? 'border-red-200' : 'border-gray-100'
        }`}
        style={{ 
          transform: `translateX(${offset}px)`,
          borderRadius: '16px'
        }}
      >
        <div className="flex p-4">
          {/* Image */}
          <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
            <img
              src={projectImages[imageIndex]}
              alt={job.title}
              className="w-full h-full object-cover"
            />
            {isDisputed && (
              <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                <ScaleIcon className="w-6 h-6 text-red-600" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 ml-4 min-w-0">
            <div className="flex items-start justify-between mb-1">
              <h3 className="font-semibold text-gray-900 text-base truncate pr-2">
                {job.title}
              </h3>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${statusColors[job.status]}`}>
                {job.status}
              </span>
            </div>

            <p className="text-gray-600 text-sm mb-2 truncate">{job.client_name}</p>

            <div className="flex items-center gap-3 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <LocationIcon className="w-3.5 h-3.5" />
                <span className="truncate max-w-[80px]">{job.city}</span>
              </div>
              {job.contract_amount && (
                <div className="flex items-center gap-1">
                  <DollarIcon className="w-3.5 h-3.5" />
                  <span>${(job.contract_amount / 1000).toFixed(0)}k</span>
                </div>
              )}
            </div>
          </div>

          {/* Arrow indicator */}
          <div className="flex items-center ml-2">
            <ChevronRightIcon className="w-5 h-5 text-gray-300" />
          </div>
        </div>

        {/* Quick Actions Bar */}
        {showActions && (
          <div className="flex border-t border-gray-100 bg-gray-50">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAddProof(job);
              }}
              className="flex-1 flex items-center justify-center gap-2 py-3 text-emerald-600 active:bg-emerald-50 transition-colors touch-target"
            >
              <CameraIcon className="w-5 h-5" />
              <span className="text-sm font-medium">Add Proof</span>
            </button>
            {onShare && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onShare(job);
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3 text-blue-600 active:bg-blue-50 transition-colors border-l border-gray-100 touch-target"
              >
                <ShareIcon className="w-5 h-5" />
                <span className="text-sm font-medium">Share</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tap to reveal actions hint */}
      {isRevealed && (
        <button
          onClick={() => reset()}
          className="absolute inset-0 z-10"
          aria-label="Close actions"
        />
      )}
    </div>
  );
};

export default MobileJobCard;
