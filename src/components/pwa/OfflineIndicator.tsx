import React, { useState, useEffect } from 'react';
import { useOffline } from '@/hooks/useOffline';
import { CloudUploadIcon, RefreshIcon, WifiOffIcon, CheckCircleIcon } from '@/components/icons/Icons';

const OfflineIndicator: React.FC = () => {
  const { isOnline, pendingCount, isSyncing, syncQueue } = useOffline();
  const [showSyncSuccess, setShowSyncSuccess] = useState(false);
  const [prevPendingCount, setPrevPendingCount] = useState(pendingCount);

  // Show success message when items are synced
  useEffect(() => {
    if (prevPendingCount > 0 && pendingCount === 0 && isOnline) {
      setShowSyncSuccess(true);
      setTimeout(() => setShowSyncSuccess(false), 3000);
    }
    setPrevPendingCount(pendingCount);
  }, [pendingCount, isOnline]);

  if (isOnline && pendingCount === 0 && !showSyncSuccess) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-4 left-4 z-40 space-y-2">
      {/* Sync Success Message */}
      {showSyncSuccess && (
        <div className="bg-emerald-500 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-in slide-in-from-left duration-300">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <CheckCircleIcon className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-sm">All synced!</p>
            <p className="text-xs text-emerald-100">Your data is up to date</p>
          </div>
        </div>
      )}

      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-amber-500 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <WifiOffIcon className="w-5 h-5" />
          </div>
          <div>
            <p className="font-semibold text-sm">You're offline</p>
            <p className="text-xs text-amber-100">Changes will sync when connected</p>
          </div>
        </div>
      )}

      {/* Pending Uploads */}
      {pendingCount > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <CloudUploadIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 text-sm">
                {pendingCount} pending upload{pendingCount > 1 ? 's' : ''}
              </p>
              <p className="text-xs text-gray-500">
                {isOnline ? 'Ready to sync' : 'Waiting for connection'}
              </p>
            </div>
            {isOnline && (
              <button
                onClick={syncQueue}
                disabled={isSyncing}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshIcon className={`w-5 h-5 text-gray-600 ${isSyncing ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>

          {/* Progress bar during sync */}
          {isSyncing && (
            <div className="mt-3">
              <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full animate-pulse" style={{ width: '60%' }} />
              </div>
              <p className="text-xs text-gray-500 mt-1">Syncing...</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default OfflineIndicator;
