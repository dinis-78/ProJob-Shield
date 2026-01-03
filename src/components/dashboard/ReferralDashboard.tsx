import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { User } from '@/types';
import { 
  Gift, 
  Copy, 
  Check, 
  Mail, 
  Share2, 
  Users, 
  DollarSign, 
  Clock, 
  CheckCircle, 
  XCircle,
  Link as LinkIcon,
  Twitter,
  Linkedin,
  Send,
  TrendingUp,
  Award,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

interface ReferralDashboardProps {
  user: User;
}

interface Referral {
  id: string;
  referral_code: string;
  referee_email: string | null;
  status: 'pending' | 'signed_up' | 'converted' | 'expired' | 'cancelled';
  reward_amount: number;
  reward_status: 'pending' | 'credited' | 'paid_out' | 'cancelled';
  signed_up_at: string | null;
  converted_at: string | null;
  created_at: string;
}

interface ReferralStats {
  totalInvitations: number;
  pendingInvitations: number;
  successfulSignups: number;
  conversions: number;
  totalCreditsEarned: number;
  availableCredits: number;
}

const ReferralDashboard: React.FC<ReferralDashboardProps> = ({ user }) => {
  const [referralCode, setReferralCode] = useState<string>('');
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [stats, setStats] = useState<ReferralStats>({
    totalInvitations: 0,
    pendingInvitations: 0,
    successfulSignups: 0,
    conversions: 0,
    totalCreditsEarned: 0,
    availableCredits: 0,
  });
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [sendingInvite, setSendingInvite] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'invitations' | 'rewards'>('overview');
  const referralLink = `${window.location.origin}?ref=${referralCode}`;

  const generateReferralCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const initializeReferralCode = () => {
    // Generate a simple referral code based on user ID
    const code = `REF${user.id.slice(0, 6).toUpperCase()}`;
    setReferralCode(code);
    setLoading(false);
  };

  useEffect(() => {
    initializeReferralCode();
  }, [user.id]);

  const copyToClipboard = async () => {

    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      toast.success('Referral link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  const sendEmailInvite = async () => {
    if (!inviteEmail || !inviteEmail.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setSendingInvite(true);
    try {
      // Create a referral record
      const { error } = await supabase
        .from('referrals')
        .insert({
          referrer_id: user.id,
          referral_code: referralCode,
          referee_email: inviteEmail,
          status: 'pending',
        });

      if (error) throw error;

      // In a real app, you'd send an email here via edge function
      toast.success(`Invitation sent to ${inviteEmail}!`);
      setInviteEmail('');
      fetchReferrals();
    } catch (err) {
      console.error('Error sending invite:', err);
      toast.error('Failed to send invitation');
    } finally {
      setSendingInvite(false);
    }
  };

  const shareOnTwitter = () => {
    const text = `Join me on ProJob Shield - the best project management platform for contractors! Use my referral link to get started: ${referralLink}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareOnLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}`, '_blank');
  };

  const shareViaEmail = () => {
    const subject = `Join me on ProJob Shield`;
    const body = `Hey!\n\nI've been using ProJob Shield for managing my construction projects and it's been amazing. I thought you might find it useful too.\n\nUse my referral link to sign up: ${referralLink}\n\nBest regards,\n${user.full_name}`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: <Clock className="w-3 h-3" /> },
      signed_up: { bg: 'bg-blue-100', text: 'text-blue-700', icon: <Users className="w-3 h-3" /> },
      converted: { bg: 'bg-green-100', text: 'text-green-700', icon: <CheckCircle className="w-3 h-3" /> },
      expired: { bg: 'bg-gray-100', text: 'text-gray-700', icon: <XCircle className="w-3 h-3" /> },
      cancelled: { bg: 'bg-red-100', text: 'text-red-700', icon: <XCircle className="w-3 h-3" /> },
    };
    const style = styles[status] || styles.pending;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
        {style.icon}
        {status.replace('_', ' ')}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
            <Gift className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Referral Program</h1>
            <p className="text-gray-600">Invite friends and earn $10 for each successful referral</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Send className="w-5 h-5 text-blue-600" />
            </div>
            <span className="text-xs font-medium text-gray-500">Total</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.totalInvitations}</div>
          <div className="text-sm text-gray-500">Invitations Sent</div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-xs font-medium text-gray-500">Signups</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.successfulSignups}</div>
          <div className="text-sm text-gray-500">Successful Signups</div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-xs font-medium text-gray-500">Converted</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.conversions}</div>
          <div className="text-sm text-gray-500">Paid Conversions</div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <span className="text-xs font-medium text-gray-500">Earned</span>
          </div>
          <div className="text-2xl font-bold text-emerald-600">${stats.totalCreditsEarned.toFixed(2)}</div>
          <div className="text-sm text-gray-500">Total Credits Earned</div>
        </div>
      </div>

      {/* Referral Link Card */}
      <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-pink-600 rounded-2xl p-6 mb-8 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5" />
              <span className="text-purple-200 font-medium">Your Unique Referral Link</span>
            </div>
            <p className="text-white/80 text-sm mb-4">
              Share this link with friends. When they sign up and upgrade to a paid plan, you'll earn $10 in credits!
            </p>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur rounded-lg p-3">
              <LinkIcon className="w-4 h-4 text-purple-200 flex-shrink-0" />
              <span className="text-sm font-mono truncate flex-1">{referralLink}</span>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-1 px-3 py-1.5 bg-white text-purple-700 rounded-lg text-sm font-medium hover:bg-purple-50 transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="text-purple-200 text-sm font-medium">Share via</span>
            <div className="flex gap-2">
              <button
                onClick={shareOnTwitter}
                className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors"
                title="Share on Twitter"
              >
                <Twitter className="w-5 h-5" />
              </button>
              <button
                onClick={shareOnLinkedIn}
                className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors"
                title="Share on LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </button>
              <button
                onClick={shareViaEmail}
                className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors"
                title="Share via Email"
              >
                <Mail className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {[
          { id: 'overview', label: 'Overview', icon: Award },
          { id: 'invitations', label: 'Invitations', icon: Send },
          { id: 'rewards', label: 'Rewards', icon: Gift },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-purple-600 text-purple-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* How It Works */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">How It Works</h3>
            <div className="space-y-4">
              {[
                { step: 1, title: 'Share Your Link', desc: 'Send your unique referral link to friends and colleagues' },
                { step: 2, title: 'They Sign Up', desc: 'Your friend creates a free account using your link' },
                { step: 3, title: 'They Upgrade', desc: 'When they subscribe to a paid plan, you earn $10' },
                { step: 4, title: 'Get Rewarded', desc: 'Credits are added to your account automatically' },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-purple-600 font-bold text-sm">{item.step}</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{item.title}</h4>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Send Direct Invite */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Send Direct Invitation</h3>
            <p className="text-sm text-gray-500 mb-4">
              Enter your friend's email address and we'll send them a personalized invitation.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="friend@example.com"
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
              <button
                onClick={sendEmailInvite}
                disabled={sendingInvite || !inviteEmail}
                className="px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {sendingInvite ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Send
              </button>
            </div>

            {/* Available Credits */}
            <div className="mt-6 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-emerald-600 font-medium">Available Credits</p>
                  <p className="text-2xl font-bold text-emerald-700">${stats.availableCredits.toFixed(2)}</p>
                </div>
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
              <p className="text-xs text-emerald-600 mt-2">
                Credits can be applied to your next subscription payment
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'invitations' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">All Invitations</h3>
          </div>
          {referrals.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {referrals.map((referral) => (
                <div key={referral.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                        <Mail className="w-5 h-5 text-gray-500" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {referral.referee_email || 'Link shared'}
                        </p>
                        <p className="text-sm text-gray-500">
                          Invited on {new Date(referral.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {referral.status === 'converted' && (
                        <span className="text-emerald-600 font-medium">+$10.00</span>
                      )}
                      {getStatusBadge(referral.status)}
                    </div>
                  </div>
                  {referral.signed_up_at && (
                    <div className="mt-2 ml-14 text-sm text-gray-500">
                      Signed up: {new Date(referral.signed_up_at).toLocaleDateString()}
                      {referral.converted_at && (
                        <span className="ml-4">
                          Converted: {new Date(referral.converted_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No invitations yet</h3>
              <p className="text-gray-500 mb-4">Start sharing your referral link to invite friends!</p>
              <button
                onClick={copyToClipboard}
                className="px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
              >
                Copy Referral Link
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'rewards' && (
        <div className="space-y-6">
          {/* Rewards Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="text-sm text-gray-500 mb-1">Total Earned</div>
              <div className="text-2xl font-bold text-gray-900">${stats.totalCreditsEarned.toFixed(2)}</div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="text-sm text-gray-500 mb-1">Available Balance</div>
              <div className="text-2xl font-bold text-emerald-600">${stats.availableCredits.toFixed(2)}</div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="text-sm text-gray-500 mb-1">Pending Rewards</div>
              <div className="text-2xl font-bold text-yellow-600">
                ${(stats.successfulSignups - stats.conversions) * 10}.00
              </div>
            </div>
          </div>

          {/* Reward History */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">Reward History</h3>
            </div>
            {referrals.filter(r => r.status === 'converted').length > 0 ? (
              <div className="divide-y divide-gray-100">
                {referrals
                  .filter(r => r.status === 'converted')
                  .map((referral) => (
                    <div key={referral.id} className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                          <Gift className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Referral Reward</p>
                          <p className="text-sm text-gray-500">
                            {referral.referee_email || 'Anonymous user'} upgraded
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-emerald-600">+${referral.reward_amount.toFixed(2)}</p>
                        <p className="text-xs text-gray-500">
                          {referral.converted_at && new Date(referral.converted_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Gift className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No rewards yet</h3>
                <p className="text-gray-500">
                  When your referrals upgrade to a paid plan, you'll see your rewards here.
                </p>
              </div>
            )}
          </div>

          {/* How to Use Credits */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-3">How to Use Your Credits</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                <span>Go to <strong>Billing & Subscription</strong> and click "Upgrade Now" or "Change Plan"</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                <span>Select your desired plan and you'll see your available credits in the checkout</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                <span>Toggle the credits switch to apply them and reduce your payment amount</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                <span>Credits never expire as long as your account is active</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                <span>You can accumulate unlimited credits through referrals</span>
              </li>
            </ul>
            
            {stats.availableCredits > 0 && (
              <div className="mt-4 pt-4 border-t border-purple-200">
                <a 
                  href="/dashboard?tab=billing" 
                  className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition-colors"
                >
                  <DollarSign className="w-4 h-4" />
                  Use Credits Now - ${stats.availableCredits.toFixed(2)} Available
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReferralDashboard;
