import React from 'react';
import { projectImages } from '@/data/sampleData';
import { CameraIcon, CloudUploadIcon, DocumentIcon, ShieldCheckIcon } from '@/components/icons/Icons';
import { useTranslation } from '@/i18n/I18nContext';

const HowItWorksSection: React.FC = () => {
  const { t } = useTranslation();

  const steps = [
    {
      number: '01',
      icon: CameraIcon,
      titleKey: 'howItWorks.step1Title',
      descKey: 'howItWorks.step1Desc',
      color: 'from-blue-500 to-blue-600',
    },
    {
      number: '02',
      icon: CloudUploadIcon,
      titleKey: 'howItWorks.step2Title',
      descKey: 'howItWorks.step2Desc',
      color: 'from-cyan-500 to-blue-500',
    },
    {
      number: '03',
      icon: DocumentIcon,
      titleKey: 'howItWorks.step3Title',
      descKey: 'howItWorks.step3Desc',
      color: 'from-blue-600 to-indigo-600',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 lg:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 bg-green-100 text-green-700 font-semibold text-sm rounded-full mb-4">
            {t('howItWorks.badge')}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            {t('howItWorks.title')}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600"> {t('howItWorks.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-gray-600">
            {t('howItWorks.subtitle')}
          </p>
        </div>

        {/* Steps */}
        <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
          {/* Left - Steps List */}
          <div className="space-y-8">
            {steps.map((step, index) => {
              const IconComponent = step.icon;
              return (
                <div key={step.number} className="flex gap-6 group">
                  {/* Number & Line */}
                  <div className="flex flex-col items-center">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                      <IconComponent className="w-7 h-7 text-white" />
                    </div>
                    {index < steps.length - 1 && (
                      <div className="w-0.5 h-full bg-gradient-to-b from-blue-200 to-transparent mt-4" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 pb-8">
                    <div className="text-sm font-bold text-blue-600 mb-1">STEP {step.number}</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{t(step.titleKey)}</h3>
                    <p className="text-gray-600">{t(step.descKey)}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right - Image Grid */}
          <div className="relative">
            <div className="grid grid-cols-2 gap-4">
              <img
                src={projectImages[0]}
                alt="Construction project"
                className="rounded-2xl shadow-lg w-full h-48 object-cover"
              />
              <img
                src={projectImages[1]}
                alt="Construction project"
                className="rounded-2xl shadow-lg w-full h-48 object-cover mt-8"
              />
              <img
                src={projectImages[2]}
                alt="Construction project"
                className="rounded-2xl shadow-lg w-full h-48 object-cover"
              />
              <img
                src={projectImages[3]}
                alt="Construction project"
                className="rounded-2xl shadow-lg w-full h-48 object-cover mt-8"
              />
            </div>

            {/* Floating Badge */}
            <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <ShieldCheckIcon className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">98%</div>
                  <div className="text-sm text-gray-500">{t('hero.disputeWinRate').replace('98% ', '')}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Video/Demo Section */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 lg:p-12 text-center">
          <h3 className="text-2xl lg:text-3xl font-bold text-white mb-4">
            {t('common.seeHowItWorks')}
          </h3>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            {t('howItWorks.subtitle')}
          </p>
          <button className="px-8 py-4 bg-white text-gray-900 font-bold rounded-xl hover:bg-gray-100 transition-colors shadow-lg inline-flex items-center gap-2">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            {t('common.seeHowItWorks')}
          </button>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
