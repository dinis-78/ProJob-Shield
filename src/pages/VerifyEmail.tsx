import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase, isDemoMode } from '@/lib/supabase';
import { ShieldCheckIcon, MailIcon } from '@/components/icons/Icons';
import { CheckCircle, XCircle, Loader2, Info } from 'lucide-react';

const VerifyEmail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'already_verified'>('loading');
  const [message, setMessage] = useState('');

  // Supabase Auth uses these parameters
  const token_hash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  
  // Legacy custom verification parameters
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  useEffect(() => {
    // Handle Supabase Auth email verification
    if (token_hash && type === 'email') {
      verifySupabaseEmail();
    }
    // Handle legacy custom verification
    else if (token && email) {
      verifyCustomEmail();
    }
    // Check if user landed here after OAuth redirect
    else {
      checkAuthState();
    }
  }, [token_hash, type, token, email]);

  const verifySupabaseEmail = async () => {
    try {
      // Supabase Auth handles the verification automatically when the user clicks the link
      // We just need to check if the session is valid
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error) {
        throw error;
      }

      if (session?.user?.email_confirmed_at) {
        // Update user profile to mark email as verified
        await supabase
          .from('users')
          .update({ 
            email_verified: true,
            updated_at: new Date().toISOString()
          })
          .eq('id', session.user.id);

        setStatus('success');
        setMessage('Your email has been verified successfully! You can now access all features.');
      } else {
        // Try to verify using the OTP method
        const { error: verifyError } = await supabase.auth.verifyOtp({
          token_hash: token_hash!,
          type: 'email',
        });

        if (verifyError) {
          throw verifyError;
        }

        setStatus('success');
        setMessage('Your email has been verified successfully!');
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      setStatus('error');
      setMessage(err.message || 'Failed to verify email. The link may have expired.');
    }
  };

  const verifyCustomEmail = async () => {
    try {
      // Call edge function for custom verification (legacy support)
      const { data, error } = await supabase.functions.invoke('verify-email', {
        body: { token, email }
      });

      if (error) throw error;

      if (data.alreadyVerified) {
        setStatus('already_verified');
        setMessage('Your email has already been verified. You can now sign in.');
      } else if (data.success) {
        setStatus('success');
        setMessage('Your email has been verified successfully! You can now access all features.');
      } else {
        throw new Error(data.error || 'Verification failed');
      }
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Failed to verify email. The link may have expired.');
    }
  };

  const checkAuthState = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user?.email_confirmed_at) {
        setStatus('already_verified');
        setMessage('Your email is already verified. You can continue to the dashboard.');
      } else if (session?.user) {
        setStatus('error');
        setMessage('Your email is not yet verified. Please check your inbox for the verification link.');
      } else {
        setStatus('error');
        setMessage('Invalid verification link. Please check your email for the correct link.');
      }
    } catch (err) {
      setStatus('error');
      setMessage('Unable to verify authentication status.');
    }
  };

  const handleContinue = () => {
    navigate('/dashboard');
  };

  const handleResendVerification = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user?.email) {
        const { error } = await supabase.auth.resend({
          type: 'signup',
          email: session.user.email,
          options: {
            emailRedirectTo: `${window.location.origin}/verify-email`,
          },
        });

        if (error) throw error;

        setMessage('A new verification email has been sent. Please check your inbox.');
      } else {
        navigate('/?resend_verification=true');
      }
    } catch (err: any) {
      setMessage(err.message || 'Failed to resend verification email.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-6 text-white text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <ShieldCheckIcon className="w-8 h-8" />
            <span className="text-xl font-bold">ProJob Shield</span>
          </div>
          <h1 className="text-2xl font-bold">Email Verification</h1>
        </div>

        {/* Demo Mode Notice */}
        {isDemoMode && (
          <div className="mx-6 mt-6 p-3 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-xl">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-800 dark:text-amber-200">
                <strong>Demo Mode:</strong> Email verification is simulated. Click continue to proceed.
              </p>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-8 text-center">
          {status === 'loading' && (
            <>
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Verifying Your Email
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Please wait while we verify your email address...
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Email Verified!
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {message}
              </p>
              <button
                onClick={handleContinue}
                className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all"
              >
                Continue to Dashboard
              </button>
            </>
          )}

          {status === 'already_verified' && (
            <>
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Already Verified
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {message}
              </p>
              <button
                onClick={handleContinue}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all"
              >
                Go to Dashboard
              </button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <XCircle className="w-10 h-10 text-red-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Verification Failed
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {message}
              </p>
              <div className="space-y-3">
                <button
                  onClick={handleResendVerification}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all"
                >
                  Request New Verification Link
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="w-full py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-all"
                >
                  Return to Home
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 pb-8">
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <p className="text-xs text-center text-gray-500 dark:text-gray-400">
              If you're having trouble, please contact{' '}
              <a href="mailto:support@projobshield.com" className="text-blue-600 hover:underline">
                support@projobshield.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
