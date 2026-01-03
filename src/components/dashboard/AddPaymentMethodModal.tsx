import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { User } from '@/types';
import { supabase } from '@/lib/supabase';
import {
  XIcon,
  CheckCircleIcon,
  CreditCardIcon,
  ShieldCheckIcon,
} from '@/components/icons/Icons';
import { Lock, AlertCircle } from 'lucide-react';

// Initialize Stripe with the publishable key and connected account
const stripePromise = loadStripe(
  'pk_live_51OJhJBHdGQpsHqInIzu7c6PzGPSH0yImD4xfpofvxvFZs0VFhPRXZCyEgYkkhOtBOXFWvssYASs851mflwQvjnrl00T6DbUwWZ',
  {
    stripeAccount: 'acct_1SdxnsHM8ZX6zL7P',
  }
);

interface AddPaymentMethodModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  customerId?: string;
  onSuccess?: () => void;
}

interface PaymentFormProps {
  onSuccess: () => void;
  onError: (error: string) => void;
  setLoading: (loading: boolean) => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ onSuccess, onError, setLoading }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsSubmitting(true);
    setLoading(true);

    try {
      const { error } = await stripe.confirmSetup({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/dashboard?section=billing&payment_method_added=true`,
        },
      });

      if (error) {
        onError(error.message || 'Failed to add payment method');
      } else {
        onSuccess();
      }
    } catch (err: any) {
      onError(err.message || 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gray-50 rounded-xl p-4">
        <PaymentElement
          options={{
            layout: 'tabs',
          }}
        />
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Lock className="w-4 h-4" />
        <span>Your payment information is encrypted and secure</span>
      </div>

      <button
        type="submit"
        disabled={!stripe || isSubmitting}
        className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isSubmitting ? (
          <>
            <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
            Adding Payment Method...
          </>
        ) : (
          <>
            <CreditCardIcon className="w-5 h-5" />
            Add Payment Method
          </>
        )}
      </button>
    </form>
  );
};

const AddPaymentMethodModal: React.FC<AddPaymentMethodModalProps> = ({
  isOpen,
  onClose,
  user,
  customerId,
  onSuccess,
}) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      createSetupIntent();
    }
  }, [isOpen, customerId]);

  const createSetupIntent = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('manage-payment-methods', {
        body: {
          action: 'create_setup_intent',
          customerId: customerId,
          userId: user.id,
        },
      });

      if (fnError) throw fnError;

      if (data?.clientSecret) {
        setClientSecret(data.clientSecret);
      } else {
        throw new Error('Failed to initialize payment form');
      }
    } catch (err: any) {
      console.error('Setup intent error:', err);
      setError(err.message || 'Failed to initialize payment form');
    } finally {
      setLoading(false);
    }
  };

  const handleSuccess = () => {
    setSuccess(true);
    setTimeout(() => {
      onSuccess?.();
      onClose();
    }, 2000);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <CreditCardIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Add Payment Method</h2>
              <p className="text-sm text-gray-500">Securely add a new card</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Success State */}
          {success && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircleIcon className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Payment Method Added!</h3>
              <p className="text-gray-500">Your new payment method has been saved successfully.</p>
            </div>
          )}

          {/* Loading State */}
          {loading && !success && (
            <div className="text-center py-8">
              <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-500">Initializing secure payment form...</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && !success && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-red-800">Error</p>
                  <p className="text-sm text-red-600 mt-1">{error}</p>
                </div>
              </div>
              <button
                onClick={createSetupIntent}
                className="mt-3 text-sm text-red-600 font-medium hover:underline"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Payment Form */}
          {clientSecret && !loading && !success && (
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret,
                appearance: {
                  theme: 'stripe',
                  variables: {
                    colorPrimary: '#2563eb',
                    colorBackground: '#f9fafb',
                    colorText: '#1f2937',
                    colorDanger: '#dc2626',
                    fontFamily: 'Inter, system-ui, sans-serif',
                    borderRadius: '12px',
                    spacingUnit: '4px',
                  },
                  rules: {
                    '.Input': {
                      border: '1px solid #e5e7eb',
                      boxShadow: 'none',
                    },
                    '.Input:focus': {
                      border: '2px solid #2563eb',
                      boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)',
                    },
                    '.Label': {
                      fontWeight: '500',
                      marginBottom: '8px',
                    },
                  },
                },
              }}
            >
              <PaymentForm
                onSuccess={handleSuccess}
                onError={handleError}
                setLoading={setFormLoading}
              />
            </Elements>
          )}

          {/* Security Badge */}
          {!success && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-center gap-4 text-gray-400">
                <div className="flex items-center gap-1.5">
                  <ShieldCheckIcon className="w-4 h-4" />
                  <span className="text-xs">SSL Encrypted</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4" />
                  <span className="text-xs">PCI Compliant</span>
                </div>
              </div>
              <p className="text-center text-xs text-gray-400 mt-2">
                Powered by Stripe
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddPaymentMethodModal;
