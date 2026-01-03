import React, { useState, useCallback, useEffect } from 'react';
import { Job } from '@/types';
import {
  HomeIcon,
  BriefcaseIcon,
  CameraIcon,
  BellIcon,
  UserIcon,
  PlusIcon,
  CheckIcon,
  ClockIcon,
  AlertIcon,
  LocationIcon,
  WifiOffIcon,
  RefreshIcon,
  ChartIcon,
  CalendarIcon,
  SearchIcon
} from '@/components/icons/Icons';
import MobileJobsList from './MobileJobsList';
import MobileJobCard from './MobileJobCard';
import MobileProofCapture from './MobileProofCapture';
import MobileQuickCapture from './MobileQuickCapture';
import MobileTaskCard, { Task } from './MobileTaskCard';
import MobileNotificationCenter from './MobileNotificationCenter';
import MobileBarcodeScanner from './MobileBarcodeScanner';
import { useOffline } from '@/hooks/useOffline';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useSwipeGesture, usePullToRefresh } from '@/hooks/useSwipeGesture';
import { InventoryItem, EquipmentUsageLog } from '@/data/inventoryDatabase';

// Barcode Icon
const BarcodeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h2M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
  </svg>
);

interface MobileFieldWorkerAppProps {
  jobs: Job[];
  userId: string;
  userName: string;
  userAvatar?: string;
  onViewJob: (job: Job) => void;
  onNewJob: () => void;
  onShareJob?: (job: Job) => void;
  onRefresh?: () => Promise<void>;
}

// Sample tasks for demonstration
const sampleTasks: Task[] = [
  {
    id: '1',
    title: 'Complete foundation inspection',
    description: 'Inspect and document the foundation work before concrete pour',
    status: 'pending',
    priority: 'high',
    assignee: { name: 'You' },
    jobTitle: 'Johnson Residence',
    location: 'Austin, TX',
    dueDate: new Date(Date.now() + 86400000).toISOString(),
    requiresPhoto: true,
    hasPhoto: false,
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Approve electrical rough-in',
    description: 'Review and approve electrical work in master bedroom',
    status: 'in_progress',
    priority: 'medium',
    assignee: { name: 'Mike Torres' },
    jobTitle: 'Smith Kitchen Remodel',
    location: 'Dallas, TX',
    dueDate: new Date(Date.now() + 172800000).toISOString(),
    requiresPhoto: false,
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: '3',
    title: 'Document material delivery',
    description: 'Take photos of lumber delivery for records',
    status: 'pending',
    priority: 'urgent',
    assignee: { name: 'You' },
    jobTitle: 'Garcia Addition',
    dueDate: new Date(Date.now() - 3600000).toISOString(), // Overdue
    requiresPhoto: true,
    hasPhoto: false,
    createdAt: new Date(Date.now() - 172800000).toISOString()
  }
];

// Sample notifications
const sampleNotifications = [
  {
    id: '1',
    type: 'approval' as const,
    title: 'Work Approval Required',
    body: 'Mike Torres submitted electrical work for approval on Smith Kitchen Remodel',
    timestamp: new Date(Date.now() - 1800000),
    read: false,
    jobTitle: 'Smith Kitchen Remodel'
  },
  {
    id: '2',
    type: 'message' as const,
    title: 'New Message',
    body: 'Sarah Johnson: "When can we schedule the final walkthrough?"',
    timestamp: new Date(Date.now() - 7200000),
    read: false,
    actor: { name: 'Sarah Johnson' },
    jobTitle: 'Johnson Residence'
  },
  {
    id: '3',
    type: 'alert' as const,
    title: 'Weather Alert',
    body: 'Rain expected tomorrow. Consider rescheduling outdoor work.',
    timestamp: new Date(Date.now() - 14400000),
    read: true
  },
  {
    id: '4',
    type: 'task' as const,
    title: 'Task Completed',
    body: 'Foundation inspection marked as complete by Carlos Rivera',
    timestamp: new Date(Date.now() - 86400000),
    read: true,
    jobTitle: 'Garcia Addition'
  }
];

const MobileFieldWorkerApp: React.FC<MobileFieldWorkerAppProps> = ({
  jobs,
  userId,
  userName,
  userAvatar,
  onViewJob,
  onNewJob,
  onShareJob,
  onRefresh
}) => {
  const [activeView, setActiveView] = useState<'home' | 'jobs' | 'tasks' | 'notifications' | 'account'>('home');
  const [showProofCapture, setShowProofCapture] = useState(false);
  const [showQuickCapture, setShowQuickCapture] = useState(false);
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(sampleTasks);
  const [notifications, setNotifications] = useState(sampleNotifications);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [scannedItems, setScannedItems] = useState<{ item: InventoryItem; jobId: string; timestamp: string }[]>([]);

  const { isOnline, pendingCount, isSyncing, syncQueue } = useOffline();
  const { isSubscribed, permission } = usePushNotifications(userId);

  const unreadNotifications = notifications.filter(n => !n.read).length;
  const activeJobs = jobs.filter(j => j.status === 'active');
  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress');
  const overdueTasks = tasks.filter(t => 
    t.dueDate && new Date(t.dueDate) < new Date() && 
    t.status !== 'completed' && t.status !== 'approved'
  );



  // Haptic feedback
  const triggerHaptic = useCallback((pattern: number | number[] = 10) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }, []);

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    triggerHaptic([30, 20, 30]);
    
    if (onRefresh) {
      await onRefresh();
    } else {
      // Simulate refresh
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    setIsRefreshing(false);
  }, [onRefresh, triggerHaptic]);

  // Task handlers
  const handleTaskComplete = useCallback((task: Task) => {
    setTasks(prev => prev.map(t => 
      t.id === task.id ? { ...t, status: 'completed' as const } : t
    ));
    triggerHaptic([50, 30, 50]);
  }, [triggerHaptic]);

  const handleTaskApprove = useCallback((task: Task) => {
    setTasks(prev => prev.map(t => 
      t.id === task.id ? { ...t, status: 'approved' as const } : t
    ));
    triggerHaptic([50, 30, 50]);
  }, [triggerHaptic]);

  const handleTaskReject = useCallback((task: Task) => {
    setTasks(prev => prev.map(t => 
      t.id === task.id ? { ...t, status: 'rejected' as const } : t
    ));
    triggerHaptic([50, 30, 50]);
  }, [triggerHaptic]);

  // Notification handlers
  const handleMarkAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  }, []);

  const handleMarkAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    triggerHaptic();
  }, [triggerHaptic]);

  const handleDeleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // Navigation handler
  const handleNavClick = useCallback((view: typeof activeView) => {
    triggerHaptic();
    setActiveView(view);
  }, [triggerHaptic]);

  // Quick capture handler
  const handleQuickCapture = useCallback(() => {
    triggerHaptic([30, 20, 30]);
    setShowQuickCapture(true);
  }, [triggerHaptic]);

  // Render home dashboard
  const renderHome = () => (
    <div className="flex-1 overflow-y-auto pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-600 to-green-700 px-4 pt-4 pb-8 safe-area-top">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            {userAvatar ? (
              <img src={userAvatar} alt={userName} className="w-12 h-12 rounded-full object-cover border-2 border-white/30" />
            ) : (
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <UserIcon className="w-6 h-6 text-white" />
              </div>
            )}
            <div>
              <p className="text-emerald-100 text-sm">Good morning,</p>
              <h1 className="text-white font-bold text-xl">{userName}</h1>
            </div>
          </div>
          
          <button
            onClick={() => setShowNotifications(true)}
            className="relative w-12 h-12 bg-white/20 rounded-full flex items-center justify-center active:bg-white/30"
          >
            <BellIcon className="w-6 h-6 text-white" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {unreadNotifications}
              </span>
            )}
          </button>
        </div>

        {/* Offline indicator */}
        {!isOnline && (
          <div className="bg-amber-500/20 border border-amber-400/30 rounded-xl p-3 flex items-center gap-3 mb-4">
            <WifiOffIcon className="w-5 h-5 text-amber-300" />
            <span className="text-amber-100 text-sm font-medium">You're offline. Changes will sync when connected.</span>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
            <p className="text-3xl font-bold text-white">{activeJobs.length}</p>
            <p className="text-emerald-100 text-xs mt-1">Active Jobs</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
            <p className="text-3xl font-bold text-white">{pendingTasks.length}</p>
            <p className="text-emerald-100 text-xs mt-1">Pending Tasks</p>
          </div>
          <div className={`backdrop-blur-sm rounded-xl p-3 text-center ${
            overdueTasks.length > 0 ? 'bg-red-500/30' : 'bg-white/10'
          }`}>
            <p className="text-3xl font-bold text-white">{overdueTasks.length}</p>
            <p className={`text-xs mt-1 ${overdueTasks.length > 0 ? 'text-red-200' : 'text-emerald-100'}`}>
              Overdue
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 -mt-4">
        <div className="bg-white rounded-2xl shadow-lg p-4">
          <h2 className="text-gray-900 font-semibold mb-3">Quick Actions</h2>
          <div className="grid grid-cols-5 gap-2">
            <button
              onClick={handleQuickCapture}
              className="flex flex-col items-center gap-2 p-2 rounded-xl bg-emerald-50 active:bg-emerald-100 transition-colors"
            >
              <div className="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center">
                <CameraIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-medium text-gray-700">Capture</span>
            </button>
            
            <button
              onClick={() => setShowBarcodeScanner(true)}
              className="flex flex-col items-center gap-2 p-2 rounded-xl bg-indigo-50 active:bg-indigo-100 transition-colors"
            >
              <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center">
                <BarcodeIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-medium text-gray-700">Scan</span>
            </button>
            
            <button
              onClick={onNewJob}
              className="flex flex-col items-center gap-2 p-2 rounded-xl bg-blue-50 active:bg-blue-100 transition-colors"
            >
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <PlusIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-medium text-gray-700">New Job</span>
            </button>
            
            <button
              onClick={() => setActiveView('tasks')}
              className="flex flex-col items-center gap-2 p-2 rounded-xl bg-purple-50 active:bg-purple-100 transition-colors"
            >
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                <CheckIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-medium text-gray-700">Tasks</span>
            </button>
            
            <button
              onClick={() => setActiveView('jobs')}
              className="flex flex-col items-center gap-2 p-2 rounded-xl bg-orange-50 active:bg-orange-100 transition-colors"
            >
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                <BriefcaseIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-medium text-gray-700">Jobs</span>
            </button>
          </div>
        </div>
      </div>



      {/* Pending Sync */}
      {pendingCount > 0 && (
        <div className="px-4 mt-4">
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <RefreshIcon className={`w-6 h-6 text-blue-600 ${isSyncing ? 'animate-spin' : ''}`} />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-blue-900">{pendingCount} pending upload{pendingCount > 1 ? 's' : ''}</p>
              <p className="text-blue-700 text-sm">{isOnline ? 'Ready to sync' : 'Waiting for connection'}</p>
            </div>
            {isOnline && (
              <button
                onClick={syncQueue}
                disabled={isSyncing}
                className="px-4 py-2 bg-blue-500 text-white font-medium rounded-xl active:bg-blue-600 disabled:opacity-50"
              >
                Sync
              </button>
            )}
          </div>
        </div>
      )}

      {/* Urgent Tasks */}
      {overdueTasks.length > 0 && (
        <div className="px-4 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-gray-900 font-semibold flex items-center gap-2">
              <AlertIcon className="w-5 h-5 text-red-500" />
              Overdue Tasks
            </h2>
          </div>
          <div className="space-y-3">
            {overdueTasks.slice(0, 2).map(task => (
              <MobileTaskCard
                key={task.id}
                task={task}
                onApprove={handleTaskApprove}
                onReject={handleTaskReject}
                onComplete={handleTaskComplete}
                onAddPhoto={(t) => {
                  setSelectedJob(jobs.find(j => j.title === t.jobTitle) || null);
                  setShowQuickCapture(true);
                }}
                onView={() => {}}
              />
            ))}
          </div>
        </div>
      )}

      {/* Recent Jobs */}
      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-gray-900 font-semibold">Recent Jobs</h2>
          <button
            onClick={() => setActiveView('jobs')}
            className="text-emerald-600 text-sm font-medium"
          >
            View All
          </button>
        </div>
        <div className="space-y-3">
          {activeJobs.slice(0, 3).map(job => (
            <MobileJobCard
              key={job.id}
              job={job}
              onView={onViewJob}
              onAddProof={(j) => {
                setSelectedJob(j);
                setShowProofCapture(true);
              }}
              onShare={onShareJob}
            />
          ))}
        </div>
      </div>
    </div>
  );

  // Render tasks view
  const renderTasks = () => (
    <div className="flex-1 overflow-y-auto pb-24">
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 pt-4 pb-3 safe-area-top">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Tasks</h1>
        <p className="text-gray-500 text-sm">{pendingTasks.length} pending tasks</p>
      </div>

      <div className="px-4 pt-4">
        <p className="text-center text-gray-400 text-xs mb-4">
          Swipe right to complete, left to reject
        </p>
        
        {tasks.length > 0 ? (
          <div className="space-y-1">
            {tasks.map(task => (
              <MobileTaskCard
                key={task.id}
                task={task}
                onApprove={handleTaskApprove}
                onReject={handleTaskReject}
                onComplete={handleTaskComplete}
                onAddPhoto={(t) => {
                  setSelectedJob(jobs.find(j => j.title === t.jobTitle) || null);
                  setShowQuickCapture(true);
                }}
                onView={() => {}}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <CheckIcon className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">All caught up!</h3>
            <p className="text-gray-500 text-center">You have no pending tasks.</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-gray-50 flex flex-col lg:hidden">
      {/* Main Content */}
      {activeView === 'home' && renderHome()}
      {activeView === 'jobs' && (
        <MobileJobsList
          jobs={jobs}
          onNewJob={onNewJob}
          onViewJob={onViewJob}
          onAddProof={(job) => {
            setSelectedJob(job);
            setShowProofCapture(true);
          }}
          onShareJob={onShareJob}
          onRefresh={handleRefresh}
        />
      )}
      {activeView === 'tasks' && renderTasks()}
      {activeView === 'notifications' && (
        <MobileNotificationCenter
          isOpen={true}
          onClose={() => setActiveView('home')}
          userId={userId}
          notifications={notifications}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
          onDelete={handleDeleteNotification}
          onNotificationClick={() => {}}
        />
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-gray-200 safe-area-bottom">
        <div className="flex items-center justify-around h-20 px-1">
          {/* Home */}
          <button
            onClick={() => handleNavClick('home')}
            className={`flex flex-col items-center justify-center py-2 px-4 rounded-2xl transition-all min-w-[72px] min-h-[56px] ${
              activeView === 'home' ? 'bg-emerald-50' : 'active:bg-gray-100 active:scale-95'
            }`}
          >
            <HomeIcon className={`w-6 h-6 ${activeView === 'home' ? 'text-emerald-600' : 'text-gray-400'}`} />
            <span className={`text-xs mt-1.5 font-medium ${activeView === 'home' ? 'text-emerald-600' : 'text-gray-500'}`}>
              Home
            </span>
          </button>

          {/* Jobs */}
          <button
            onClick={() => handleNavClick('jobs')}
            className={`flex flex-col items-center justify-center py-2 px-4 rounded-2xl transition-all min-w-[72px] min-h-[56px] ${
              activeView === 'jobs' ? 'bg-emerald-50' : 'active:bg-gray-100 active:scale-95'
            }`}
          >
            <BriefcaseIcon className={`w-6 h-6 ${activeView === 'jobs' ? 'text-emerald-600' : 'text-gray-400'}`} />
            <span className={`text-xs mt-1.5 font-medium ${activeView === 'jobs' ? 'text-emerald-600' : 'text-gray-500'}`}>
              Jobs
            </span>
          </button>

          {/* Quick Capture (Center) */}
          <button
            onClick={handleQuickCapture}
            className="relative -mt-8 flex flex-col items-center justify-center focus:outline-none"
          >
            <div className="absolute w-20 h-20 bg-emerald-500/20 rounded-full animate-pulse" />
            <div className="relative w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-600 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/40 active:scale-95 transition-transform">
              <CameraIcon className="w-8 h-8 text-white" />
            </div>
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[24px] h-6 px-1.5 bg-amber-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg">
                {pendingCount}
              </span>
            )}
            <span className="text-xs text-emerald-600 font-semibold mt-2">Capture</span>
          </button>

          {/* Tasks */}
          <button
            onClick={() => handleNavClick('tasks')}
            className={`flex flex-col items-center justify-center py-2 px-4 rounded-2xl transition-all min-w-[72px] min-h-[56px] relative ${
              activeView === 'tasks' ? 'bg-emerald-50' : 'active:bg-gray-100 active:scale-95'
            }`}
          >
            <CheckIcon className={`w-6 h-6 ${activeView === 'tasks' ? 'text-emerald-600' : 'text-gray-400'}`} />
            {pendingTasks.length > 0 && (
              <span className="absolute top-1 right-3 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {pendingTasks.length}
              </span>
            )}
            <span className={`text-xs mt-1.5 font-medium ${activeView === 'tasks' ? 'text-emerald-600' : 'text-gray-500'}`}>
              Tasks
            </span>
          </button>

          {/* Notifications */}
          <button
            onClick={() => handleNavClick('notifications')}
            className={`flex flex-col items-center justify-center py-2 px-4 rounded-2xl transition-all min-w-[72px] min-h-[56px] relative ${
              activeView === 'notifications' ? 'bg-emerald-50' : 'active:bg-gray-100 active:scale-95'
            }`}
          >
            <BellIcon className={`w-6 h-6 ${activeView === 'notifications' ? 'text-emerald-600' : 'text-gray-400'}`} />
            {unreadNotifications > 0 && (
              <span className="absolute top-1 right-3 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadNotifications}
              </span>
            )}
            <span className={`text-xs mt-1.5 font-medium ${activeView === 'notifications' ? 'text-emerald-600' : 'text-gray-500'}`}>
              Alerts
            </span>
          </button>
        </div>
      </nav>

      {/* Proof Capture Modal */}
      <MobileProofCapture
        isOpen={showProofCapture}
        onClose={() => {
          setShowProofCapture(false);
          setSelectedJob(null);
        }}
        jobs={selectedJob ? [selectedJob] : jobs}
        userId={userId}
        onProofCaptured={() => {
          setShowProofCapture(false);
          setSelectedJob(null);
        }}
      />

      {/* Quick Capture Modal */}
      {showQuickCapture && (
        <MobileQuickCapture
          jobId={selectedJob?.id}
          jobTitle={selectedJob?.title}
          onPhotosCaptured={(photos) => {
            console.log('Photos captured:', photos);
          }}
          onClose={() => {
            setShowQuickCapture(false);
            setSelectedJob(null);
          }}
        />
      )}

      {/* Notification Center Modal */}
      {showNotifications && activeView !== 'notifications' && (
        <MobileNotificationCenter
          isOpen={showNotifications}
          onClose={() => setShowNotifications(false)}
          userId={userId}
          notifications={notifications}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
          onDelete={handleDeleteNotification}
          onNotificationClick={() => {}}
        />
      )}

      {/* Barcode Scanner Modal */}
      <MobileBarcodeScanner
        isOpen={showBarcodeScanner}
        onClose={() => setShowBarcodeScanner(false)}
        jobs={jobs}
        userId={userId}
        userName={userName}
        onItemScanned={(item, action, jobId) => {
          console.log('Item scanned:', item, action, jobId);
          setScannedItems(prev => [...prev, {
            item,
            jobId: jobId || '',
            timestamp: new Date().toISOString()
          }]);
        }}
        onEquipmentAction={(log) => {
          console.log('Equipment action:', log);
        }}
      />
    </div>
  );
};

export default MobileFieldWorkerApp;
