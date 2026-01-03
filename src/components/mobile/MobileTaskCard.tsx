import React, { useState, useRef, useCallback } from 'react';
import {
  CheckIcon,
  XIcon,
  ClockIcon,
  LocationIcon,
  CameraIcon,
  UserIcon,
  AlertIcon
} from '@/components/icons/Icons';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'approved' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assignee?: {
    name: string;
    avatar?: string;
  };
  jobTitle?: string;
  location?: string;
  dueDate?: string;
  requiresPhoto?: boolean;
  hasPhoto?: boolean;
  createdAt: string;
}

interface MobileTaskCardProps {
  task: Task;
  onApprove: (task: Task) => void;
  onReject: (task: Task) => void;
  onComplete: (task: Task) => void;
  onAddPhoto: (task: Task) => void;
  onView: (task: Task) => void;
}

const MobileTaskCard: React.FC<MobileTaskCardProps> = ({
  task,
  onApprove,
  onReject,
  onComplete,
  onAddPhoto,
  onView
}) => {
  const [offset, setOffset] = useState(0);
  const [isRevealed, setIsRevealed] = useState<'left' | 'right' | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const startXRef = useRef(0);
  const currentOffsetRef = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);

  const THRESHOLD = 80;
  const MAX_SWIPE = 120;

  const triggerHaptic = useCallback((pattern: number | number[] = 10) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }, []);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (isAnimating) return;
    startXRef.current = e.touches[0].clientX;
    currentOffsetRef.current = offset;
  }, [offset, isAnimating]);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (isAnimating) return;
    const deltaX = e.touches[0].clientX - startXRef.current;
    let newOffset = currentOffsetRef.current + deltaX;

    // Apply resistance at edges
    if (newOffset > MAX_SWIPE) {
      newOffset = MAX_SWIPE + (newOffset - MAX_SWIPE) * 0.2;
    } else if (newOffset < -MAX_SWIPE) {
      newOffset = -MAX_SWIPE + (newOffset + MAX_SWIPE) * 0.2;
    }

    setOffset(newOffset);

    // Haptic feedback at threshold
    if (Math.abs(newOffset) >= THRESHOLD && Math.abs(currentOffsetRef.current) < THRESHOLD) {
      triggerHaptic();
    }
  }, [isAnimating, triggerHaptic]);

  const onTouchEnd = useCallback(() => {
    if (isAnimating) return;

    if (offset > THRESHOLD) {
      // Swipe right - Approve/Complete
      setIsAnimating(true);
      setOffset(MAX_SWIPE);
      triggerHaptic([50, 30, 50]);
      
      setTimeout(() => {
        if (task.status === 'pending' || task.status === 'in_progress') {
          onComplete(task);
        } else {
          onApprove(task);
        }
        setOffset(0);
        setIsAnimating(false);
        setIsRevealed(null);
      }, 300);
    } else if (offset < -THRESHOLD) {
      // Swipe left - Reject/View
      setIsAnimating(true);
      setOffset(-MAX_SWIPE);
      triggerHaptic([50, 30, 50]);
      
      setTimeout(() => {
        onReject(task);
        setOffset(0);
        setIsAnimating(false);
        setIsRevealed(null);
      }, 300);
    } else {
      // Snap back
      setOffset(0);
      setIsRevealed(null);
    }
  }, [offset, isAnimating, task, onComplete, onApprove, onReject, triggerHaptic]);

  const reset = useCallback(() => {
    setOffset(0);
    setIsRevealed(null);
  }, []);

  const priorityColors = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-blue-100 text-blue-600',
    high: 'bg-orange-100 text-orange-600',
    urgent: 'bg-red-100 text-red-600'
  };

  const statusColors = {
    pending: 'bg-amber-100 text-amber-700',
    in_progress: 'bg-blue-100 text-blue-700',
    completed: 'bg-emerald-100 text-emerald-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700'
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed' && task.status !== 'approved';

  return (
    <div className="relative overflow-hidden rounded-2xl mb-3">
      {/* Background Actions */}
      <div className="absolute inset-0 flex">
        {/* Right swipe action (Complete/Approve) */}
        <div 
          className={`flex items-center justify-start pl-5 transition-all duration-200 ${
            offset > 20 ? 'bg-emerald-500' : 'bg-emerald-400'
          }`}
          style={{ width: Math.max(0, offset) + 'px', minWidth: '100px' }}
        >
          <div className={`flex flex-col items-center text-white transition-transform ${
            offset > THRESHOLD ? 'scale-110' : 'scale-100'
          }`}>
            <CheckIcon className="w-7 h-7 mb-1" />
            <span className="text-xs font-semibold">
              {task.status === 'pending' || task.status === 'in_progress' ? 'Complete' : 'Approve'}
            </span>
          </div>
        </div>
        
        {/* Spacer */}
        <div className="flex-1" />
        
        {/* Left swipe action (Reject) */}
        <div 
          className={`flex items-center justify-end pr-5 transition-all duration-200 ${
            offset < -20 ? 'bg-red-500' : 'bg-red-400'
          }`}
          style={{ width: Math.max(0, -offset) + 'px', minWidth: '100px' }}
        >
          <div className={`flex flex-col items-center text-white transition-transform ${
            offset < -THRESHOLD ? 'scale-110' : 'scale-100'
          }`}>
            <XIcon className="w-7 h-7 mb-1" />
            <span className="text-xs font-semibold">Reject</span>
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div
        ref={cardRef}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onClick={() => !isRevealed && offset === 0 && onView(task)}
        className={`relative bg-white border transition-transform touch-pan-y ${
          isAnimating ? 'duration-300' : 'duration-0'
        } ${isOverdue ? 'border-red-200' : 'border-gray-100'}`}
        style={{ 
          transform: `translateX(${offset}px)`,
          borderRadius: '16px'
        }}
      >
        <div className="p-4">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0 pr-3">
              <div className="flex items-center gap-2 mb-1">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityColors[task.priority]}`}>
                  {task.priority}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[task.status]}`}>
                  {task.status.replace('_', ' ')}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 text-base leading-tight">
                {task.title}
              </h3>
              {task.description && (
                <p className="text-gray-500 text-sm mt-1 line-clamp-2">{task.description}</p>
              )}
            </div>
            
            {/* Overdue indicator */}
            {isOverdue && (
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertIcon className="w-5 h-5 text-red-600" />
              </div>
            )}
          </div>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-3">
            {task.jobTitle && (
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                <span className="truncate max-w-[120px]">{task.jobTitle}</span>
              </div>
            )}
            {task.location && (
              <div className="flex items-center gap-1">
                <LocationIcon className="w-3.5 h-3.5" />
                <span className="truncate max-w-[100px]">{task.location}</span>
              </div>
            )}
            {task.dueDate && (
              <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-600 font-medium' : ''}`}>
                <ClockIcon className="w-3.5 h-3.5" />
                <span>{new Date(task.dueDate).toLocaleDateString()}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between">
            {/* Assignee */}
            {task.assignee && (
              <div className="flex items-center gap-2">
                {task.assignee.avatar ? (
                  <img 
                    src={task.assignee.avatar} 
                    alt={task.assignee.name}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
                    <UserIcon className="w-4 h-4 text-gray-500" />
                  </div>
                )}
                <span className="text-sm text-gray-600">{task.assignee.name}</span>
              </div>
            )}

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              {task.requiresPhoto && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic();
                    onAddPhoto(task);
                  }}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors active:scale-95 ${
                    task.hasPhoto 
                      ? 'bg-emerald-100 text-emerald-600' 
                      : 'bg-amber-100 text-amber-600'
                  }`}
                >
                  <CameraIcon className="w-5 h-5" />
                </button>
              )}
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHaptic();
                  onComplete(task);
                }}
                disabled={task.status === 'completed' || task.status === 'approved'}
                className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/30"
              >
                <CheckIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Swipe hint indicator */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gray-200 rounded-r-full opacity-50" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gray-200 rounded-l-full opacity-50" />
      </div>

      {/* Tap to reset overlay */}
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

export default MobileTaskCard;
