import React from 'react';
import { 
  CameraIcon, 
  ShieldCheckIcon, 
  ClockIcon, 
  DocumentIcon, 
  GlobeIcon, 
  UserGroupIcon,
  SmartphoneIcon,
  WifiOffIcon,
  ScaleIcon
} from '@/components/icons/Icons';
import { useTranslation } from '@/i18n/I18nContext';

const iconMap: { [key: string]: React.FC<{ className?: string }> } = {
  camera: CameraIcon,
  shield: ShieldCheckIcon,
  clock: ClockIcon,
  document: DocumentIcon,
  globe: GlobeIcon,
  users: UserGroupIcon,
  smartphone: SmartphoneIcon,
  offline: WifiOffIcon,
  scale: ScaleIcon,
};

const FeaturesSection: React.FC = () => {
  const { t } = useTranslation();

  // Features with translation keys
  const allFeatures = [
    {
      titleKey: 'features.timestampedPhotos',
      descKey: 'features.timestampedPhotosDesc',
      icon: 'camera',
      isNew: false,
      isDispute: false
    },
    {
      titleKey: 'features.gpsVerification',
      descKey: 'features.gpsVerificationDesc',
      icon: 'shield',
      isNew: false,
      isDispute: false
    },
    {
      titleKey: 'features.clientApproval',
      descKey: 'features.clientApprovalDesc',
      icon: 'clock',
      isNew: false,
      isDispute: false
    },
    {
      titleKey: 'features.legalReports',
      descKey: 'features.legalReportsDesc',
      icon: 'document',
      isNew: false,
      isDispute: false
    },
    {
      titleKey: 'features.multiLanguage',
      descKey: 'features.multiLanguageDesc',
      icon: 'globe',
      isNew: false,
      isDispute: false
    },
    {
      titleKey: 'features.teamCollaboration',
      descKey: 'features.teamCollaborationDesc',
      icon: 'users',
      isNew: false,
      isDispute: false
    },
    {
      titleKey: 'features.disputeResolution',
      descKey: 'features.disputeResolutionDesc',
      icon: 'scale',
      isNew: true,
      isDispute: true
    },
    {
      titleKey: 'features.worksOffline',
      descKey: 'features.worksOfflineDesc',
      icon: 'offline',
      isNew: true,
      isDispute: false
    },
    {
      titleKey: 'features.installAsApp',
      descKey: 'features.installAsAppDesc',
      icon: 'smartphone',
      isNew: true,
      isDispute: false
    }
  ];

  return (
    <section id="features" className="py-20 lg:py-32 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 bg-blue-100 text-blue-700 font-semibold text-sm rounded-full mb-4">
            {t('features.badge')}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            {t('features.title')}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600"> {t('features.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-gray-600">
            {t('features.subtitle')}
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {allFeatures.map((feature) => {
            const IconComponent = iconMap[feature.icon] || ShieldCheckIcon;
            return (
              <div
                key={feature.titleKey}
                className={`group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border hover:-translate-y-1 ${
                  feature.isDispute 
                    ? 'border-red-200 hover:border-red-300' 
                    : 'border-gray-100 hover:border-blue-200'
                }`}
              >
                {/* New Badge */}
                {feature.isNew && (
                  <span className={`absolute top-4 right-4 px-2 py-1 text-xs font-bold rounded-full ${
                    feature.isDispute ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {t('common.new')}
                  </span>
                )}

                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform ${
                  feature.isDispute 
                    ? 'bg-gradient-to-br from-red-500 to-orange-600'
                    : feature.isNew 
                      ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                      : 'bg-gradient-to-br from-blue-500 to-blue-600'
                }`}>
                  <IconComponent className="w-7 h-7 text-white" />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-gray-900 mb-3">{t(feature.titleKey)}</h3>
                <p className="text-gray-600 leading-relaxed">{t(feature.descKey)}</p>

                {/* Hover Effect */}
                <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none ${
                  feature.isDispute 
                    ? 'bg-gradient-to-br from-red-500/5 to-orange-500/5'
                    : 'bg-gradient-to-br from-blue-500/5 to-cyan-500/5'
                }`} />
              </div>
            );
          })}
        </div>

        {/* Dispute Resolution Banner */}
        <div className="mt-16 bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl p-8 lg:p-12 text-white">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                <ScaleIcon className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-1">{t('features.disputeBanner.title')}</h3>
                <p className="text-red-100">
                  {t('features.disputeBanner.subtitle')}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg text-sm">
                <DocumentIcon className="w-4 h-4" />
                <span>{t('features.disputeBanner.pdfReports')}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg text-sm">
                <ClockIcon className="w-4 h-4" />
                <span>{t('features.disputeBanner.timelineTracking')}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg text-sm">
                <ShieldCheckIcon className="w-4 h-4" />
                <span>{t('features.disputeBanner.gpsVerified')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* PWA Install Banner */}
        <div className="mt-8 bg-gradient-to-r from-emerald-600 to-green-600 rounded-2xl p-8 lg:p-12 text-white">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                <SmartphoneIcon className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-1">{t('features.pwaBanner.title')}</h3>
                <p className="text-emerald-100">
                  {t('features.pwaBanner.subtitle')}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg text-sm">
                <WifiOffIcon className="w-4 h-4" />
                <span>{t('features.pwaBanner.worksOffline')}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg text-sm">
                <CameraIcon className="w-4 h-4" />
                <span>{t('features.pwaBanner.quickCapture')}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg text-sm">
                <ClockIcon className="w-4 h-4" />
                <span>{t('features.pwaBanner.autoSync')}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg text-sm">
                <ShieldCheckIcon className="w-4 h-4" />
                <span>{t('features.pwaBanner.gpsVerified')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center">
          <p className="text-gray-600 mb-4">{t('common.readyToProtect')}</p>
          <button className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg hover:shadow-blue-500/25">
            {t('common.startFreeTrial')}
          </button>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
