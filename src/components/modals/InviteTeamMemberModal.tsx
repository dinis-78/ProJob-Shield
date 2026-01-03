import React, { useState, useEffect } from 'react';
import { XIcon, MailIcon, UserPlusIcon, CheckIcon, LinkIcon, CopyIcon, AlertTriangleIcon } from '@/components/icons/Icons';
import { supabase } from '@/lib/supabase';
import { TeamMember, TeamPermissions } from '@/types';
import { checkTeamMemberLimit, SubscriptionTier, formatTeamLimitText } from '@/lib/subscriptionLimits';
import TeamMemberLimitModal from '@/components/subscription/TeamMemberLimitModal';

interface InviteTeamMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownerId: string;
  ownerName?: string;
  companyName?: string;
  onMemberInvited: (member: TeamMember) => void;
}

const InviteTeamMemberModal: React.FC<InviteTeamMemberModalProps> = ({
  isOpen,
  onClose,
  ownerId,
  ownerName = 'A team member',
  companyName,
  onMemberInvited,
}) => {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'admin' | 'member' | 'viewer'>('member');
  const [permissions, setPermissions] = useState<TeamPermissions>({
    view_jobs: true,
    add_proof: false,
    manage_jobs: false,
  });
  const [loading, setLoading] = useState(false);
  const [checkingLimit, setCheckingLimit] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [invitationUrl, setInvitationUrl] = useState('');
  const [copied, setCopied] = useState(false);
  
  // Subscription limit state
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>('starter');
  const [currentTeamCount, setCurrentTeamCount] = useState(0);
  const [maxTeamMembers, setMaxTeamMembers] = useState(5);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [limitCheckPassed, setLimitCheckPassed] = useState(false);

  // Check subscription limits when modal opens
  useEffect(() => {
    if (isOpen) {
      checkSubscriptionLimits();
    }
  }, [isOpen, ownerId]);

  const checkSubscriptionLimits = async () => {
    setCheckingLimit(true);
    try {
      // Fetch user's subscription tier
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('subscription_tier')
        .eq('id', ownerId)
        .single();

      const tier = (userData?.subscription_tier || 'starter') as SubscriptionTier;
      setSubscriptionTier(tier);

      // Count current team members
      const { count, error: countError } = await supabase
        .from('team_members')
        .select('*', { count: 'exact', head: true })
        .eq('owner_id', ownerId)
        .in('status', ['active', 'pending']);

      if (countError) throw countError;

      const currentCount = count || 0;
      setCurrentTeamCount(currentCount);

      // Check the limit
      const limitCheck = checkTeamMemberLimit(tier, currentCount);
      setMaxTeamMembers(limitCheck.maxMembers);
      setIsUnlimited(limitCheck.isUnlimited);
      setLimitCheckPassed(limitCheck.allowed);

      // If at limit, show the upgrade modal
      if (!limitCheck.allowed) {
        setShowLimitModal(true);
      }
    } catch (err) {
      console.error('Error checking subscription limits:', err);
      // Default to allowing if check fails
      setLimitCheckPassed(true);
    } finally {
      setCheckingLimit(false);
    }
  };

  const handleRoleChange = (newRole: 'admin' | 'member' | 'viewer') => {
    setRole(newRole);
    // Set default permissions based on role
    switch (newRole) {
      case 'admin':
        setPermissions({ view_jobs: true, add_proof: true, manage_jobs: true });
        break;
      case 'member':
        setPermissions({ view_jobs: true, add_proof: true, manage_jobs: false });
        break;
      case 'viewer':
        setPermissions({ view_jobs: true, add_proof: false, manage_jobs: false });
        break;
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(invitationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Double-check limit before submitting
    if (!limitCheckPassed && !isUnlimited) {
      setShowLimitModal(true);
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      // Create team member record
      const { data: memberData, error: memberError } = await supabase
        .from('team_members')
        .insert({
          owner_id: ownerId,
          email: email.toLowerCase().trim(),
          full_name: fullName.trim() || null,
          role,
          permissions,
          status: 'pending',
        })
        .select()
        .single();

      if (memberError) {
        if (memberError.code === '23505') {
          throw new Error('This email has already been invited to your team.');
        }
        throw memberError;
      }

      // Generate invitation token
      const invitationToken = crypto.randomUUID();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiration

      const { data: inviteData, error: inviteError } = await supabase
        .from('team_invitations')
        .insert({
          team_member_id: memberData.id,
          invitation_token: invitationToken,
          expires_at: expiresAt.toISOString(),
        })
        .select()
        .single();

      if (inviteError) throw inviteError;

      // Build invitation URL
      const baseUrl = window.location.origin;
      const inviteUrl = `${baseUrl}/accept-invitation?token=${invitationToken}`;
      setInvitationUrl(inviteUrl);

      // Send invitation email via edge function
      const { data: emailResult, error: emailError } = await supabase.functions.invoke('send-team-invitation', {
        body: {
          invitationId: inviteData.id,
          teamMemberId: memberData.id,
          inviteeEmail: email.toLowerCase().trim(),
          inviteeName: fullName.trim() || null,
          inviterName: ownerName,
          inviterCompany: companyName,
          role,
          invitationToken,
          baseUrl,
        },
      });

      if (emailError) {
        console.error('Email sending error:', emailError);
        // Don't fail the whole process if email fails
      }

      // Update invitation record with email status
      if (emailResult?.emailSent) {
        await supabase
          .from('team_invitations')
          .update({
            email_sent: true,
            email_sent_at: new Date().toISOString(),
          })
          .eq('id', inviteData.id);
      }

      // Create notification for the owner
      await supabase.from('notifications').insert({
        user_id: ownerId,
        type: 'team_invite',
        title: 'Team Invitation Sent',
        message: `Invitation sent to ${email}`,
        read: false,
      });

      // Log activity
      await supabase.from('activity_logs').insert({
        user_id: ownerId,
        action_type: 'team_invite_sent',
        entity_type: 'team_member',
        entity_id: memberData.id,
        description: `Sent team invitation to ${email} as ${role}`,
        metadata: { email, role, permissions },
      });

      setSuccess(true);
      setCurrentTeamCount(prev => prev + 1); // Update local count
      onMemberInvited(memberData as TeamMember);

    } catch (err: any) {
      setError(err.message || 'Failed to send invitation');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setEmail('');
    setFullName('');
    setRole('member');
    setPermissions({ view_jobs: true, add_proof: false, manage_jobs: false });
    setSuccess(false);
    setInvitationUrl('');
    setError('');
    setShowLimitModal(false);
    onClose();
  };

  if (!isOpen) return null;

  // Show limit modal if at limit
  if (showLimitModal && !limitCheckPassed) {
    return (
      <TeamMemberLimitModal
        isOpen={true}
        onClose={handleClose}
        currentCount={currentTeamCount}
        maxMembers={maxTeamMembers}
        tier={subscriptionTier}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} />
      
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <UserPlusIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Invite Team Member</h2>
              <p className="text-sm text-gray-500">Add someone to your team</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Loading State */}
        {checkingLimit ? (
          <div className="p-8 flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-500">Checking subscription limits...</p>
          </div>
        ) : success ? (
          /* Success State */
          <div className="p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckIcon className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Invitation Sent!</h3>
              <p className="text-gray-600">
                An invitation has been sent to <span className="font-medium">{email}</span>
              </p>
            </div>

            {/* Invitation Link Section */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <LinkIcon className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Invitation Link</span>
              </div>
              <p className="text-xs text-gray-500 mb-3">
                You can also share this link directly with your team member:
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={invitationUrl}
                  readOnly
                  className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 truncate"
                />
                <button
                  onClick={handleCopyLink}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2 ${
                    copied
                      ? 'bg-green-100 text-green-700'
                      : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  }`}
                >
                  {copied ? (
                    <>
                      <CheckIcon className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <CopyIcon className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <h4 className="font-medium text-blue-800 mb-2">What happens next?</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Your team member will receive an email with the invitation</li>
                <li>• They can click the link to create their account</li>
                <li>• Once accepted, they'll be automatically added to your team</li>
                <li>• The invitation expires in 7 days</li>
              </ul>
            </div>

            <button
              onClick={handleClose}
              className="w-full px-4 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Team Member Usage Banner */}
            {!isUnlimited && (
              <div className={`p-4 rounded-xl border ${
                currentTeamCount >= maxTeamMembers - 1 
                  ? 'bg-amber-50 border-amber-200' 
                  : 'bg-blue-50 border-blue-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserPlusIcon className={`w-5 h-5 ${
                      currentTeamCount >= maxTeamMembers - 1 ? 'text-amber-600' : 'text-blue-600'
                    }`} />
                    <span className={`text-sm font-medium ${
                      currentTeamCount >= maxTeamMembers - 1 ? 'text-amber-800' : 'text-blue-800'
                    }`}>
                      {formatTeamLimitText(currentTeamCount, maxTeamMembers)}
                    </span>
                  </div>
                  {currentTeamCount >= maxTeamMembers - 1 && (
                    <span className="text-xs text-amber-600 font-medium">Last slot!</span>
                  )}
                </div>
                {/* Progress bar */}
                <div className="mt-2 w-full bg-white/50 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      currentTeamCount >= maxTeamMembers - 1 ? 'bg-amber-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${Math.min((currentTeamCount / maxTeamMembers) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Unlimited Banner for Enterprise */}
            {isUnlimited && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  <span className="text-sm font-medium text-purple-800">
                    Enterprise: Unlimited team members
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-start gap-2">
                <AlertTriangleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <div className="relative">
                <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="teammate@example.com"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name (Optional)
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Role
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'viewer', label: 'Viewer', desc: 'Can only view' },
                  { id: 'member', label: 'Member', desc: 'Can add proof' },
                  { id: 'admin', label: 'Admin', desc: 'Full access' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRoleChange(r.id as 'admin' | 'member' | 'viewer')}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      role === r.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`font-semibold ${role === r.id ? 'text-blue-700' : 'text-gray-900'}`}>
                      {r.label}
                    </div>
                    <div className={`text-xs ${role === r.id ? 'text-blue-600' : 'text-gray-500'}`}>
                      {r.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Permissions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Permissions
              </label>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={permissions.view_jobs}
                    onChange={(e) => setPermissions({ ...permissions, view_jobs: e.target.checked })}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div>
                    <div className="font-medium text-gray-900">View Jobs</div>
                    <div className="text-sm text-gray-500">Can view assigned jobs and their details</div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={permissions.add_proof}
                    onChange={(e) => setPermissions({ ...permissions, add_proof: e.target.checked })}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div>
                    <div className="font-medium text-gray-900">Add Proof</div>
                    <div className="text-sm text-gray-500">Can upload photos, videos, and documents</div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={permissions.manage_jobs}
                    onChange={(e) => setPermissions({ ...permissions, manage_jobs: e.target.checked })}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div>
                    <div className="font-medium text-gray-900">Manage Jobs</div>
                    <div className="text-sm text-gray-500">Can create, edit, and delete jobs</div>
                  </div>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !email}
                className="flex-1 px-4 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <MailIcon className="w-5 h-5" />
                    Send Invitation
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default InviteTeamMemberModal;
