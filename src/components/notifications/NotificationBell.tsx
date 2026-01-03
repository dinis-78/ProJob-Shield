import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { BellIcon, CheckCircleIcon, CameraIcon, DocumentIcon, EyeIcon, AlertIcon } from '@/components/icons/Icons';
import { teamMemberData, contractorImages, homeownerImages, subcontractorImages } from '@/data/sampleData';

interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  job_id?: string;
  read: boolean;
  created_at: string;
  // Enhanced fields
  actor_id?: string;
  actor_name?: string;
  actor_image?: string;
  actor_type?: 'contractor' | 'client' | 'subcontractor' | 'team_member';
}

interface NotificationBellProps {
  userId: string;
}

// Sample notification data with user info
const generateSampleNotifications = (): Notification[] => {
  const now = new Date();
  return [
    {
      id: '1',
      user_id: 'user-1',
      type: 'proof_added',
      title: 'New Proof Added',
      message: 'Added 3 photos to Kitchen Renovation project',
      job_id: '1',
      read: false,
      created_at: new Date(now.getTime() - 1000 * 60 * 15).toISOString(),
      actor_id: 'team-1',
      actor_name: 'Marcus Rodriguez',
      actor_image: teamMemberData[0].image,
      actor_type: 'team_member',
    },
    {
      id: '2',
      user_id: 'user-1',
      type: 'client_view',
      title: 'Client Viewed Portal',
      message: 'Viewed the project portal for Bathroom Remodel',
      job_id: '2',
      read: false,
      created_at: new Date(now.getTime() - 1000 * 60 * 45).toISOString(),
      actor_id: 'client-1',
      actor_name: 'Sarah Johnson',
      actor_image: homeownerImages[1],
      actor_type: 'client',
    },
    {
      id: '3',
      user_id: 'user-1',
      type: 'milestone_completed',
      title: 'Milestone Completed',
      message: 'Marked "Framing Complete" as done on Deck Construction',
      job_id: '3',
      read: false,
      created_at: new Date(now.getTime() - 1000 * 60 * 60 * 2).toISOString(),
      actor_id: 'team-2',
      actor_name: 'David Thompson',
      actor_image: teamMemberData[2].image,
      actor_type: 'team_member',
    },
    {
      id: '4',
      user_id: 'user-1',
      type: 'report_generated',
      title: 'Report Generated',
      message: 'Generated weekly progress report for Roof Replacement',
      job_id: '4',
      read: true,
      created_at: new Date(now.getTime() - 1000 * 60 * 60 * 5).toISOString(),
      actor_id: 'team-3',
      actor_name: 'Jennifer Martinez',
      actor_image: teamMemberData[3].image,
      actor_type: 'team_member',
    },
    {
      id: '5',
      user_id: 'user-1',
      type: 'proof_added',
      title: 'Subcontractor Update',
      message: 'Uploaded electrical inspection photos',
      job_id: '1',
      read: true,
      created_at: new Date(now.getTime() - 1000 * 60 * 60 * 8).toISOString(),
      actor_id: 'sub-1',
      actor_name: 'Mike Thompson',
      actor_image: subcontractorImages[0],
      actor_type: 'subcontractor',
    },
    {
      id: '6',
      user_id: 'user-1',
      type: 'client_view',
      title: 'Client Comment',
      message: 'Left a comment on Kitchen Renovation progress',
      job_id: '1',
      read: true,
      created_at: new Date(now.getTime() - 1000 * 60 * 60 * 24).toISOString(),
      actor_id: 'client-2',
      actor_name: 'John Smith',
      actor_image: homeownerImages[0],
      actor_type: 'client',
    },
    {
      id: '7',
      user_id: 'user-1',
      type: 'job_status',
      title: 'Job Status Update',
      message: 'Changed status of Basement Finishing to "In Progress"',
      job_id: '5',
      read: true,
      created_at: new Date(now.getTime() - 1000 * 60 * 60 * 48).toISOString(),
      actor_id: 'team-1',
      actor_name: 'Sarah Chen',
      actor_image: teamMemberData[1].image,
      actor_type: 'team_member',
    },
  ];
};

const NotificationBell: React.FC<NotificationBellProps> = ({ userId }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchNotifications();
    
    // Subscribe to real-time notifications
    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const newNotification = payload.new as Notification;
          setNotifications((prev) => [newNotification, ...prev]);
          setUnreadCount((prev) => prev + 1);
          
          // Show browser notification if permitted
          if (Notification.permission === 'granted') {
            new Notification(newNotification.title, {
              body: newNotification.message,
              icon: '/favicon.ico',
            });
          }
        }
      )
      .subscribe();

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setNotifications(data || []);
      setUnreadCount(data?.filter((n) => !n.read).length || 0);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      // Use sample data for demo
      const sampleData = generateSampleNotifications();
      setNotifications(sampleData);
      setUnreadCount(sampleData.filter(n => !n.read).length);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId);

      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking notification as read:', err);
      // Still update locally for demo
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  };

  const markAllAsRead = async () => {
    try {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId)
        .eq('read', false);

      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all as read:', err);
      // Still update locally for demo
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'proof_added':
        return <CameraIcon className="w-4 h-4 text-blue-500" />;
      case 'report_generated':
        return <DocumentIcon className="w-4 h-4 text-green-500" />;
      case 'client_view':
        return <EyeIcon className="w-4 h-4 text-purple-500" />;
      case 'milestone_completed':
        return <CheckCircleIcon className="w-4 h-4 text-emerald-500" />;
      case 'job_status':
        return <AlertIcon className="w-4 h-4 text-orange-500" />;
      default:
        return <BellIcon className="w-4 h-4 text-gray-500" />;
    }
  };

  const getActorTypeBadge = (actorType?: string) => {
    switch (actorType) {
      case 'client':
        return <span className="text-[10px] px-1.5 py-0.5 bg-purple-100 text-purple-600 rounded-full">Client</span>;
      case 'subcontractor':
        return <span className="text-[10px] px-1.5 py-0.5 bg-orange-100 text-orange-600 rounded-full">Sub</span>;
      case 'team_member':
        return <span className="text-[10px] px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded-full">Team</span>;
      default:
        return null;
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <BellIcon className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-cyan-50">
            <h3 className="font-bold text-gray-900">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => !notification.read && markAsRead(notification.id)}
                  className={`p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${
                    !notification.read ? 'bg-blue-50/50' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* User Avatar */}
                    <div className="relative flex-shrink-0">
                      {notification.actor_image ? (
                        <img
                          src={notification.actor_image}
                          alt={notification.actor_name || 'User'}
                          className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                          {getNotificationIcon(notification.type)}
                        </div>
                      )}
                      {/* Notification type badge */}
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100">
                        {getNotificationIcon(notification.type)}
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <p className={`font-medium text-gray-900 ${!notification.read ? 'font-semibold' : ''}`}>
                              {notification.actor_name || notification.title}
                            </p>
                            {getActorTypeBadge(notification.actor_type)}
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {notification.message}
                          </p>
                        </div>
                        {!notification.read && (
                          <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2" />
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatTime(notification.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center">
                <BellIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No notifications yet</p>
                <p className="text-sm text-gray-400 mt-1">
                  You'll be notified about job updates and client activity
                </p>
              </div>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-3 border-t border-gray-100 bg-gray-50">
              <button className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium">
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
