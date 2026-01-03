import React from 'react';
import { User } from '@/types';
import { MenuIcon, PlusIcon, SearchIcon, ChevronDownIcon, WifiOffIcon, SyncIcon } from '@/components/icons/Icons';
import NotificationBell from '@/components/notifications/NotificationBell';
import ChatNotificationBadge from '@/components/chat/ChatNotificationBadge';
import { useOffline } from '@/hooks/useOffline';
import { useTranslation } from '@/i18n/I18nContext';
import { Shield, MessageSquare, Settings, CreditCard, HelpCircle, LogOut, User as UserIcon } from 'lucide-react';

interface DashboardHeaderProps {
  user: User;
  onMenuToggle: () => void;
  onNewJob: () => void;
  onLogout: () => void;
  onOpenMessages?: () => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ user, onMenuToggle, onNewJob, onLogout, onOpenMessages }) => {
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  const { isOnline, pendingCount, isSyncing, syncQueue } = useOffline();
  const { t } = useTranslation();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-amber-500 text-white px-4 py-2 text-center text-sm font-medium flex items-center justify-center gap-2">
          <WifiOffIcon className="w-4 h-4" />
          <span>You're offline. Changes will sync when you're back online.</span>
        </div>
      )}
      
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        {/* Left Side */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <MenuIcon className="w-6 h-6 text-gray-600" />
          </button>
          
          {/* Logo - Hidden on desktop since sidebar has it */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/30">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900 hidden sm:block">ProJob Shield</span>
          </div>
        </div>

        {/* Center - Search */}
        <div className="hidden md:flex flex-1 max-w-lg mx-8">
          <div className="relative w-full">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder={t('jobs.searchPlaceholder')}
              className="w-full pl-12 pr-4 py-2.5 bg-gray-100 border border-transparent rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-sm"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-gray-200 text-gray-500 text-xs rounded font-mono hidden lg:block">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-2 lg:gap-3">
          {/* Offline Sync Status */}
          {pendingCount > 0 && (
            <button
              onClick={syncQueue}
              disabled={!isOnline || isSyncing}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                isOnline 
                  ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' 
                  : 'bg-amber-100 text-amber-700'
              }`}
              title={isOnline ? 'Click to sync' : 'Waiting for connection'}
            >
              <SyncIcon className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{pendingCount} {t('common.pending')}</span>
            </button>
          )}

          {/* Messages Button */}
          <button
            onClick={onOpenMessages}
            className="p-2.5 hover:bg-gray-100 rounded-xl transition-colors relative"
            title={t('sidebar.messages')}
          >
            <ChatNotificationBadge size="md" />
          </button>

          {/* Notification Bell */}
          <NotificationBell userId={user.id} />

          {/* New Job Button */}
          <button
            onClick={onNewJob}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all shadow-md shadow-blue-500/30 hover:shadow-lg"
          >
            <PlusIcon className="w-5 h-5" />
            <span className="hidden sm:inline">{t('dashboard.newJob')}</span>
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 p-1.5 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold shadow-md">
                {user.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden lg:block text-left">
                <div className="text-sm font-semibold text-gray-900">{user.full_name}</div>
                <div className="text-xs text-gray-500 capitalize">{user.user_type.replace('_', ' ')}</div>
              </div>
              <ChevronDownIcon className="w-4 h-4 text-gray-400 hidden lg:block" />
            </button>

            {showUserMenu && (
              <>
                {/* Backdrop */}
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowUserMenu(false)} 
                />
                
                {/* Menu */}
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold">
                        {user.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{user.full_name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                    {!isOnline && (
                      <div className="flex items-center gap-1 mt-2 text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                        <WifiOffIcon className="w-3 h-3" />
                        <span>Offline Mode</span>
                      </div>
                    )}
                  </div>
                  <div className="py-2">
                    <button className="w-full px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-3">
                      <UserIcon className="w-4 h-4 text-gray-400" />
                      {t('settings.profile')}
                    </button>
                    <button className="w-full px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-3">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      {t('sidebar.billing')}
                    </button>
                    <button 
                      onClick={onOpenMessages}
                      className="w-full px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <MessageSquare className="w-4 h-4 text-gray-400" />
                        {t('sidebar.messages')}
                      </div>
                      <ChatNotificationBadge size="sm" showIcon={false} />
                    </button>
                    <button className="w-full px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-3">
                      <Settings className="w-4 h-4 text-gray-400" />
                      {t('sidebar.settings')}
                    </button>
                    <button className="w-full px-4 py-2.5 text-left text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-3">
                      <HelpCircle className="w-4 h-4 text-gray-400" />
                      {t('sidebar.help')}
                    </button>
                  </div>
                  <div className="border-t border-gray-100 pt-2">
                    <button
                      onClick={onLogout}
                      className="w-full px-4 py-2.5 text-left text-red-600 hover:bg-red-50 transition-colors flex items-center gap-3"
                    >
                      <LogOut className="w-4 h-4" />
                      {t('common.logout')}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
