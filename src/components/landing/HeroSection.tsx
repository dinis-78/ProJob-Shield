import React from 'react';
import { heroImage, stats } from '@/data/sampleData';
import { ShieldCheckIcon, CheckCircleIcon } from '@/components/icons/Icons';
import { useTranslation } from '@/i18n/I18nContext';

interface HeroSectionProps {
  onGetStarted: () => void;
  onLearnMore: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onGetStarted, onLearnMore }) => {
  const { t } = useTranslation();

  return (
    <section id="hero" className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Contractor documenting work"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-slate-900/85 to-slate-900/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent" />
      </div>

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            {/* Badge */}
            <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-sm rounded-full border border-blue-400/30 mb-6">
              <ShieldCheckIcon className="w-5 h-5 text-blue-400 mr-2" />
              <span className="text-blue-300 font-medium text-sm">{t('hero.badge')}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
              {t('hero.headline1')}.
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400">
                {t('hero.headline2')}.
              </span>
              <span className="block text-white">
                {t('hero.headline3')}.
              </span>
            </h1>

            {/* Differentiator Message */}
            <div className="bg-gradient-to-r from-orange-500/20 to-yellow-500/20 backdrop-blur-sm rounded-xl p-4 border border-orange-400/30 mb-6">
              <p className="text-orange-200 font-medium text-sm sm:text-base">
                {t('hero.differentiator')}
              </p>
            </div>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl text-gray-300 mb-8 max-w-xl mx-auto lg:mx-0">
              {t('hero.subheadline')}
            </p>

            {/* Feature List */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8 justify-center lg:justify-start">
              {[t('hero.feature1'), t('hero.feature2'), t('hero.feature3')].map((feature) => (
                <div key={feature} className="flex items-center text-gray-300">
                  <CheckCircleIcon className="w-5 h-5 text-green-400 mr-2 flex-shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button
                onClick={onGetStarted}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold rounded-xl hover:from-blue-700 hover:to-cyan-600 transition-all shadow-lg hover:shadow-blue-500/25 hover:scale-105 transform"
              >
                {t('common.startFreeTrial')}
              </button>
              <button
                onClick={onLearnMore}
                className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-xl border border-white/20 hover:bg-white/20 transition-all"
              >
                {t('common.seeHowItWorks')}
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="mt-10 pt-8 border-t border-white/10">
              <p className="text-gray-400 text-sm mb-4">{t('hero.trustIndicator')}</p>
              <div className="flex items-center justify-center lg:justify-start gap-3">
                {/* USA Flag */}
                <div className="w-8 h-6 rounded overflow-hidden shadow-sm" title="USA">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect fill="#B22234" width="32" height="24"/>
                    <rect fill="#fff" y="1.85" width="32" height="1.85"/>
                    <rect fill="#fff" y="5.54" width="32" height="1.85"/>
                    <rect fill="#fff" y="9.23" width="32" height="1.85"/>
                    <rect fill="#fff" y="12.92" width="32" height="1.85"/>
                    <rect fill="#fff" y="16.62" width="32" height="1.85"/>
                    <rect fill="#fff" y="20.31" width="32" height="1.85"/>
                    <rect fill="#3C3B6E" width="12.8" height="12.92"/>
                  </svg>
                </div>
                {/* Spain Flag */}
                <div className="w-8 h-6 rounded overflow-hidden shadow-sm" title="Spain">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect fill="#AA151B" width="32" height="6"/>
                    <rect fill="#F1BF00" y="6" width="32" height="12"/>
                    <rect fill="#AA151B" y="18" width="32" height="6"/>
                  </svg>
                </div>
                {/* France Flag */}
                <div className="w-8 h-6 rounded overflow-hidden shadow-sm" title="France">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect fill="#002654" width="10.67" height="24"/>
                    <rect fill="#fff" x="10.67" width="10.67" height="24"/>
                    <rect fill="#CE1126" x="21.33" width="10.67" height="24"/>
                  </svg>
                </div>
                {/* Germany Flag */}
                <div className="w-8 h-6 rounded overflow-hidden shadow-sm" title="Germany">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect fill="#000000" width="32" height="8"/>
                    <rect fill="#DD0000" y="8" width="32" height="8"/>
                    <rect fill="#FFCC00" y="16" width="32" height="8"/>
                  </svg>
                </div>
                {/* Japan Flag */}
                <div className="w-8 h-6 rounded overflow-hidden shadow-sm" title="Japan">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect fill="#FFFFFF" width="32" height="24"/>
                    <circle cx="16" cy="12" r="7" fill="#BC002D"/>
                  </svg>
                </div>
                {/* Portugal Flag */}
                <div className="w-8 h-6 rounded overflow-hidden shadow-sm" title="Portugal">
                  <svg viewBox="0 0 32 24" className="w-full h-full">
                    <rect width="32" height="24" fill="#FF0000"/>
                    <rect width="12" height="24" fill="#006600"/>
                    <circle cx="12" cy="12" r="5" fill="#FFCC00"/>
                    <circle cx="12" cy="12" r="4" fill="#FF0000"/>
                    <circle cx="12" cy="12" r="3" fill="#FFFFFF"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>



          {/* Right Content - Stats Card */}
          <div className="hidden lg:block">
            <div className="relative">
              {/* Floating Stats Cards */}
              <div className="grid grid-cols-2 gap-4">
                {stats.map((stat, index) => (
                  <div
                    key={stat.label}
                    className={`bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 transform hover:scale-105 transition-transform ${
                      index % 2 === 1 ? 'translate-y-8' : ''
                    }`}
                  >
                    <div className="text-3xl sm:text-4xl font-bold text-white mb-2">{stat.value}</div>
                    <div className="text-gray-300">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* 98% Win Rate Highlight */}
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl px-6 py-3 shadow-lg">
                <p className="text-white font-bold text-sm">{t('hero.disputeWinRate')}</p>
              </div>

              {/* Decorative Elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl opacity-20 blur-xl" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl opacity-20 blur-xl" />
            </div>
          </div>
        </div>

        {/* Mobile Stats */}
        <div className="lg:hidden mt-12 grid grid-cols-2 gap-4">
          {stats.slice(0, 4).map((stat) => (
            <div key={stat.label} className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-center">
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-gray-300 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Why ProJob Shield Section */}
        <div className="mt-16 pt-12 border-t border-white/10">
          <h2 className="text-center text-2xl font-bold text-white mb-8">
            {t('hero.whyChoose')}
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 text-center">
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-white font-semibold mb-2">{t('hero.legallyVerified')}</h3>
              <p className="text-gray-400 text-sm">{t('hero.legallyVerifiedDesc')}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 text-center">
              <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-white font-semibold mb-2">{t('hero.builtForSubs')}</h3>
              <p className="text-gray-400 text-sm">{t('hero.builtForSubsDesc')}</p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 text-center">
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-white font-semibold mb-2">{t('hero.getPaidFaster')}</h3>
              <p className="text-gray-400 text-sm">{t('hero.getPaidFasterDesc')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center p-2">
          <div className="w-1.5 h-3 bg-white/50 rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
