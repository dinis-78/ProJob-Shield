import React, { useState, useEffect } from 'react';
import { 
  UserGroupIcon, 
  UserPlusIcon, 
  MailIcon, 
  TrashIcon, 
  EditIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  ClockIcon,
  XIcon,
  SearchIcon,
  DotsVerticalIcon,
  ShieldIcon,
  KeyIcon
} from '@/components/icons/Icons';
import { Crown, Infinity, Zap, ArrowUpRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { TeamMember, TeamPermissions, User } from '@/types';
import InviteTeamMemberModal from '@/components/modals/InviteTeamMemberModal';
import AssignJobModal from '@/components/modals/AssignJobModal';
import TeamMemberLimitModal from '@/components/subscription/TeamMemberLimitModal';
import { checkTeamMemberLimit, SubscriptionTier, formatTeamLimitText, PLAN_LIMITS } from '@/lib/subscriptionLimits';

interface TeamSettingsProps {
  user: User;
}

const TeamSettings: React.FC<TeamSettingsProps> = ({ user }) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'pending' | 'inactive'>('all');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [showDropdown, setShowDropdown] = useState<string | null>(null);
  
  // Subscription state
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>('starter');
  const [maxTeamMembers, setMaxTeamMembers] = useState(5);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);

  useEffect(() => {
    fetchTeamMembers();
    fetchSubscriptionInfo();
  }, [user.id]);

  const fetchSubscriptionInfo = async () => {
    try {
      const { data: userData, error } = await supabase
        .from('users')
        .select('subscription_tier')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      const tier = (userData?.subscription_tier || 'starter') as SubscriptionTier;
      setSubscriptionTier(tier);
      
      const limits = PLAN_LIMITS[tier] || PLAN_LIMITS.starter;
      setMaxTeamMembers(limits.maxTeamMembersPerProject);
      setIsUnlimited(limits.maxTeamMembersPerProject === -1);
    } catch (err) {
      console.error('Error fetching subscription info:', err);
    }
  };

  const fetchTeamMembers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTeamMembers(data || []);
    } catch (err) {
      console.error('Error fetching team members:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInviteClick = () => {
    // Check if at limit before showing invite modal
    const activeCount = teamMembers.filter(m => m.status === 'active' || m.status === 'pending').length;
    const limitCheck = checkTeamMemberLimit(subscriptionTier, activeCount);
    
    if (!limitCheck.allowed) {
      setShowLimitModal(true);
    } else {
      setShowInviteModal(true);
    }
  };

  const handleMemberInvited = (member: TeamMember) => {
    setTeamMembers([member, ...teamMembers]);
  };

  const handleUpdatePermissions = async (memberId: string, permissions: TeamPermissions) => {
    try {
      const { error } = await supabase
        .from('team_members')
        .update({ permissions, updated_at: new Date().toISOString() })
        .eq('id', memberId);

      if (error) throw error;
      
      setTeamMembers(teamMembers.map(m => 
        m.id === memberId ? { ...m, permissions } : m
      ));
      setEditingMember(null);
    } catch (err) {
      console.error('Error updating permissions:', err);
    }
  };

  const handleUpdateRole = async (memberId: string, role: 'admin' | 'member' | 'viewer') => {
    let permissions: TeamPermissions;
    switch (role) {
      case 'admin':
        permissions = { view_jobs: true, add_proof: true, manage_jobs: true };
        break;
      case 'member':
        permissions = { view_jobs: true, add_proof: true, manage_jobs: false };
        break;
      case 'viewer':
        permissions = { view_jobs: true, add_proof: false, manage_jobs: false };
        break;
    }

    try {
      const { error } = await supabase
        .from('team_members')
        .update({ role, permissions, updated_at: new Date().toISOString() })
        .eq('id', memberId);

      if (error) throw error;
      
      setTeamMembers(teamMembers.map(m => 
        m.id === memberId ? { ...m, role, permissions } : m
      ));
      setShowDropdown(null);
    } catch (err) {
      console.error('Error updating role:', err);
    }
  };

  const handleResendInvite = async (member: TeamMember) => {
    try {
      // Generate new invitation token
      const invitationToken = crypto.randomUUID();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      const { error } = await supabase
        .from('team_invitations')
        .insert({
          team_member_id: member.id,
          invitation_token: invitationToken,
          expires_at: expiresAt.toISOString(),
        });

      if (error) throw error;
      alert('Invitation resent successfully!');
    } catch (err) {
      console.error('Error resending invite:', err);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this team member?')) return;

    try {
      const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', memberId);

      if (error) throw error;
      setTeamMembers(teamMembers.filter(m => m.id !== memberId));
    } catch (err) {
      console.error('Error removing member:', err);
    }
  };

  const handleToggleStatus = async (member: TeamMember) => {
    const newStatus = member.status === 'active' ? 'inactive' : 'active';
    try {
      const { error } = await supabase
        .from('team_members')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', member.id);

      if (error) throw error;
      setTeamMembers(teamMembers.map(m => 
        m.id === member.id ? { ...m, status: newStatus } : m
      ));
    } catch (err) {
      console.error('Error toggling status:', err);
    }
  };

  const filteredMembers = teamMembers.filter(member => {
    const matchesSearch = 
      member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (member.full_name?.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || member.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: teamMembers.length,
    active: teamMembers.filter(m => m.status === 'active').length,
    pending: teamMembers.filter(m => m.status === 'pending').length,
    inactive: teamMembers.filter(m => m.status === 'inactive').length,
  };

  const activeAndPendingCount = stats.active + stats.pending;
  const limitCheck = checkTeamMemberLimit(subscriptionTier, activeAndPendingCount);

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Management</h1>
          <p className="text-gray-500 mt-1">Manage your team members and their permissions</p>
        </div>
        <button
          onClick={handleInviteClick}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
        >
          <UserPlusIcon className="w-5 h-5" />
          Invite Member
        </button>
      </div>

      {/* Subscription Status Banner */}
      {isUnlimited ? (
        <div className="mb-6 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold flex items-center gap-2">
                  Enterprise Plan
                  <Infinity className="w-4 h-4" />
                </h3>
                <p className="text-purple-100 text-sm">Unlimited team members per project</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold">{stats.total}</span>
              <span className="text-purple-200 ml-1">members</span>
            </div>
          </div>
        </div>
      ) : (
        <div className={`mb-6 rounded-xl p-4 border ${
          limitCheck.remaining === 0 
            ? 'bg-amber-50 border-amber-200' 
            : limitCheck.remaining === 1
              ? 'bg-yellow-50 border-yellow-200'
              : 'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${
                limitCheck.remaining === 0 
                  ? 'bg-amber-100' 
                  : limitCheck.remaining === 1
                    ? 'bg-yellow-100'
                    : 'bg-blue-100'
              }`}>
                <Zap className={`w-5 h-5 ${
                  limitCheck.remaining === 0 
                    ? 'text-amber-600' 
                    : limitCheck.remaining === 1
                      ? 'text-yellow-600'
                      : 'text-blue-600'
                }`} />
              </div>
              <div>
                <h3 className={`font-semibold ${
                  limitCheck.remaining === 0 
                    ? 'text-amber-800' 
                    : limitCheck.remaining === 1
                      ? 'text-yellow-800'
                      : 'text-blue-800'
                }`}>
                  Starter Plan
                </h3>
                <p className={`text-sm ${
                  limitCheck.remaining === 0 
                    ? 'text-amber-600' 
                    : limitCheck.remaining === 1
                      ? 'text-yellow-600'
                      : 'text-blue-600'
                }`}>
                  {formatTeamLimitText(activeAndPendingCount, maxTeamMembers)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {limitCheck.remaining === 0 && (
                <span className="px-3 py-1 bg-amber-200 text-amber-800 text-sm font-medium rounded-full">
                  Limit reached
                </span>
              )}
              {limitCheck.remaining === 1 && (
                <span className="px-3 py-1 bg-yellow-200 text-yellow-800 text-sm font-medium rounded-full">
                  1 slot left
                </span>
              )}
              <button
                onClick={() => setShowLimitModal(true)}
                className="flex items-center gap-1 text-sm font-medium text-purple-600 hover:text-purple-700"
              >
                Upgrade
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="w-full bg-white/50 rounded-full h-2.5">
            <div 
              className={`h-2.5 rounded-full transition-all duration-300 ${
                limitCheck.remaining === 0 
                  ? 'bg-amber-500' 
                  : limitCheck.remaining === 1
                    ? 'bg-yellow-500'
                    : 'bg-blue-500'
              }`}
              style={{ width: `${Math.min((activeAndPendingCount / maxTeamMembers) * 100, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <UserGroupIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
              <div className="text-sm text-gray-500">Total Members</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircleIcon className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stats.active}</div>
              <div className="text-sm text-gray-500">Active</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <ClockIcon className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stats.pending}</div>
              <div className="text-sm text-gray-500">Pending</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <XIcon className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{stats.inactive}</div>
              <div className="text-sm text-gray-500">Inactive</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-6">
        <div className="p-4 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'active', 'pending', 'inactive'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2.5 rounded-xl font-medium transition-colors capitalize ${
                  filterStatus === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Team Members List */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="text-center py-12">
            <UserGroupIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No team members found</h3>
            <p className="text-gray-500 mb-4">
              {searchQuery || filterStatus !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Invite your first team member to get started'}
            </p>
            {!searchQuery && filterStatus === 'all' && (
              <button
                onClick={handleInviteClick}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                <UserPlusIcon className="w-5 h-5" />
                Invite Member
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredMembers.map((member) => (
              <div key={member.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {(member.full_name || member.email).charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {member.full_name || 'Unnamed'}
                      </h3>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                        member.status === 'active' ? 'bg-green-100 text-green-700' :
                        member.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {member.status}
                      </span>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                        member.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                        member.role === 'member' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {member.role}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{member.email}</p>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-xs text-gray-400">
                        Invited {new Date(member.invited_at).toLocaleDateString()}
                      </span>
                      {member.permissions && (
                        <div className="flex items-center gap-2">
                          {member.permissions.view_jobs && (
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">View</span>
                          )}
                          {member.permissions.add_proof && (
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">Add Proof</span>
                          )}
                          {member.permissions.manage_jobs && (
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">Manage</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedMember(member);
                        setShowAssignModal(true);
                      }}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Assign Jobs"
                    >
                      <BriefcaseIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setEditingMember(member)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit Permissions"
                    >
                      <KeyIcon className="w-5 h-5" />
                    </button>
                    
                    {/* Dropdown Menu */}
                    <div className="relative">
                      <button
                        onClick={() => setShowDropdown(showDropdown === member.id ? null : member.id)}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <DotsVerticalIcon className="w-5 h-5" />
                      </button>
                      
                      {showDropdown === member.id && (
                        <>
                          <div 
                            className="fixed inset-0 z-10" 
                            onClick={() => setShowDropdown(null)} 
                          />
                          <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20">
                            <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase">
                              Change Role
                            </div>
                            {(['viewer', 'member', 'admin'] as const).map((role) => (
                              <button
                                key={role}
                                onClick={() => handleUpdateRole(member.id, role)}
                                className={`w-full px-3 py-2 text-left text-sm hover:bg-gray-50 capitalize ${
                                  member.role === role ? 'text-blue-600 font-medium' : 'text-gray-700'
                                }`}
                              >
                                {role}
                              </button>
                            ))}
                            <div className="border-t border-gray-100 my-1" />
                            {member.status === 'pending' && (
                              <button
                                onClick={() => handleResendInvite(member)}
                                className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                              >
                                <MailIcon className="w-4 h-4" />
                                Resend Invite
                              </button>
                            )}
                            <button
                              onClick={() => handleToggleStatus(member)}
                              className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                            >
                              {member.status === 'active' ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              onClick={() => handleRemoveMember(member.id)}
                              className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                            >
                              <TrashIcon className="w-4 h-4" />
                              Remove
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Permission Roles Legend */}
      <div className="mt-8 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-100">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <ShieldIcon className="w-5 h-5 text-blue-600" />
          Role Permissions Guide
        </h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                Viewer
              </span>
            </div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li className="flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 text-green-500" />
                View assigned jobs
              </li>
              <li className="flex items-center gap-2">
                <XIcon className="w-4 h-4 text-red-400" />
                Cannot add proof
              </li>
              <li className="flex items-center gap-2">
                <XIcon className="w-4 h-4 text-red-400" />
                Cannot manage jobs
              </li>
            </ul>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                Member
              </span>
            </div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li className="flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 text-green-500" />
                View assigned jobs
              </li>
              <li className="flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 text-green-500" />
                Add proof entries
              </li>
              <li className="flex items-center gap-2">
                <XIcon className="w-4 h-4 text-red-400" />
                Cannot manage jobs
              </li>
            </ul>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-purple-100 text-purple-700">
                Admin
              </span>
            </div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li className="flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 text-green-500" />
                View all jobs
              </li>
              <li className="flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 text-green-500" />
                Add proof entries
              </li>
              <li className="flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 text-green-500" />
                Create & manage jobs
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modals */}
      <InviteTeamMemberModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        ownerId={user.id}
        ownerName={user.full_name}
        companyName={user.company_name}
        onMemberInvited={handleMemberInvited}
      />

      {selectedMember && (
        <AssignJobModal
          isOpen={showAssignModal}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedMember(null);
          }}
          teamMember={selectedMember}
          ownerId={user.id}
          onAssignmentChanged={fetchTeamMembers}
        />
      )}

      {/* Edit Permissions Modal */}
      {editingMember && (
        <EditPermissionsModal
          member={editingMember}
          onClose={() => setEditingMember(null)}
          onSave={(permissions) => handleUpdatePermissions(editingMember.id, permissions)}
        />
      )}

      {/* Team Member Limit Modal */}
      <TeamMemberLimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        currentCount={activeAndPendingCount}
        maxMembers={maxTeamMembers}
        tier={subscriptionTier}
      />
    </div>
  );
};

// Edit Permissions Modal Component
interface EditPermissionsModalProps {
  member: TeamMember;
  onClose: () => void;
  onSave: (permissions: TeamPermissions) => void;
}

const EditPermissionsModal: React.FC<EditPermissionsModalProps> = ({ member, onClose, onSave }) => {
  const [permissions, setPermissions] = useState<TeamPermissions>(member.permissions);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Edit Permissions</h2>
            <p className="text-sm text-gray-500">{member.full_name || member.email}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
            <input
              type="checkbox"
              checked={permissions.view_jobs}
              onChange={(e) => setPermissions({ ...permissions, view_jobs: e.target.checked })}
              className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <div>
              <div className="font-medium text-gray-900">View Jobs</div>
              <div className="text-sm text-gray-500">Can view assigned jobs</div>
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
              <div className="text-sm text-gray-500">Can upload photos, videos, documents</div>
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

        <div className="flex gap-3 p-6 border-t border-gray-100">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(permissions)}
            className="flex-1 px-4 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeamSettings;
