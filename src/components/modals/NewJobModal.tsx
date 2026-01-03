import React, { useState, useEffect } from 'react';
import { XIcon, BriefcaseIcon, LocationIcon, CalendarIcon, DollarIcon, UserGroupIcon } from '@/components/icons/Icons';
import { Loader2, AlertTriangle, Crown } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Job } from '@/types';
import { ProjectLimitModal } from '@/components/subscription/ProjectLimitModal';

interface SubscriptionStatus {
  tier: string;
  status: string;
  monthly_limit: number;
  monthly_used: number;
  monthly_remaining: number;
  can_create_project: boolean;
  is_at_limit: boolean;
  period_end: string | null;
  reset_date: string | null;
  is_unlimited: boolean;
}

interface ValidationResponse {
  allowed: boolean;
  subscription: SubscriptionStatus;
  message: string;
  upgrade_required: boolean;
  suggested_plan?: string;
}

interface NewJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onJobCreated: (job: Job) => void;
}

const NewJobModal: React.FC<NewJobModalProps> = ({ isOpen, onClose, userId, onJobCreated }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [checkingLimits, setCheckingLimits] = useState(true);
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    client_name: '',
    client_email: '',
    client_phone: '',
    address: '',
    city: '',
    state: '',
    country: 'USA',
    zip_code: '',
    start_date: '',
    end_date: '',
    contract_amount: '',
  });

  // Check subscription limits when modal opens
  useEffect(() => {
    if (isOpen) {
      checkSubscriptionLimits();
    }
  }, [isOpen]);

  const checkSubscriptionLimits = async () => {
    setCheckingLimits(true);
    try {
      const { data, error } = await supabase.functions.invoke('validate-job-creation');

      if (error) {
        console.warn('Subscription check failed, using defaults:', error);
        // Default to allowing in demo mode
        setSubscriptionStatus({
          tier: 'free',
          status: 'active',
          monthly_limit: 3,
          monthly_used: 0,
          monthly_remaining: 3,
          can_create_project: true,
          is_at_limit: false,
          period_end: null,
          reset_date: null,
          is_unlimited: false
        });
        return;
      }

      const response = data as ValidationResponse;
      setSubscriptionStatus(response.subscription);

      // If at limit, show the limit modal
      if (response.upgrade_required && response.subscription.is_at_limit) {
        setShowLimitModal(true);
      }
    } catch (err) {
      console.error('Error checking subscription limits:', err);
      // Default to allowing in demo mode
      setSubscriptionStatus({
        tier: 'free',
        status: 'active',
        monthly_limit: 3,
        monthly_used: 0,
        monthly_remaining: 3,
        can_create_project: true,
        is_at_limit: false,
        period_end: null,
        reset_date: null,
        is_unlimited: false
      });
    } finally {
      setCheckingLimits(false);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async () => {
    // Double-check limits before submission
    if (subscriptionStatus && subscriptionStatus.is_at_limit) {
      setShowLimitModal(true);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('jobs')
        .insert({
          contractor_id: userId,
          title: formData.title,
          description: formData.description || null,
          client_name: formData.client_name,
          client_email: formData.client_email || null,
          client_phone: formData.client_phone || null,
          location_address: formData.address,
          location_city: formData.city,
          location_state: formData.state,
          location_zip: formData.zip_code || null,
          start_date: formData.start_date || null,
          due_date: formData.end_date || null,
          budget: formData.contract_amount ? parseFloat(formData.contract_amount) : null,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      onJobCreated(data);
      onClose();
    } catch (err) {
      console.error('Error creating job:', err);
      alert('Failed to create job. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const isStep1Valid = formData.title && formData.client_name;
  const isStep2Valid = formData.address && formData.city && formData.state;

  // Show limit modal if at limit
  if (showLimitModal && subscriptionStatus) {
    return (
      <ProjectLimitModal
        isOpen={showLimitModal}
        onClose={() => {
          setShowLimitModal(false);
          onClose();
        }}
        monthlyUsed={subscriptionStatus.monthly_used}
        monthlyLimit={subscriptionStatus.monthly_limit}
        resetDate={subscriptionStatus.reset_date}
        tier={subscriptionStatus.tier}
      />
    );
  }

  // Show loading state while checking limits
  if (checkingLimits) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-center">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900">Checking subscription...</h3>
          <p className="text-sm text-gray-500 mt-2">Verifying your project limits</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <BriefcaseIcon className="w-8 h-8" />
            <span className="text-xl font-bold">Create New Job</span>
          </div>
          <p className="text-blue-100">
            Step {step} of 3 - {step === 1 ? 'Basic Info' : step === 2 ? 'Location' : 'Details'}
          </p>
          
          {/* Progress Bar */}
          <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>

          {/* Subscription Status Badge */}
          {subscriptionStatus && !subscriptionStatus.is_unlimited && (
            <div className="mt-4 flex items-center justify-between bg-white/10 rounded-lg px-4 py-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-blue-100">Projects this month:</span>
                <span className="font-semibold">
                  {subscriptionStatus.monthly_used} / {subscriptionStatus.monthly_limit}
                </span>
              </div>
              {subscriptionStatus.monthly_remaining <= 1 && subscriptionStatus.monthly_remaining > 0 && (
                <div className="flex items-center gap-1 text-amber-300 text-sm">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Last project this month!</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Form Content */}
        <div className="p-8 overflow-y-auto max-h-[60vh]">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Kitchen Renovation"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="Describe the scope of work..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Client Name *</label>
                  <input
                    type="text"
                    value={formData.client_name}
                    onChange={(e) => updateField('client_name', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="John Smith"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Client Email</label>
                  <input
                    type="email"
                    value={formData.client_email}
                    onChange={(e) => updateField('client_email', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Client Phone</label>
                <input
                  type="tel"
                  value={formData.client_phone}
                  onChange={(e) => updateField('client_phone', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="555-123-4567"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Street Address *</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="123 Main Street"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Los Angeles"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State/Province *</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="California"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => updateField('country', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="USA"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">ZIP/Postal Code</label>
                  <input
                    type="text"
                    value={formData.zip_code}
                    onChange={(e) => updateField('zip_code', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="90001"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => updateField('start_date', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => updateField('end_date', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contract Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    value={formData.contract_amount}
                    onChange={(e) => updateField('contract_amount', e.target.value)}
                    className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="bg-gray-50 rounded-xl p-4 mt-6">
                <h4 className="font-semibold text-gray-900 mb-3">Job Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Title:</span>
                    <span className="font-medium">{formData.title || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Client:</span>
                    <span className="font-medium">{formData.client_name || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Location:</span>
                    <span className="font-medium">{formData.city && formData.state ? `${formData.city}, ${formData.state}` : '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Value:</span>
                    <span className="font-medium">{formData.contract_amount ? `$${parseFloat(formData.contract_amount).toLocaleString()}` : '-'}</span>
                  </div>
                </div>
              </div>

              {/* Warning if this is the last project */}
              {subscriptionStatus && !subscriptionStatus.is_unlimited && subscriptionStatus.monthly_remaining === 1 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-amber-800">This is your last project this month</p>
                    <p className="text-xs text-amber-700 mt-1">
                      After creating this project, you'll need to wait until your limit resets or upgrade to Enterprise for unlimited projects.
                    </p>
                    <button
                      onClick={() => setShowLimitModal(true)}
                      className="text-xs text-purple-600 hover:text-purple-700 font-medium mt-2 flex items-center gap-1"
                    >
                      <Crown className="h-3 w-3" />
                      Upgrade to Enterprise
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-6 py-3 text-gray-700 font-semibold hover:bg-gray-200 rounded-xl transition-colors"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={step === 1 ? !isStep1Valid : !isStep2Valid}
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading || (subscriptionStatus?.is_at_limit ?? false)}
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Job'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewJobModal;
