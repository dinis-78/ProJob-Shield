import React from 'react';
import { useChatContext } from './ChatContext';

interface ChatNotificationBadgeProps {
  jobId?: string;
  size?: 'sm' | 'md' | 'lg';
  showZero?: boolean;
  className?: string;
  animate?: boolean;
}

export const ChatNotificationBadge: React.FC<ChatNotificationBadgeProps> = ({
  jobId,
  size = 'md',
  showZero = false,
  className = '',
  animate = true,
}) => {
  const { totalUnreadCount, unreadByJob } = useChatContext();

  const count = jobId
    ? unreadByJob.find((item) => item.job_id === jobId)?.count || 0
    : totalUnreadCount;

  if (count === 0 && !showZero) return null;

  const sizeClasses = {
    sm: 'w-4 h-4 text-[10px]',
    md: 'w-5 h-5 text-xs',
    lg: 'w-6 h-6 text-sm',
  };

  const displayCount = count > 99 ? '99+' : count.toString();

  return (
    <span
      className={`
        inline-flex items-center justify-center
        ${sizeClasses[size]}
        bg-red-500 text-white font-bold rounded-full
        ${animate && count > 0 ? 'animate-pulse' : ''}
        ${className}
      `}
    >
      {displayCount}
    </span>
  );
};

// Standalone badge component for use outside ChatProvider
export const UnreadBadge: React.FC<{
  count: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ count, size = 'md', className = '' }) => {
  if (count === 0) return null;

  const sizeClasses = {
    sm: 'w-4 h-4 text-[10px]',
    md: 'w-5 h-5 text-xs',
    lg: 'w-6 h-6 text-sm',
  };

  return (
    <span
      className={`
        inline-flex items-center justify-center
        ${sizeClasses[size]}
        bg-red-500 text-white font-bold rounded-full
        ${className}
      `}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
};

export default ChatNotificationBadge;
