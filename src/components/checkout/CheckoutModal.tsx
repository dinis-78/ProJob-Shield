import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { User } from '@/types';
import { 
  XIcon, 
  CheckCircleIcon, 
  ShieldCheckIcon,
  SparklesIcon 
} from '@/components/icons/Icons';
import { 
  Gift, 
  Zap, 
  Crown, 
  Rocket, 
  DollarSign, 
  ArrowRight, 
  Tag,
  Percent,
  CreditCard
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  planId: string;
  planName: string;
  billingPeriod: 'monthly' | 'yearly';
  basePrice: number; // in dollars
  features: string[];
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  user,
  planId,
  planName,
  billingPeriod,
  basePrice,
  features,
}) => {
  const [availableCredits, setAvailableCredits] = useState(0);
  const [applyCredits, setApplyCredits] = useState(true);
  const [creditsToApply, setCreditsToApply] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fetchingCredits, setFetchingCredits] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Calculate prices
  const monthlyEquivalent = billingPeriod === 'yearly' ? Math.floor((basePrice * 10) / 12) : basePrice;
  const totalPrice = billingPeriod === 'yearly' ? basePrice * 10 : basePrice;
  const savings = billingPeriod === 'yearly' ? basePrice * 2 : 0;

  // Calculate final price after credits
  const maxCreditsApplicable = Math.min(availableCredits, totalPrice);
  const appliedCreditsAmount = applyCredits ? Math.min(creditsToApply, maxCreditsApplicable) : 0;
  const finalPrice = Math.max(0, totalPrice - appliedCreditsAmount);

  useEffect(() => {
    if (isOpen) {
      fetchUserCredits();
    }
  }, [isOpen, user.id]);

  useEffect(() => {
    // Auto-set credits to apply to max available
    setCreditsToApply(maxCreditsApplicable);
  }, [availableCredits, totalPrice]);

  const fetchUserCredits = async () => {
    setFetchingCredits(true);
    try {
      const { data, error } = await supabase
        .from('users')
        .select('referral_credits_balance')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setAvailableCredits(data?.referral_credits_balance || 0);
    } catch (err) {
      console.error('Error fetching credits:', err);
      setAvailableCredits(0);
    } finally {
      setFetchingCredits(false);
    }
  };

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: {
          planId,
          billingPeriod,
          userId: user.id,
          userEmail: user.email,
          creditsToApply: applyCredits ? appliedCreditsAmount : 0,
        },
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      } else if (data?.demo) {
        setError(`Demo Mode: ${data.message}`);
      } else if (data?.error) {
        setError(data.error);
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      setError(err.message || 'Failed to start checkout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getPlanIcon = () => {
    switch (planId) {
      case 'enterprise':
        return <Crown className="w-6 h-6 text-purple-600" />;
      case 'pro':
        return <Zap className="w-6 h-6 text-blue-600" />;
      default:
        return <Rocket className="w-6 h-6 text-gray-600" />;
    }
  };

  const getPlanGradient = () => {
    switch (planId) {
      case 'enterprise':
        return 'from-purple-600 to-indigo-600';
      case 'pro':
        return 'from-blue-600 to-cyan-600';
      default:
        return 'from-gray-600 to-gray-700';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getPlanGradient()} flex items-center justify-center`}>
                {React.cloneElement(getPlanIcon(), { className: 'w-6 h-6 text-white' })}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Complete Your Purchase</h2>
                <p className="text-sm text-gray-500">{planName}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <XIcon className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Plan Summary */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-600">Plan</span>
              <span className="font-semibold text-gray-900">{planName}</span>
            </div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-600">Billing</span>
              <span className="font-semibold text-gray-900 capitalize">{billingPeriod}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Price</span>
              <div className="text-right">
                <span className="font-semibold text-gray-900">
                  ${monthlyEquivalent}/mo
                </span>
                {billingPeriod === 'yearly' && (
                  <span className="text-sm text-gray-500 ml-1">
                    (${totalPrice}/year)
                  </span>
                )}
              </div>
            </div>
            {savings > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between text-green-600">
                  <span className="flex items-center gap-1">
                    <Gift className="w-4 h-4" />
                    Annual Savings
                  </span>
                  <span className="font-semibold">-${savings}</span>
                </div>
              </div>
            )}
          </div>

          {/* Referral Credits Section */}
          {!fetchingCredits && availableCredits > 0 && (
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Referral Credits</p>
                    <p className="text-xs text-gray-500">Available: ${availableCredits.toFixed(2)}</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyCredits}
                    onChange={(e) => setApplyCredits(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {applyCredits && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max={maxCreditsApplicable}
                      step="1"
                      value={creditsToApply}
                      onChange={(e) => setCreditsToApply(Number(e.target.value))}
                      className="flex-1 h-2 bg-emerald-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                    />
                    <div className="w-20 text-right">
                      <span className="font-semibold text-emerald-700">${creditsToApply.toFixed(2)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-emerald-600">
                    Applying ${appliedCreditsAmount.toFixed(2)} credit to this purchase
                  </p>
                </div>
              )}
            </div>
          )}

          {fetchingCredits && (
            <div className="bg-gray-50 rounded-xl p-4 flex items-center justify-center">
              <div className="animate-spin w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full mr-2" />
              <span className="text-gray-500">Checking available credits...</span>
            </div>
          )}

          {/* Price Breakdown */}
          <div className="border border-gray-200 rounded-xl p-4 space-y-3">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              Order Summary
            </h3>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">{planName} ({billingPeriod})</span>
                <span className="text-gray-900">${totalPrice.toFixed(2)}</span>
              </div>
              
              {appliedCreditsAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    Referral Credits Applied
                  </span>
                  <span>-${appliedCreditsAmount.toFixed(2)}</span>
                </div>
              )}
              
              <div className="pt-2 border-t border-gray-200 flex justify-between font-semibold">
                <span className="text-gray-900">Total Due Today</span>
                <span className={`text-lg ${appliedCreditsAmount > 0 ? 'text-emerald-600' : 'text-gray-900'}`}>
                  ${finalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            {appliedCreditsAmount > 0 && (
              <div className="bg-emerald-50 rounded-lg p-3 flex items-center gap-2">
                <Percent className="w-4 h-4 text-emerald-600" />
                <span className="text-sm text-emerald-700">
                  You're saving ${appliedCreditsAmount.toFixed(2)} with referral credits!
                </span>
              </div>
            )}
          </div>

          {/* Features Preview */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Included Features</h3>
            <div className="grid grid-cols-1 gap-2">
              {features.slice(0, 4).map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                  <CheckCircleIcon className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
              {features.length > 4 && (
                <p className="text-sm text-gray-400">+{features.length - 4} more features</p>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* CTA Button */}
          <button
            onClick={handleCheckout}
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 bg-gradient-to-r ${getPlanGradient()} hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg`}
          >
            {loading ? (
              <>
                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                Processing...
              </>
            ) : (
              <>
                Continue to Payment
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

          {/* Trust Indicators */}
          <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <ShieldCheckIcon className="w-4 h-4 text-green-500" />
              <span>Secure Checkout</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircleIcon className="w-4 h-4 text-green-500" />
              <span>14-Day Trial</span>
            </div>
            <div className="flex items-center gap-1">
              <SparklesIcon className="w-4 h-4 text-green-500" />
              <span>Cancel Anytime</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutModal;
