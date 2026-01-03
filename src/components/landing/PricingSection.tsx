import React, { useState, useEffect } from 'react';
import { pricingPlans } from '@/data/sampleData';
import { CheckCircleIcon, ShieldCheckIcon, StarIcon } from '@/components/icons/Icons';
import { supabase } from '@/lib/supabase';
import { trackPricingEngagement, trackFunnelStage } from '@/lib/conversionTracking';
import { useTranslation } from '@/i18n/I18nContext';
import { 
  Zap, Users, Crown, Rocket, ArrowRight, 
  Gift, Shield, Target, FileCheck, Database, Building2
} from 'lucide-react';

interface PricingSectionProps {
  onSelectPlan: (planId: string) => void;
}

const PricingSection: React.FC<PricingSectionProps> = ({ onSelectPlan }) => {
  const { t } = useTranslation();
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);

  useEffect(() => {
    trackFunnelStage('pricing_view');
    trackPricingEngagement('page_view');
  }, []);

  const handleSelectPlan = async (planId: string) => {
    trackPricingEngagement('plan_selected', planId);
    
    if (planId === 'free') {
      trackFunnelStage('signup_started', { selected_tier: 'free' });
      onSelectPlan(planId);
      return;
    }

    setLoadingPlan(planId);
    trackFunnelStage('checkout_started', { selected_tier: planId });
    
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { planId, billingPeriod },
      });

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error('Checkout error:', err);
      alert('Unable to start checkout. Please try again.');
    } finally {
      setLoadingPlan(null);
    }
  };

  const handlePlanHover = (planId: string) => {
    setHoveredPlan(planId);
    trackPricingEngagement('plan_hover', planId);
  };

  const getPrice = (plan: typeof pricingPlans[0]) => {
    if (plan.price === 0) return 0;
    return billingPeriod === 'yearly' ? Math.floor((plan.price * 10) / 12) : plan.price;
  };

  const getAnnualTotal = (plan: typeof pricingPlans[0]) => {
    if (plan.price === 0) return 0;
    return plan.price * 10;
  };

  const getAnnualSavings = (plan: typeof pricingPlans[0]) => {
    if (plan.price === 0) return 0;
    return plan.price * 2;
  };

  // Updated tier configs for Starter and Enterprise
  const tierConfigs: Record<string, {
    icon: React.ReactNode;
    gradient: string;
    bgGradient: string;
    borderColor: string;
    accentColor: string;
    buttonStyle: string;
    tagline: string;
    idealFor: string;
    limitHighlights: { label: string; value: string; icon: React.ReactNode }[];
  }> = {
    free: {
      icon: <Rocket className="w-6 h-6" />,
      gradient: 'from-slate-500 to-slate-600',
      bgGradient: 'from-slate-50 to-white',
      borderColor: 'border-slate-200',
      accentColor: 'text-slate-600',
      buttonStyle: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
      tagline: 'Try before you buy',
      idealFor: 'Solo contractors exploring the platform',
      limitHighlights: [
        { label: 'Projects', value: '3 total', icon: <Target className="w-4 h-4" /> },
        { label: 'Team Members', value: '1', icon: <Users className="w-4 h-4" /> },
        { label: 'Storage', value: '500MB', icon: <Database className="w-4 h-4" /> },
      ],
    },
    starter: {
      icon: <Zap className="w-6 h-6" />,
      gradient: 'from-blue-600 to-cyan-600',
      bgGradient: 'from-blue-50 to-cyan-50',
      borderColor: 'border-blue-500',
      accentColor: 'text-blue-600',
      buttonStyle: 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700 shadow-lg hover:shadow-blue-500/25',
      tagline: 'Perfect for growing contractors',
      idealFor: 'Growing contractors & small teams',
      limitHighlights: [
        { label: 'Projects', value: '3/month', icon: <Target className="w-4 h-4" /> },
        { label: 'Team/Project', value: '5', icon: <Users className="w-4 h-4" /> },
        { label: 'Storage', value: '25GB', icon: <Database className="w-4 h-4" /> },
      ],
    },
    enterprise: {
      icon: <Crown className="w-6 h-6" />,
      gradient: 'from-purple-600 to-indigo-600',
      bgGradient: 'from-purple-50 to-indigo-50',
      borderColor: 'border-purple-500',
      accentColor: 'text-purple-600',
      buttonStyle: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-purple-500/25',
      tagline: 'Unlimited power for your business',
      idealFor: 'Established contractors & larger teams',
      limitHighlights: [
        { label: 'Projects', value: 'Unlimited', icon: <Target className="w-4 h-4" /> },
        { label: 'Team Members', value: 'Unlimited', icon: <Users className="w-4 h-4" /> },
        { label: 'Storage', value: '100GB', icon: <Database className="w-4 h-4" /> },
      ],
    },
  };

  return (
    <section id="pricing" className="py-20 lg:py-32 bg-gradient-to-b from-slate-50 to-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-100 rounded-full blur-3xl opacity-30" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <div className="text-center max-w-4xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 font-semibold text-sm rounded-full mb-4">
            <Shield className="w-4 h-4" />
            {t('pricing.badge')}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            {t('pricing.title')}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600"> {t('pricing.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-gray-600 mb-4">
            {t('pricing.subtitle')}
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full">
              <Building2 className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-green-700">{t('hero.disputeWinRate')}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full">
              <Shield className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">{t('hero.feature2')}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 rounded-full">
              <FileCheck className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">{t('hero.feature3')}</span>
            </div>
          </div>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center items-center gap-4 mb-12">
          <span className={`font-medium transition-colors ${billingPeriod === 'monthly' ? 'text-gray-900' : 'text-gray-400'}`}>
            {t('pricing.monthly')}
          </span>
          <button
            onClick={() => {
              setBillingPeriod(billingPeriod === 'monthly' ? 'yearly' : 'monthly');
              trackPricingEngagement('billing_toggle', billingPeriod === 'monthly' ? 'yearly' : 'monthly');
            }}
            className="relative w-16 h-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full transition-colors shadow-inner"
          >
            <div
              className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform ${
                billingPeriod === 'yearly' ? 'translate-x-9' : 'translate-x-1'
              }`}
            />
          </button>
          <span className={`font-medium transition-colors ${billingPeriod === 'yearly' ? 'text-gray-900' : 'text-gray-400'}`}>
            {t('pricing.yearly')}
          </span>
          {billingPeriod === 'yearly' && (
            <span className="px-3 py-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-bold rounded-full animate-pulse flex items-center gap-1">
              <Gift className="w-3 h-3" />
              {t('pricing.savePercent')}
            </span>
          )}
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {pricingPlans.map((plan) => {
            const config = tierConfigs[plan.id] || tierConfigs.free;
            const isPopular = plan.popular;
            const isHovered = hoveredPlan === plan.id;
            const isTrial = plan.id === 'free';
            const isEnterprise = plan.id === 'enterprise';

            return (
              <div
                key={plan.id}
                onMouseEnter={() => handlePlanHover(plan.id)}
                onMouseLeave={() => setHoveredPlan(null)}
                className={`relative bg-white rounded-3xl p-8 shadow-lg border-2 transition-all duration-300 ${
                  isPopular
                    ? `${config.borderColor} scale-105 shadow-xl z-10`
                    : isHovered
                    ? 'border-gray-300 shadow-xl -translate-y-1'
                    : 'border-gray-100 hover:border-gray-200'
                }`}
              >
                {/* Badges */}
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className={`px-4 py-1.5 bg-gradient-to-r ${config.gradient} text-white text-sm font-bold rounded-full shadow-lg flex items-center gap-1`}>
                      <StarIcon className="w-4 h-4" />
                      {t('pricing.mostPopular')}
                    </span>
                  </div>
                )}

                {isEnterprise && !isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className={`px-4 py-1.5 bg-gradient-to-r ${config.gradient} text-white text-sm font-bold rounded-full shadow-lg flex items-center gap-1`}>
                      <Crown className="w-4 h-4" />
                      Unlimited
                    </span>
                  </div>
                )}

                {/* Plan Header */}
                <div className="text-center mb-6 mt-2">
                  <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${config.bgGradient} flex items-center justify-center ${config.accentColor}`}>
                    {config.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">{plan.name}</h3>
                  <p className="text-sm font-medium text-gray-500">{config.tagline}</p>
                </div>

                {/* Price */}
                <div className="text-center mb-6">
                  {isTrial ? (
                    <>
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-5xl font-bold text-gray-900">$0</span>
                      </div>
                      <span className="text-gray-500 text-sm">{t('common.startFreeTrial')}</span>
                    </>
                  ) : (
                    <>
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-5xl font-bold text-gray-900">${getPrice(plan)}</span>
                        <span className="text-gray-500">{t('pricing.perMonth')}</span>
                      </div>
                      {billingPeriod === 'yearly' && (
                        <div className="text-sm text-green-600 font-medium mt-1">
                          ${getAnnualTotal(plan)}{t('pricing.perYear')} (save ${getAnnualSavings(plan)})
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Limit Highlights */}
                <div className={`mb-6 p-4 rounded-xl bg-gradient-to-br ${config.bgGradient}`}>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Plan Limits</p>
                  <div className="space-y-2">
                    {config.limitHighlights.map((highlight, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={config.accentColor}>{highlight.icon}</span>
                          <span className="text-sm text-gray-600">{highlight.label}</span>
                        </div>
                        <span className="text-sm font-bold text-gray-900">{highlight.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Key Features */}
                <ul className="space-y-3 mb-8">
                  {plan.features.slice(0, 8).map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600 text-sm">{feature}</span>
                    </li>
                  ))}
                  {plan.features.length > 8 && (
                    <li className="text-sm text-gray-500 pl-8">
                      + {plan.features.length - 8} more features
                    </li>
                  )}
                </ul>

                {/* CTA Button */}
                <button
                  onClick={() => handleSelectPlan(plan.id)}
                  disabled={loadingPlan === plan.id}
                  className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${config.buttonStyle} disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {loadingPlan === plan.id ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Processing...
                    </span>
                  ) : (
                    <>
                      {isTrial ? 'Start Free Trial' : t('pricing.getStarted')}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Footer note */}
                <p className="mt-3 text-xs text-center text-gray-400">
                  {isTrial ? 'No credit card required' : 'Cancel anytime'}
                </p>
              </div>
            );
          })}
        </div>

        {/* Money Back Guarantee */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-3 px-6 py-4 bg-green-50 rounded-2xl border border-green-100">
            <ShieldCheckIcon className="w-8 h-8 text-green-600" />
            <div className="text-left">
              <div className="font-bold text-gray-900">30-Day Money Back Guarantee</div>
              <div className="text-sm text-gray-600">Not satisfied? Get a full refund, no questions asked.</div>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-12 text-center">
          <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
              <span>No credit card for trial</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
              <span>Cancel anytime</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
              <span>Secure payment via Stripe</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
              <span>SOC 2 compliant</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
