import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { CheckIcon, XIcon, ShieldIcon, UserPlusIcon, EyeIcon, EyeOffIcon } from '@/components/icons/Icons';

interface InvitationData {
  id: string;
  team_member_id: string;
  invitation_token: string;
  expires_at: string;
  used_at: string | null;
  team_member?: {
    id: string;
    email: string;
    full_name: string | null;
    role: string;
    owner_id: string;
    permissions: {
      view_jobs: boolean;
      add_proof: boolean;
      manage_jobs: boolean;
    };
  };
  owner?: {
    full_name: string;
    company_name: string | null;
  };
}

const AcceptInvitation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(true);
  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'loading' | 'invalid' | 'expired' | 'used' | 'create-account' | 'success'>('loading');

  // Form state
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptingLoading, setAcceptingLoading] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (token) {
      validateInvitation();
    } else {
      setStep('invalid');
      setLoading(false);
    }
  }, [token]);

  const validateInvitation = async () => {
    try {
      // Fetch invitation with team member details
      const { data: inviteData, error: inviteError } = await supabase
        .from('team_invitations')
        .select('*')
        .eq('invitation_token', token)
        .single();

      if (inviteError || !inviteData) {
        setStep('invalid');
        setLoading(false);
        return;
      }

      // Check if already used
      if (inviteData.used_at) {
        setStep('used');
        setLoading(false);
        return;
      }

      // Check if expired
      if (new Date(inviteData.expires_at) < new Date()) {
        setStep('expired');
        setLoading(false);
        return;
      }

      // Fetch team member details
      const { data: memberData, error: memberError } = await supabase
        .from('team_members')
        .select('*')
        .eq('id', inviteData.team_member_id)
        .single();

      if (memberError || !memberData) {
        setStep('invalid');
        setLoading(false);
        return;
      }

      // Fetch owner details
      const { data: ownerData } = await supabase
        .from('users')
        .select('full_name, company_name')
        .eq('id', memberData.owner_id)
        .single();

      setInvitation({
        ...inviteData,
        team_member: memberData,
        owner: ownerData || { full_name: 'Unknown', company_name: null },
      });

      // Pre-fill name if available
      if (memberData.full_name) {
        setFullName(memberData.full_name);
      }

      setStep('create-account');
      setLoading(false);
    } catch (err) {
      console.error('Error validating invitation:', err);
      setStep('invalid');
      setLoading(false);
    }
  };

  const handleAcceptInvitation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validation
    if (!fullName.trim()) {
      setFormError('Please enter your full name');
      return;
    }

    if (password.length < 8) {
      setFormError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }

    setAcceptingLoading(true);

    try {
      const email = invitation?.team_member?.email;
      if (!email) throw new Error('Invalid invitation data');

      // Create user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (authError) {
        // Check if user already exists
        if (authError.message.includes('already registered')) {
          // Try to sign in instead
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (signInError) {
            throw new Error('An account with this email already exists. Please sign in instead.');
          }
        } else {
          throw authError;
        }
      }

      // Update team member status
      await supabase
        .from('team_members')
        .update({
          status: 'active',
          full_name: fullName.trim(),
          accepted_at: new Date().toISOString(),
          user_id: authData?.user?.id,
        })
        .eq('id', invitation?.team_member_id);

      // Mark invitation as used
      await supabase
        .from('team_invitations')
        .update({
          used_at: new Date().toISOString(),
        })
        .eq('id', invitation?.id);

      // Create notification for the owner
      await supabase.from('notifications').insert({
        user_id: invitation?.team_member?.owner_id,
        type: 'team_invite',
        title: 'Team Invitation Accepted',
        message: `${fullName} has joined your team as a ${invitation?.team_member?.role}`,
        read: false,
      });

      // Create user profile if it doesn't exist
      const { error: profileError } = await supabase
        .from('users')
        .upsert({
          id: authData?.user?.id,
          email,
          full_name: fullName.trim(),
          user_type: 'contractor',
          subscription_tier: 'free',
          subscription_status: 'active',
        });

      if (profileError) {
        console.error('Error creating profile:', profileError);
      }

      setStep('success');
    } catch (err: any) {
      console.error('Error accepting invitation:', err);
      setFormError(err.message || 'Failed to accept invitation');
    } finally {
      setAcceptingLoading(false);
    }
  };

  const renderContent = () => {
    switch (step) {
      case 'loading':
        return (
          <div className="text-center py-12">
            <div className="animate-spin w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-500">Validating your invitation...</p>
          </div>
        );

      case 'invalid':
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XIcon className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Invalid Invitation</h2>
            <p className="text-gray-600 mb-6">
              This invitation link is invalid or has been removed.
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
            >
              Go to Homepage
            </button>
          </div>
        );

      case 'expired':
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Invitation Expired</h2>
            <p className="text-gray-600 mb-6">
              This invitation has expired. Please ask the team owner to send a new invitation.
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
            >
              Go to Homepage
            </button>
          </div>
        );

      case 'used':
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckIcon className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Already Accepted</h2>
            <p className="text-gray-600 mb-6">
              This invitation has already been accepted. You can sign in to access your account.
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
            >
              Sign In
            </button>
          </div>
        );

      case 'create-account':
        return (
          <div className="py-6">
            {/* Invitation Info */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <UserPlusIcon className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-emerald-800 font-medium">
                    {invitation?.owner?.full_name || 'A team owner'}
                    {invitation?.owner?.company_name && (
                      <span className="font-normal"> from {invitation.owner.company_name}</span>
                    )}
                  </p>
                  <p className="text-emerald-700 text-sm">
                    has invited you to join their team as a{' '}
                    <span className="font-semibold capitalize">{invitation?.team_member?.role}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Permissions Preview */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Your Permissions</h3>
              <div className="space-y-2">
                {invitation?.team_member?.permissions.view_jobs && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckIcon className="w-4 h-4 text-emerald-600" />
                    <span>View assigned jobs and details</span>
                  </div>
                )}
                {invitation?.team_member?.permissions.add_proof && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckIcon className="w-4 h-4 text-emerald-600" />
                    <span>Upload photos, videos, and documents</span>
                  </div>
                )}
                {invitation?.team_member?.permissions.manage_jobs && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckIcon className="w-4 h-4 text-emerald-600" />
                    <span>Create, edit, and manage jobs</span>
                  </div>
                )}
              </div>
            </div>

            {/* Create Account Form */}
            <form onSubmit={handleAcceptInvitation} className="space-y-4">
              {formError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={invitation?.team_member?.email || ''}
                  disabled
                  className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Create Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    placeholder="At least 8 characters"
                    className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="w-5 h-5" />
                    ) : (
                      <EyeIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Confirm your password"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={acceptingLoading}
                className="w-full px-4 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {acceptingLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    <CheckIcon className="w-5 h-5" />
                    Accept Invitation & Create Account
                  </>
                )}
              </button>
            </form>
          </div>
        );

      case 'success':
        return (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckIcon className="w-10 h-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to the Team!</h2>
            <p className="text-gray-600 mb-6">
              Your account has been created and you've been added to the team.
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-8 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
              <ShieldIcon className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
              ProJob Shield
            </span>
          </div>
          <p className="text-gray-500">Team Invitation</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
          {renderContent()}
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Protected by ProJob Shield's secure invitation system
        </p>
      </div>
    </div>
  );
};

export default AcceptInvitation;
