import React from 'react';
import { User } from '@/types';
import { 
  HomeIcon, 
  BriefcaseIcon, 
  CameraIcon, 
  DocumentIcon, 
  ChartIcon, 
  UserGroupIcon,
  XIcon,
  DollarIcon,
  SettingsIcon,
  ScaleIcon,
  HistoryIcon,
  ChatIcon
} from '@/components/icons/Icons';
import ChatNotificationBadge from '@/components/chat/ChatNotificationBadge';
import { useTranslation } from '@/i18n/I18nContext';
import { 
  Shield, 
  User as UserIcon, 
  Mail, 
  Package, 
  Palette, 
  FileText, 
  MessageSquare, 
  ClipboardCheck, 
  CheckSquare, 
  Users, 
  FileCheck,
  Sofa,
  Layout,
  Building2,
  Briefcase,
  Calendar,
  ClipboardList,
  HardHat,
  Wrench,
  Truck,
  DollarSign,
  Box,
  Cpu,
  Radio,
  Plane,
  Calculator,
  Link2,
  TrendingUp,
  Gift,
  CreditCard,
  Zap,
  Crown
} from 'lucide-react';




interface SidebarProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  activeView: string;
  onViewChange: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, isOpen, onClose, activeView, onViewChange }) => {
  const { t } = useTranslation();

  // Simplified core navigation - always visible
  const coreNavItems = [
    { id: 'dashboard', label: t('sidebar.dashboard'), icon: HomeIcon },
    { id: 'jobs', label: t('sidebar.jobs'), icon: BriefcaseIcon },
    { id: 'quotes', label: t('sidebar.quotes'), icon: () => <FileText className="w-5 h-5" />, badge: user.subscription_tier === 'free' ? 'PRO' : null },
    { id: 'proof', label: t('sidebar.proof'), icon: CameraIcon },
    { id: 'messages', label: t('sidebar.messages'), icon: ChatIcon, hasNotification: true },
  ];

  // Project tools
  const projectTools = [
    { id: 'reports', label: t('sidebar.reports'), icon: DocumentIcon },
    { id: 'accountability', label: t('sidebar.accountability'), icon: () => <Shield className="w-5 h-5" /> },
    { id: 'analytics', label: t('sidebar.analytics'), icon: ChartIcon },
    { id: 'disputes', label: t('sidebar.disputes'), icon: ScaleIcon },
    { id: 'activity', label: t('sidebar.activity'), icon: HistoryIcon },
  ];


  // Professional tools based on user type
  const getProfessionalTools = () => {
    const tools: { id: string; label: string; icon: any }[] = [];

    if (user.user_type === 'contractor') {
      tools.push({ id: 'daily-logs', label: t('sidebar.dailyLogs'), icon: () => <ClipboardList className="w-5 h-5" /> });
      tools.push({ id: 'schedule', label: t('sidebar.schedule'), icon: () => <Calendar className="w-5 h-5" /> });
      tools.push({ id: 'budget', label: t('sidebar.budget'), icon: () => <DollarSign className="w-5 h-5" /> });
      tools.push({ id: 'subcontractors', label: t('sidebar.subcontractors'), icon: () => <Truck className="w-5 h-5" /> });
      tools.push({ id: 'safety', label: t('sidebar.safety'), icon: () => <HardHat className="w-5 h-5" /> });
    }

    if (user.user_type === 'architect' || user.user_type === 'designer' || user.user_type === 'developer') {
      tools.push({ id: 'design-studio', label: 'Design Studio', icon: () => <Palette className="w-5 h-5" /> });
    }

    if (['architect', 'contractor', 'developer', 'project_owner'].includes(user.user_type)) {
      tools.push({ id: 'rfis', label: 'RFIs', icon: () => <MessageSquare className="w-5 h-5" /> });
      tools.push({ id: 'permits', label: t('sidebar.permits'), icon: () => <FileCheck className="w-5 h-5" /> });
    }

    if (['architect', 'contractor', 'developer', 'project_owner', 'designer'].includes(user.user_type)) {
      tools.push({ id: 'materials', label: t('sidebar.materials'), icon: () => <Package className="w-5 h-5" /> });
    }

    return tools;
  };

  // Team management
  const teamItems: { id: string; label: string; icon: any }[] = [];
  if (['contractor', 'project_owner', 'architect', 'designer', 'developer'].includes(user.user_type)) {
    teamItems.push({ id: 'team', label: t('sidebar.team'), icon: UserGroupIcon });
  }
  teamItems.push({ id: 'referrals', label: 'Referrals', icon: () => <Gift className="w-5 h-5" /> });

  // Settings - simplified
  const settingsItems = [
    { id: 'billing', label: t('sidebar.billing'), icon: () => <CreditCard className="w-5 h-5" /> },
    { id: 'settings', label: t('sidebar.settings'), icon: SettingsIcon },
  ];

  const professionalTools = getProfessionalTools();

  const getUserTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      contractor: 'Contractor',
      homeowner: 'Homeowner',
      project_owner: 'Project Owner',
      architect: 'Architect',
      designer: 'Designer',
      developer: 'Developer',
    };
    return labels[type] || type;
  };

  const getSubscriptionBadge = () => {
    const tier = user.subscription_tier || 'free';
    if (tier === 'enterprise' || tier === 'premium') {
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-semibold rounded-full">
          <Crown className="w-3 h-3" />
          Premium
        </span>
      );
    }
    if (tier === 'pro') {
      return (
        <span className="flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs font-semibold rounded-full">
          <Zap className="w-3 h-3" />
          Pro
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-xs font-medium rounded-full">
        Starter
      </span>
    );
  };


  const renderMenuItem = (item: any) => {
    const IconComponent = item.icon;
    const isActive = activeView === item.id;
    return (
      <button
        key={item.id}
        onClick={() => {
          onViewChange(item.id);
          onClose();
        }}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
          isActive
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}
      >
        <div className="flex items-center gap-3">
          <IconComponent className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
          <span className="font-medium text-sm">{item.label}</span>
        </div>
        <div className="flex items-center gap-2">
          {item.badge && (
            <span className="px-1.5 py-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-[10px] font-bold rounded">
              {item.badge}
            </span>
          )}
          {item.hasNotification && (
            <ChatNotificationBadge size="sm" showIcon={false} />
          )}
        </div>
      </button>
    );
  };


  const renderSectionTitle = (title: string) => (
    <div className="pt-6 pb-2 px-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{title}</p>
    </div>
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-200 transform transition-transform duration-300 lg:transform-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header with Logo */}
          <div className="px-6 py-5 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-gray-900 text-lg">ProJob Shield</h1>
                  <p className="text-xs text-gray-500">Proof & Protection</p>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="lg:hidden p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* User Info Card */}
          <div className="px-4 py-4">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-4 border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md">
                  {user.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900 truncate">{user.full_name}</span>
                    {user.email_verified && (
                      <span className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0" title="Verified">
                        <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">{getUserTypeLabel(user.user_type)}</span>
                    {getSubscriptionBadge()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 pb-4 space-y-1 overflow-y-auto">
            {/* Core Navigation */}
            {coreNavItems.map(renderMenuItem)}

            {/* Project Tools */}
            {renderSectionTitle(t('sidebar.tools'))}
            {projectTools.map(renderMenuItem)}

            {/* Professional Tools */}
            {professionalTools.length > 0 && (
              <>
                {renderSectionTitle(t('sidebar.contractorTools'))}
                {professionalTools.map(renderMenuItem)}
              </>
            )}

            {/* Team */}
            {teamItems.length > 0 && (
              <>
                {renderSectionTitle(t('sidebar.team'))}
                {teamItems.map(renderMenuItem)}
              </>
            )}

            {/* Settings */}
            {renderSectionTitle(t('sidebar.account'))}
            {settingsItems.map(renderMenuItem)}
          </nav>


          {/* Upgrade Banner for Free Users */}
          {(user.subscription_tier === 'free' || !user.subscription_tier) && (
            <div className="p-4 border-t border-gray-100">
              <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl p-4 text-white shadow-lg shadow-blue-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5" />
                  <span className="font-bold">Upgrade to Pro</span>
                </div>
                <p className="text-sm text-blue-100 mb-3">
                  Get unlimited jobs, GPS verification & more.
                </p>
                <button
                  onClick={() => onViewChange('billing')}
                  className="w-full py-2.5 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-colors text-sm"
                >
                  View Plans - $29/mo
                </button>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="px-4 py-3 border-t border-gray-100">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>ProJob Shield v2.0</span>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span>Online</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
