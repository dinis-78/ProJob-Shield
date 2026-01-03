import React, { useState, useEffect } from 'react';
import { User } from '@/types';
import { supabase } from '@/lib/supabase';
import { 
  CreditCardIcon, 
  CheckCircleIcon, 
  XIcon,
  DownloadIcon,
  ExternalLinkIcon,
  ShieldCheckIcon,
  SparklesIcon,
  PlusIcon,
  TrashIcon,
  HistoryIcon,
} from '@/components/icons/Icons';
import { Gift, DollarSign, Zap, Crown, Rocket, Check, Star, Shield, Users, HardDrive, Headphones, FileText, MapPin, Clock, Plus, History, Receipt, TrendingUp, ChevronRight } from 'lucide-react';
import CheckoutModal from '@/components/checkout/CheckoutModal';
import BillingHistorySection from './BillingHistorySection';
import AddPaymentMethodModal from './AddPaymentMethodModal';

interface BillingPortalProps {
  user: User;
}

interface Subscription {
  id: string;
  stripe_customer_id: string;
  stripe_subscription_id: string;
  plan_id: string;
  status: string;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  trial_end?: string;
}

interface Invoice {
  id: string;
  stripe_invoice_id: string;
  amount_due: number;
  amount_paid: number;
  currency: string;
  status: string;
  invoice_pdf?: string;
  hosted_invoice_url?: string;
  period_start: string;
  period_end: string;
  paid_at?: string;
  created_at: string;
}

interface PaymentMethod {
  id: string;
  stripe_payment_method_id: string;
  type: string;
  card_brand: string;
  card_last4: string;
  card_exp_month: number;
  card_exp_year: number;
  is_default: boolean;
}

type ViewType = 'plans' | 'history';

// Updated pricing to match the brief: Pro $29, Premium $99
const plans = [
  {
    id: 'pro',
    name: 'Professional',
    price: 29,
    priceYearly: 290,
    popular: false,
    limits: {
      jobs: '25 active jobs',
      team: '5 team members',
      storage: '25 GB storage',
    },
    features: [
      'GPS-verified proof entries',
      'Timestamped documentation',
      'PDF report generation',
      'Client portal access',
      'Basic analytics',
      'Email support',
    ],
    icon: Zap,
    gradient: 'from-blue-500 to-cyan-500',
    lightBg: 'bg-blue-50',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 99,
    priceYearly: 990,
    popular: true,
    limits: {
      jobs: 'Unlimited jobs',
      team: '25 team members',
      storage: '100 GB storage',
    },
    features: [
      'Everything in Professional',
      'Blockchain proof verification',
      'Court-ready documentation',
      'Advanced analytics dashboard',
      'Custom branding',
      'API access',
      'Priority phone support',
      'Dedicated account manager',
    ],
    icon: Crown,
    gradient: 'from-purple-500 to-pink-500',
    lightBg: 'bg-purple-50',
  },
];

const BillingPortal: React.FC<BillingPortalProps> = ({ user }) => {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<typeof plans[0] | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [availableCredits, setAvailableCredits] = useState(0);
  const [currentView, setCurrentView] = useState<ViewType>('plans');
  const [showAddPaymentModal, setShowAddPaymentModal] = useState(false);

  useEffect(() => {
    fetchBillingData();
    fetchUserCredits();
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true') {
      const creditsApplied = urlParams.get('credits_applied');
      if (creditsApplied && parseFloat(creditsApplied) > 0) {
        setSuccessMessage(`Your subscription has been activated! $${creditsApplied} in referral credits were applied.`);
      } else {
        setSuccessMessage('Your subscription has been activated successfully!');
      }
      window.history.replaceState({}, '', window.location.pathname);
    }
    if (urlParams.get('payment_method_added') === 'true') {
      setSuccessMessage('Payment method added successfully!');
      window.history.replaceState({}, '', window.location.pathname);
      fetchBillingData();
    }
  }, [user.id]);

  const fetchUserCredits = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('referral_credits_balance')
        .eq('id', user.id)
        .single();

      if (!error && data) {
        setAvailableCredits(data.referral_credits_balance || 0);
      }
    } catch (err) {
      console.error('Error fetching credits:', err);
    }
  };

  const fetchBillingData = async () => {
    try {
      const { data: subData } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (subData) {
        setSubscription(subData);
      }

      const { data: invoiceData } = await supabase
        .from('invoices')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (invoiceData) {
        setInvoices(invoiceData);
      }

      const { data: pmData } = await supabase
        .from('payment_methods')
        .select('*')
        .eq('user_id', user.id);

      if (pmData) {
        setPaymentMethods(pmData);
      }
    } catch (err) {
      console.error('Error fetching billing data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = (plan: typeof plans[0]) => {
    setSelectedPlanForCheckout(plan);
    setShowCheckoutModal(true);
  };

  const handleManageSubscription = async () => {
    if (!subscription?.stripe_customer_id) {
      setErrorMessage('No active subscription found');
      return;
    }

    setActionLoading('portal');
    try {
      const { data, error } = await supabase.functions.invoke('billing-portal', {
        body: {
          action: 'create_portal_session',
          customerId: subscription.stripe_customer_id,
        },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err: any) {
      console.error('Portal error:', err);
      setErrorMessage(err.message || 'Failed to open billing portal');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSetDefaultPaymentMethod = async (paymentMethodId: string) => {
    setActionLoading(`default-${paymentMethodId}`);
    try {
      // Update in database
      await supabase
        .from('payment_methods')
        .update({ is_default: false })
        .eq('user_id', user.id);
      
      await supabase
        .from('payment_methods')
        .update({ is_default: true })
        .eq('id', paymentMethodId);

      setSuccessMessage('Default payment method updated');
      fetchBillingData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update payment method');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemovePaymentMethod = async (paymentMethodId: string) => {
    if (!confirm('Are you sure you want to remove this payment method?')) return;
    
    setActionLoading(`remove-${paymentMethodId}`);
    try {
      await supabase
        .from('payment_methods')
        .delete()
        .eq('id', paymentMethodId);

      setSuccessMessage('Payment method removed');
      fetchBillingData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to remove payment method');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number, currency: string = 'usd') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  const getStatusBadge = (status: string) => {
    const statusStyles: Record<string, string> = {
      active: 'bg-green-100 text-green-700',
      trialing: 'bg-blue-100 text-blue-700',
      past_due: 'bg-yellow-100 text-yellow-700',
      canceled: 'bg-red-100 text-red-700',
      incomplete: 'bg-orange-100 text-orange-700',
      paid: 'bg-green-100 text-green-700',
      open: 'bg-yellow-100 text-yellow-700',
      draft: 'bg-gray-100 text-gray-700',
      failed: 'bg-red-100 text-red-700',
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${statusStyles[status] || 'bg-gray-100 text-gray-700'}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  const getCardBrandIcon = (brand: string) => {
    // Return appropriate card brand styling
    const brandColors: Record<string, string> = {
      visa: 'text-blue-600',
      mastercard: 'text-orange-500',
      amex: 'text-blue-500',
      discover: 'text-orange-600',
    };
    return brandColors[brand.toLowerCase()] || 'text-gray-600';
  };

  const currentTier = user.subscription_tier || 'free';
  const isCurrentPlan = (planId: string) => {
    if (planId === 'pro' && currentTier === 'pro') return true;
    if (planId === 'premium' && (currentTier === 'enterprise' || currentTier === 'premium')) return true;
    return false;
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-500">Loading billing information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 bg-gray-50 min-h-full">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Billing & Subscription</h1>
            <p className="text-gray-500 mt-1">Manage your plan, payment methods, and billing history</p>
          </div>
          
          {/* View Toggle */}
          <div className="flex items-center gap-2 bg-white rounded-xl p-1 border border-gray-200 shadow-sm">
            <button
              onClick={() => setCurrentView('plans')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                currentView === 'plans'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Crown className="w-4 h-4" />
              Plans & Pricing
            </button>
            <button
              onClick={() => setCurrentView('history')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                currentView === 'history'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <History className="w-4 h-4" />
              Billing History
            </button>
          </div>
        </div>
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3">
          <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0" />
          <p className="text-green-700">{successMessage}</p>
          <button onClick={() => setSuccessMessage(null)} className="ml-auto text-green-600 hover:text-green-800">
            <XIcon className="w-5 h-5" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3">
          <XIcon className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-red-700">{errorMessage}</p>
          <button onClick={() => setErrorMessage(null)} className="ml-auto text-red-600 hover:text-red-800">
            <XIcon className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Referral Credits Banner */}
      {availableCredits > 0 && (
        <div className="mb-6 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <Gift className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">You have referral credits!</p>
              <p className="text-sm text-gray-600">
                ${availableCredits.toFixed(2)} available to apply on your next subscription
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-emerald-600" />
            <span className="text-2xl font-bold text-emerald-600">${availableCredits.toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* Current Plan Status (if subscribed) */}
      {subscription && (
        <div className="mb-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                currentTier === 'premium' || currentTier === 'enterprise' ? 'bg-purple-100' : 'bg-blue-100'
              }`}>
                {currentTier === 'premium' || currentTier === 'enterprise' ? (
                  <Crown className="w-7 h-7 text-purple-600" />
                ) : (
                  <Zap className="w-7 h-7 text-blue-600" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-gray-900">
                    {currentTier === 'premium' || currentTier === 'enterprise' ? 'Premium' : 'Professional'} Plan
                  </h2>
                  {getStatusBadge(subscription.status)}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Next billing: {formatDate(subscription.current_period_end)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentView('history')}
                className="px-4 py-2.5 text-gray-600 font-medium rounded-xl hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
                <Receipt className="w-5 h-5" />
                View History
              </button>
              <button
                onClick={handleManageSubscription}
                disabled={actionLoading === 'portal'}
                className="px-6 py-2.5 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {actionLoading === 'portal' ? (
                  <span className="animate-spin w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full" />
                ) : (
                  <>
                    <ExternalLinkIcon className="w-5 h-5" />
                    Manage
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      {currentView === 'plans' ? (
        <>
          {/* Billing Period Toggle */}
          <div className="flex justify-center items-center gap-4 mb-8">
            <span className={`font-medium ${billingPeriod === 'monthly' ? 'text-gray-900' : 'text-gray-400'}`}>
              Monthly
            </span>
            <button
              onClick={() => setBillingPeriod(billingPeriod === 'monthly' ? 'yearly' : 'monthly')}
              className="relative w-16 h-8 bg-blue-600 rounded-full transition-colors"
            >
              <div
                className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow transition-transform ${
                  billingPeriod === 'yearly' ? 'translate-x-9' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`font-medium ${billingPeriod === 'yearly' ? 'text-gray-900' : 'text-gray-400'}`}>
              Yearly
            </span>
            {billingPeriod === 'yearly' && (
              <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-full flex items-center gap-1">
                <Gift className="w-3 h-3" />
                2 Months FREE
              </span>
            )}
          </div>

          {/* Pricing Cards - Two Large Cards */}
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-12">
            {plans.map((plan) => {
              const PlanIcon = plan.icon;
              const displayPrice = billingPeriod === 'yearly' ? Math.floor(plan.priceYearly / 12) : plan.price;
              const isCurrentUserPlan = isCurrentPlan(plan.id);
              
              return (
                <div
                  key={plan.id}
                  className={`relative bg-white rounded-3xl p-8 border-2 transition-all duration-300 ${
                    plan.popular
                      ? 'border-purple-500 shadow-xl shadow-purple-500/10 scale-[1.02]'
                      : 'border-gray-100 hover:border-blue-200 hover:shadow-lg'
                  }`}
                >
                  {/* Popular Badge */}
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <span className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-bold rounded-full shadow-lg">
                        <Star className="w-4 h-4" />
                        RECOMMENDED
                      </span>
                    </div>
                  )}

                  {/* Plan Header */}
                  <div className="text-center mb-8">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center bg-gradient-to-br ${plan.gradient} shadow-lg`}>
                      <PlanIcon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-5xl font-bold text-gray-900">${displayPrice}</span>
                      <span className="text-gray-500 text-lg">/month</span>
                    </div>
                    {billingPeriod === 'yearly' && (
                      <p className="text-sm text-green-600 mt-2 font-medium">
                        ${plan.priceYearly}/year (save ${plan.price * 2})
                      </p>
                    )}
                  </div>

                  {/* Plan Limits - Highlighted */}
                  <div className={`${plan.lightBg} rounded-2xl p-4 mb-6`}>
                    <h4 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Plan Limits</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-600" />
                        <span className="text-gray-700 font-medium">{plan.limits.jobs}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Users className="w-5 h-5 text-gray-600" />
                        <span className="text-gray-700 font-medium">{plan.limits.team}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <HardDrive className="w-5 h-5 text-gray-600" />
                        <span className="text-gray-700 font-medium">{plan.limits.storage}</span>
                      </div>
                    </div>
                  </div>

                  {/* Features List */}
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className={`w-5 h-5 flex-shrink-0 ${plan.popular ? 'text-purple-500' : 'text-blue-500'}`} />
                        <span className="text-gray-600 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <button
                    onClick={() => handleSelectPlan(plan)}
                    disabled={isCurrentUserPlan}
                    className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
                      isCurrentUserPlan
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                        : plan.popular
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 shadow-lg shadow-purple-500/30 hover:shadow-xl'
                        : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-blue-500/30 hover:shadow-xl'
                    }`}
                  >
                    {isCurrentUserPlan ? 'Current Plan' : 'Get Started'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Starter Plan Info */}
          {currentTier === 'free' && (
            <div className="max-w-4xl mx-auto mb-12">
              <div className="bg-gray-100 rounded-2xl p-6 text-center">
                <h3 className="font-semibold text-gray-900 mb-2">Currently on Starter (Free)</h3>
                <p className="text-gray-600 text-sm mb-4">
                  3 active jobs • 1 team member • 500 MB storage • Basic features
                </p>
                <p className="text-gray-500 text-sm">
                  Upgrade to unlock GPS verification, client portals, and more.
                </p>
              </div>
            </div>
          )}

          {/* Trust Badges */}
          <div className="max-w-4xl mx-auto mb-12">
            <div className="flex flex-wrap justify-center items-center gap-6">
              <div className="flex items-center gap-2 text-gray-600">
                <Shield className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium">30-Day Money Back</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium">Cancel Anytime</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Headphones className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium">Priority Support</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-5 h-5 text-orange-600" />
                <span className="text-sm font-medium">GPS Verified</span>
              </div>
            </div>
          </div>

          {/* Payment Methods Section */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Payment Methods</h2>
                  <p className="text-sm text-gray-500 mt-1">Manage your saved payment methods</p>
                </div>
                <button
                  onClick={() => setShowAddPaymentModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Card
                </button>
              </div>

              {paymentMethods.length > 0 ? (
                <div className="space-y-3">
                  {paymentMethods.map((pm) => (
                    <div
                      key={pm.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-8 bg-white rounded-lg border border-gray-200 flex items-center justify-center ${getCardBrandIcon(pm.card_brand)}`}>
                          <CreditCardIcon className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 capitalize">
                            {pm.card_brand} •••• {pm.card_last4}
                          </p>
                          <p className="text-sm text-gray-500">
                            Expires {pm.card_exp_month}/{pm.card_exp_year}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {pm.is_default ? (
                          <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
                            Default
                          </span>
                        ) : (
                          <button
                            onClick={() => handleSetDefaultPaymentMethod(pm.id)}
                            disabled={actionLoading === `default-${pm.id}`}
                            className="text-sm text-blue-600 font-medium hover:underline disabled:opacity-50"
                          >
                            {actionLoading === `default-${pm.id}` ? 'Setting...' : 'Set Default'}
                          </button>
                        )}
                        <button
                          onClick={() => handleRemovePaymentMethod(pm.id)}
                          disabled={actionLoading === `remove-${pm.id}` || pm.is_default}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title={pm.is_default ? "Can't remove default payment method" : 'Remove'}
                        >
                          {actionLoading === `remove-${pm.id}` ? (
                            <span className="animate-spin w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full block" />
                          ) : (
                            <TrashIcon className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CreditCardIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No payment methods on file</p>
                  <p className="text-sm text-gray-400 mt-1">Add a payment method to manage your subscription</p>
                  <button
                    onClick={() => setShowAddPaymentModal(true)}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Payment Method
                  </button>
                </div>
              )}
            </div>

            {/* Quick Access to Billing History */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <Receipt className="w-6 h-6 text-gray-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Billing History</h3>
                    <p className="text-sm text-gray-500">View invoices, payments, and usage trends</p>
                  </div>
                </div>
                <button
                  onClick={() => setCurrentView('history')}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                >
                  View History
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Billing History View */
        <BillingHistorySection user={user} customerId={subscription?.stripe_customer_id} />
      )}

      {/* Checkout Modal */}
      {showCheckoutModal && selectedPlanForCheckout && (
        <CheckoutModal
          isOpen={showCheckoutModal}
          onClose={() => {
            setShowCheckoutModal(false);
            setSelectedPlanForCheckout(null);
          }}
          user={user}
          planId={selectedPlanForCheckout.id}
          planName={selectedPlanForCheckout.name}
          billingPeriod={billingPeriod}
          basePrice={selectedPlanForCheckout.price}
          features={selectedPlanForCheckout.features}
        />
      )}

      {/* Add Payment Method Modal */}
      <AddPaymentMethodModal
        isOpen={showAddPaymentModal}
        onClose={() => setShowAddPaymentModal(false)}
        user={user}
        customerId={subscription?.stripe_customer_id}
        onSuccess={() => {
          fetchBillingData();
          setSuccessMessage('Payment method added successfully!');
        }}
      />
    </div>
  );
};

export default BillingPortal;
