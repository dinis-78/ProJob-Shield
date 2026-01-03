import React, { useCallback } from 'react';
import { HomeIcon, BriefcaseIcon, CameraIcon, ChartIcon, UserIcon, ChatIcon } from '@/components/icons/Icons';
import { CreditCard, Settings } from 'lucide-react';

interface MobileNavProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onQuickProof: () => void;
  pendingCount?: number;
}

const MobileNav: React.FC<MobileNavProps> = ({
  activeView,
  onViewChange,
  onQuickProof,
  pendingCount = 0
}) => {
  // Simplified navigation matching the brief: Dashboard, Jobs, Proofs, Messages, Billing, Settings
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: HomeIcon },
    { id: 'jobs', label: 'Jobs', icon: BriefcaseIcon },
    { id: 'proof', label: 'Proof', icon: CameraIcon, isCenter: true },
    { id: 'messages', label: 'Messages', icon: ChatIcon },
    { id: 'billing', label: 'Billing', icon: () => <CreditCard className="w-6 h-6" /> }
  ];

  // Haptic feedback simulation (vibration API)
  const triggerHaptic = useCallback(() => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  }, []);

  const handleNavClick = useCallback((id: string) => {
    triggerHaptic();
    onViewChange(id);
  }, [onViewChange, triggerHaptic]);

  const handleProofClick = useCallback(() => {
    triggerHaptic();
    onQuickProof();
  }, [onQuickProof, triggerHaptic]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-white border-t border-gray-200 shadow-lg safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          if (item.isCenter) {
            return (
              <button
                key={item.id}
                onClick={handleProofClick}
                className="relative -mt-6 flex flex-col items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded-full"
                aria-label="Add Proof"
              >
                {/* Main button */}
                <div className="relative w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/40 active:scale-95 transition-all duration-150">
                  <Icon className="w-7 h-7 text-white" />
                </div>
                
                {/* Pending badge */}
                {pendingCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 bg-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg">
                    {pendingCount > 99 ? '99+' : pendingCount}
                  </span>
                )}
                
                {/* Label */}
                <span className="text-xs text-blue-600 font-semibold mt-1">Proof</span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition-all duration-200 min-w-[60px] ${
                isActive 
                  ? 'bg-blue-50' 
                  : 'active:bg-gray-100 active:scale-95'
              }`}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <div className={`${isActive ? 'scale-110' : ''} transition-transform duration-200`}>
                <Icon className={`w-6 h-6 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
              </div>
              <span className={`text-xs mt-1 font-medium ${
                isActive ? 'text-blue-600' : 'text-gray-500'
              }`}>
                {item.label}
              </span>
              {/* Active indicator */}
              {isActive && (
                <div className="absolute bottom-1 w-1 h-1 bg-blue-600 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;
