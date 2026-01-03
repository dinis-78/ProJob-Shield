import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { XIcon, ShieldCheckIcon, MailIcon, LockIcon, UserGroupIcon } from '@/components/icons/Icons';
import { supabase, isDemoMode } from '@/lib/supabase';
import { Wrench, Home, ClipboardList, Check, AlertCircle, CheckCircle, Info, Palette, Building2, Ruler } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
  initialMode?: 'login' | 'signup';
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess, initialMode = 'login' }) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot-password'>(initialMode);
  const [userType, setUserType] = useState<'contractor' | 'homeowner' | 'project_owner' | 'architect' | 'designer' | 'developer'>('contractor');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    companyName: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showVerificationSent, setShowVerificationSent] = useState(false);
  const [showPasswordResetSent, setShowPasswordResetSent] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');

  if (!isOpen) return null;

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };


  const validatePassword = (password: string): { valid: boolean; message: string } => {
    if (password.length < 8) {
      return { valid: false, message: 'Password must be at least 8 characters long' };
    }
    if (!/[A-Z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one uppercase letter' };
    }
    if (!/[a-z]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one lowercase letter' };
    }
    if (!/[0-9]/.test(password)) {
      return { valid: false, message: 'Password must contain at least one number' };
    }
    return { valid: true, message: '' };
  };

  const handleSignUp = async () => {
    // Validate terms acceptance
    if (!acceptedTerms) {
      setError('You must accept the Terms of Service and Privacy Policy to create an account.');
      return;
    }

    // Validate email format
    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    // Validate password strength
    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.valid) {
      setError(passwordValidation.message);
      return;
    }

    // Validate name
    if (!formData.fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Use Supabase Auth for signup
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName.trim(),
            user_type: userType,
            company_name: formData.companyName.trim() || null,
          },
          emailRedirectTo: `${window.location.origin}/verify-email`,
        },
      });

      if (authError) {
        throw authError;
      }

      if (!authData.user) {
        throw new Error('Failed to create account. Please try again.');
      }

      // Create user profile in the users table
      const { error: profileError } = await supabase.from('users').insert({
        id: authData.user.id,
        email: formData.email.toLowerCase().trim(),
        full_name: formData.fullName.trim(),
        user_type: userType,
        company_name: formData.companyName.trim() || null,
        subscription_tier: 'free',
        subscription_status: 'active',
        email_verified: false,
        terms_accepted_at: new Date().toISOString(),
        privacy_accepted_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      if (profileError && profileError.code !== '23505') { // Ignore duplicate key error
        console.error('Profile creation error:', profileError);
      }

      // Log the signup event
      await supabase.from('activity_log').insert({
        user_id: authData.user.id,
        action_type: 'user_signup',
        entity_type: 'user',
        entity_id: authData.user.id,
        description: `New user account created: ${formData.email}`,
        metadata: { user_type: userType },
        created_at: new Date().toISOString(),
      });

      // Show verification message
      setVerificationEmail(formData.email);
      setShowVerificationSent(true);

      // Pass user data to parent
      onSuccess({
        ...authData.user,
        user_metadata: {
          full_name: formData.fullName,
          user_type: userType,
          company_name: formData.companyName,
        },
      });
    } catch (err: any) {
      console.error('Signup error:', err);
      
      // Handle specific error messages
      if (err.message?.includes('already registered')) {
        setError('An account with this email already exists. Please sign in instead.');
      } else if (err.message?.includes('Invalid email')) {
        setError('Please enter a valid email address.');
      } else if (err.message?.includes('Password')) {
        setError(err.message);
      } else {
        setError(err.message || 'An error occurred during signup. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    // Validate email format
    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!formData.password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Use Supabase Auth for login
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
      });

      if (authError) {
        throw authError;
      }

      if (!authData.user) {
        throw new Error('Login failed. Please check your credentials.');
      }

      // Fetch user profile from users table
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      // Log the login event
      await supabase.from('activity_log').insert({
        user_id: authData.user.id,
        action_type: 'user_login',
        entity_type: 'user',
        entity_id: authData.user.id,
        description: `User logged in: ${formData.email}`,
        metadata: { ip: 'client' },
        created_at: new Date().toISOString(),
      });

      // Pass combined user data to parent
      onSuccess({
        ...authData.user,
        ...profile,
        session: authData.session,
      });
    } catch (err: any) {
      console.error('Login error:', err);
      
      // Handle specific error messages
      if (err.message?.includes('Invalid login credentials')) {
        setError('Invalid email or password. Please check your credentials and try again.');
      } else if (err.message?.includes('Email not confirmed')) {
        setError('Please verify your email address before signing in. Check your inbox for the verification link.');
        setVerificationEmail(formData.email);
      } else {
        setError(err.message || 'An error occurred during login. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(formData.email.toLowerCase().trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        throw error;
      }

      setShowPasswordResetSent(true);
    } catch (err: any) {
      console.error('Password reset error:', err);
      setError(err.message || 'Failed to send password reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (mode === 'signup') {
      await handleSignUp();
    } else if (mode === 'login') {
      await handleLogin();
    } else if (mode === 'forgot-password') {
      await handleForgotPassword();
    }
  };

  const handleResendVerification = async () => {
    if (!verificationEmail) return;
    
    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: verificationEmail.toLowerCase().trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/verify-email`,
        },
      });

      if (error) {
        throw error;
      }

      setShowVerificationSent(true);
    } catch (err: any) {
      console.error('Error resending verification:', err);
      setError(err.message || 'Failed to resend verification email.');
    } finally {
      setLoading(false);
    }
  };

  const userTypes = [
    { value: 'contractor', label: 'Contractor', icon: <Wrench className="w-5 h-5" /> },
    { value: 'homeowner', label: 'Homeowner', icon: <Home className="w-5 h-5" /> },
    { value: 'project_owner', label: 'Project Owner', icon: <ClipboardList className="w-5 h-5" /> },
    { value: 'architect', label: 'Architect', icon: <Ruler className="w-5 h-5" /> },
    { value: 'designer', label: 'Designer', icon: <Palette className="w-5 h-5" /> },
    { value: 'developer', label: 'Developer', icon: <Building2 className="w-5 h-5" /> },
  ];


  const openTerms = () => window.open('/terms', '_blank');
  const openPrivacy = () => window.open('/privacy', '_blank');
  const openDisclaimer = () => window.open('/disclaimer', '_blank');

  // Password Reset Sent Screen
  if (showPasswordResetSent) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        <div className="relative bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-6 text-white">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <XIcon className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-2">
              <MailIcon className="w-8 h-8" />
              <span className="text-xl font-bold">Check Your Email</span>
            </div>
          </div>
          <div className="p-8 text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <MailIcon className="w-10 h-10 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Password Reset Link Sent
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              We've sent a password reset link to <strong>{formData.email}</strong>. 
              Click the link in the email to reset your password.
            </p>
            <button
              onClick={() => {
                setShowPasswordResetSent(false);
                setMode('login');
              }}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all"
            >
              Back to Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Verification Sent Success Screen
  if (showVerificationSent) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
        <div className="relative bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-8 py-6 text-white">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <XIcon className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="w-8 h-8" />
              <span className="text-xl font-bold">Account Created!</span>
            </div>
          </div>
          <div className="p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <MailIcon className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Verify Your Email
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              We've sent a verification link to <strong>{verificationEmail}</strong>. 
              Please check your inbox and click the link to verify your email address.
            </p>
            <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-800 dark:text-amber-200 text-left">
                  Can't find the email? Check your spam folder. The verification link expires in 24 hours.
                </p>
              </div>
            </div>
            <button
              onClick={handleResendVerification}
              disabled={loading}
              className="w-full py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-all mb-3"
            >
              {loading ? 'Sending...' : 'Resend Verification Email'}
            </button>
            <button
              onClick={onClose}
              className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheckIcon className="w-8 h-8" />
            <span className="text-xl font-bold">ProJob Shield</span>
          </div>
          <h2 className="text-2xl font-bold">
            {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Create Your Account' : 'Reset Password'}
          </h2>
          <p className="text-blue-100 mt-1">
            {mode === 'login' 
              ? 'Sign in to access your dashboard' 
              : mode === 'signup'
              ? 'Start protecting your work today'
              : 'Enter your email to reset your password'}
          </p>
        </div>

        {/* Demo Mode Notice */}
        {isDemoMode && (
          <div className="mx-8 mt-6 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <strong>Demo Mode:</strong> You can use any email/password to explore the app. No real account will be created.
              </p>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg text-sm flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'signup' && (
            <>
              {/* User Type Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">I am a...</label>
                <div className="grid grid-cols-3 gap-2">
                  {userTypes.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setUserType(type.value as any)}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${
                        userType === type.value
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                      }`}
                    >
                      <span className="block mb-1 flex justify-center text-current">{type.icon}</span>
                      <span className="text-xs font-medium">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Full Name */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                <div className="relative">
                  <UserGroupIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    placeholder="John Smith"
                    required
                  />
                </div>
              </div>

              {/* Company Name (optional) */}
              {userType !== 'homeowner' && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Company Name <span className="text-gray-400">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    placeholder="Smith Construction LLC"
                  />
                </div>
              )}
            </>
          )}

          {/* Email */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
            <div className="relative">
              <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                placeholder="john@example.com"
                required
              />
            </div>
          </div>

          {/* Password (not shown for forgot password) */}
          {mode !== 'forgot-password' && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot-password');
                      setError('');
                    }}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  placeholder="••••••••"
                  required
                  minLength={8}
                />
              </div>
              {mode === 'signup' && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Must be 8+ characters with uppercase, lowercase, and number
                </p>
              )}
            </div>
          )}

          {/* Terms & Privacy Acceptance (Signup only) */}
          {mode === 'signup' && (
            <div className="mb-6">
              <label className="flex items-start gap-3 cursor-pointer">
                <div className="relative mt-0.5">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="sr-only"
                  />
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    acceptedTerms 
                      ? 'bg-blue-600 border-blue-600' 
                      : 'border-gray-300 dark:border-gray-600'
                  }`}>
                    {acceptedTerms && <Check className="w-3 h-3 text-white" />}
                  </div>
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  I have read and agree to the{' '}
                  <button type="button" onClick={openTerms} className="text-blue-600 hover:underline font-medium">
                    Terms of Service
                  </button>
                  ,{' '}
                  <button type="button" onClick={openPrivacy} className="text-blue-600 hover:underline font-medium">
                    Privacy Policy
                  </button>
                  , and{' '}
                  <button type="button" onClick={openDisclaimer} className="text-blue-600 hover:underline font-medium">
                    Disclaimer
                  </button>
                  . I understand that I am solely responsible for all content I upload and compliance with applicable laws.
                </span>
              </label>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || (mode === 'signup' && !acceptedTerms)}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold rounded-xl hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </span>
            ) : mode === 'login' ? (
              'Sign In'
            ) : mode === 'signup' ? (
              'Create Account'
            ) : (
              'Send Reset Link'
            )}
          </button>

          {/* Toggle Mode */}
          <p className="mt-6 text-center text-gray-600 dark:text-gray-400">
            {mode === 'login' ? (
              <>
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                    setAcceptedTerms(false);
                  }}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Sign Up
                </button>
              </>
            ) : mode === 'signup' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </>
            ) : (
              <>
                Remember your password?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </>
            )}
          </p>

          {/* Legal Notice */}
          {mode === 'login' && (
            <p className="mt-4 text-xs text-center text-gray-500 dark:text-gray-500">
              By signing in, you agree to our{' '}
              <button type="button" onClick={openTerms} className="text-blue-600 hover:underline">
                Terms
              </button>
              {' '}and{' '}
              <button type="button" onClick={openPrivacy} className="text-blue-600 hover:underline">
                Privacy Policy
              </button>
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
