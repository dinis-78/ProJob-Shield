import React, { useState, useEffect } from 'react';
import {
  BellIcon,
  CheckIcon,
  XIcon,
  AlertIcon,
  CameraIcon,
  MessageIcon,
  CalendarIcon,
  UserIcon,
  SettingsIcon,
  ChevronRightIcon,
  TrashIcon
} from '@/components/icons/Icons';
import { usePushNotifications } from '@/hooks/usePushNotifications';

interface Notification {
  id: string;
  type: 'task' | 'message' | 'approval' | 'alert' | 'reminder' | 'system';
  title: string;
  body: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actor?: {
    name: string;
    avatar?: string;
  };
  jobId?: string;
  jobTitle?: string;
}

interface MobileNotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDelete: (id: string) => void;
  onNotificationClick: (notification: Notification) => void;
}

const MobileNotificationCenter: React.FC<MobileNotificationCenterProps> = ({
  isOpen,
  onClose,
  userId,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDelete,
  onNotificationClick
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
  const [showSettings, setShowSettings] = useState(false);
  
  const {
    isSupported,
    isSubscribed,
    permission,
    loading,
    subscribe,
    unsubscribe,
    sendLocalNotification
  } = usePushNotifications(userId);

  const filteredNotifications = notifications.filter(n => 
    activeTab === 'all' || !n.read
  );

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'task':
        return <CheckIcon className="w-5 h-5" />;
      case 'message':
        return <MessageIcon className="w-5 h-5" />;
      case 'approval':
        return <UserIcon className="w-5 h-5" />;
      case 'alert':
        return <AlertIcon className="w-5 h-5" />;
      case 'reminder':
        return <CalendarIcon className="w-5 h-5" />;
      case 'system':
        return <BellIcon className="w-5 h-5" />;
      default:
        return <BellIcon className="w-5 h-5" />;
    }
  };

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'task':
        return 'bg-emerald-100 text-emerald-600';
      case 'message':
        return 'bg-blue-100 text-blue-600';
      case 'approval':
        return 'bg-purple-100 text-purple-600';
      case 'alert':
        return 'bg-red-100 text-red-600';
      case 'reminder':
        return 'bg-amber-100 text-amber-600';
      case 'system':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const handleSwipeDelete = (id: string) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
    onDelete(id);
  };

  const handleTestNotification = async () => {
    await sendLocalNotification('Test Notification', {
      body: 'This is a test push notification from ProJob Shield',
      tag: 'test-notification'
    });
  };

  if (!isOpen) return null;

  // Settings view
  if (showSettings) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-900">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800 safe-area-top">
          <div className="flex items-center justify-between px-4 py-4">
            <button
              onClick={() => setShowSettings(false)}
              className="w-12 h-12 -ml-2 flex items-center justify-center text-white rounded-xl active:bg-gray-800"
            >
              <XIcon className="w-6 h-6" />
            </button>
            
            <h1 className="text-lg font-semibold text-white">Notification Settings</h1>
            
            <div className="w-12 h-12" />
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Push Notification Status */}
          <div className="bg-gray-800 rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                isSubscribed ? 'bg-emerald-500/20' : 'bg-gray-700'
              }`}>
                <BellIcon className={`w-7 h-7 ${isSubscribed ? 'text-emerald-400' : 'text-gray-400'}`} />
              </div>
              <div className="flex-1">
                <p className="text-white font-semibold text-lg">Push Notifications</p>
                <p className="text-gray-400 text-sm">
                  {!isSupported 
                    ? 'Not supported on this device'
                    : permission === 'denied'
                    ? 'Blocked in browser settings'
                    : isSubscribed 
                    ? 'Enabled' 
                    : 'Disabled'}
                </p>
              </div>
            </div>

            {isSupported && permission !== 'denied' && (
              <button
                onClick={isSubscribed ? unsubscribe : subscribe}
                disabled={loading}
                className={`w-full py-4 font-semibold rounded-xl transition-all active:scale-[0.98] ${
                  isSubscribed
                    ? 'bg-gray-700 text-white'
                    : 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                }`}
              >
                {loading ? 'Processing...' : isSubscribed ? 'Disable Notifications' : 'Enable Notifications'}
              </button>
            )}

            {permission === 'denied' && (
              <p className="text-amber-400 text-sm mt-3">
                To enable notifications, please update your browser settings and allow notifications for this site.
              </p>
            )}
          </div>

          {/* Test Notification */}
          {isSubscribed && (
            <button
              onClick={handleTestNotification}
              className="w-full py-4 bg-gray-800 text-white font-semibold rounded-2xl active:bg-gray-700 transition-all"
            >
              Send Test Notification
            </button>
          )}

          {/* Notification Preferences */}
          <div className="bg-gray-800 rounded-2xl divide-y divide-gray-700">
            <NotificationToggle
              label="Task Updates"
              description="When tasks are assigned or completed"
              defaultChecked={true}
            />
            <NotificationToggle
              label="Messages"
              description="New messages from team members"
              defaultChecked={true}
            />
            <NotificationToggle
              label="Approvals"
              description="Work requiring your approval"
              defaultChecked={true}
            />
            <NotificationToggle
              label="Alerts"
              description="Important alerts and warnings"
              defaultChecked={true}
            />
            <NotificationToggle
              label="Reminders"
              description="Scheduled reminders"
              defaultChecked={true}
            />
          </div>
        </div>
      </div>
    );
  }

  // Main notifications view
  return (
    <div className="fixed inset-0 z-50 bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gray-900/95 backdrop-blur-sm border-b border-gray-800 safe-area-top">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={onClose}
            className="w-12 h-12 -ml-2 flex items-center justify-center text-white rounded-xl active:bg-gray-800"
          >
            <XIcon className="w-6 h-6" />
          </button>
          
          <h1 className="text-lg font-semibold text-white">Notifications</h1>
          
          <button
            onClick={() => setShowSettings(true)}
            className="w-12 h-12 -mr-2 flex items-center justify-center text-white rounded-xl active:bg-gray-800"
          >
            <SettingsIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 px-4 pb-3">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'all'
                ? 'bg-emerald-500 text-white'
                : 'bg-gray-800 text-gray-400'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveTab('unread')}
            className={`flex-1 py-3 rounded-xl font-medium transition-all relative ${
              activeTab === 'unread'
                ? 'bg-emerald-500 text-white'
                : 'bg-gray-800 text-gray-400'
            }`}
          >
            Unread
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mark all as read */}
      {unreadCount > 0 && (
        <div className="px-4 py-3 border-b border-gray-800">
          <button
            onClick={onMarkAllAsRead}
            className="text-emerald-400 text-sm font-medium"
          >
            Mark all as read
          </button>
        </div>
      )}

      {/* Notifications List */}
      <div className="flex-1 overflow-y-auto pb-24">
        {filteredNotifications.length > 0 ? (
          <div className="divide-y divide-gray-800">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => {
                  if (!notification.read) {
                    onMarkAsRead(notification.id);
                  }
                  onNotificationClick(notification);
                }}
                className={`flex items-start gap-4 p-4 active:bg-gray-800/50 transition-colors ${
                  !notification.read ? 'bg-gray-800/30' : ''
                }`}
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                  getNotificationColor(notification.type)
                }`}>
                  {notification.actor?.avatar ? (
                    <img 
                      src={notification.actor.avatar} 
                      alt={notification.actor.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    getNotificationIcon(notification.type)
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-medium ${notification.read ? 'text-gray-300' : 'text-white'}`}>
                      {notification.title}
                    </p>
                    {!notification.read && (
                      <div className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0 mt-2" />
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mt-0.5 line-clamp-2">
                    {notification.body}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-gray-500 text-xs">
                      {formatTime(notification.timestamp)}
                    </span>
                    {notification.jobTitle && (
                      <span className="text-gray-500 text-xs flex items-center gap-1">
                        <div className="w-1 h-1 bg-gray-500 rounded-full" />
                        {notification.jobTitle}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action arrow */}
                <ChevronRightIcon className="w-5 h-5 text-gray-600 flex-shrink-0 mt-1" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <BellIcon className="w-10 h-10 text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              {activeTab === 'unread' ? 'All caught up!' : 'No notifications'}
            </h3>
            <p className="text-gray-400 text-center px-8">
              {activeTab === 'unread' 
                ? 'You have no unread notifications.'
                : 'Notifications will appear here when you receive them.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Notification toggle component
const NotificationToggle: React.FC<{
  label: string;
  description: string;
  defaultChecked?: boolean;
}> = ({ label, description, defaultChecked = false }) => {
  const [checked, setChecked] = useState(defaultChecked);

  return (
    <div className="flex items-center justify-between p-4">
      <div>
        <p className="text-white font-medium">{label}</p>
        <p className="text-gray-400 text-sm">{description}</p>
      </div>
      <button
        onClick={() => {
          setChecked(!checked);
          if ('vibrate' in navigator) {
            navigator.vibrate(10);
          }
        }}
        className={`w-14 h-8 rounded-full transition-colors relative ${
          checked ? 'bg-emerald-500' : 'bg-gray-600'
        }`}
      >
        <div
          className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-transform shadow-md ${
            checked ? 'translate-x-7' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

export default MobileNotificationCenter;
