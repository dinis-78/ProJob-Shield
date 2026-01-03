import React, { useState, useEffect } from 'react';
import { XIcon, UserGroupIcon, CheckIcon, SearchIcon, AlertTriangleIcon } from '@/components/icons/Icons';
import { Crown, Infinity, Zap, ArrowUpRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { TeamMember, Job } from '@/types';
import { checkTeamMemberLimit, SubscriptionTier, formatTeamLimitText, PLAN_LIMITS } from '@/lib/subscriptionLimits';
import TeamMemberLimitModal from '@/components/subscription/TeamMemberLimitModal';

interface AssignTeamToJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: Job;
  ownerId: string;
  onAssignmentChanged: () => void;
}

const AssignTeamToJobModal: React.FC<AssignTeamToJobModalProps> = ({
  isOpen,
  onClose,
  job,
  ownerId,
  onAssignmentChanged,
}) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [assignedMemberIds, setAssignedMemberIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Subscription state
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>('starter');
  const [maxTeamMembers, setMaxTeamMembers] = useState(5);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchTeamMembersAndAssignments();
      fetchSubscriptionInfo();
    }
  }, [isOpen, job.id]);

  const fetchSubscriptionInfo = async () => {
    try {
      const { data: userData, error } = await supabase
        .from('users')
        .select('subscription_tier')
        .eq('id', ownerId)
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

  const fetchTeamMembersAndAssignments = async () => {
    setLoading(true);
    try {
      // Fetch all team members for the owner
      const { data: membersData, error: membersError } = await supabase
        .from('team_members')
        .select('*')
        .eq('owner_id', ownerId)
        .in('status', ['active', 'pending'])
        .order('full_name', { ascending: true });

      if (membersError) throw membersError;
      setTeamMembers(membersData || []);

      // Fetch current assignments for this job
      const { data: assignmentsData, error: assignmentsError } = await supabase
        .from('team_job_assignments')
        .select('team_member_id')
        .eq('job_id', job.id);

      if (assignmentsError) throw assignmentsError;
      
      const assignedIds = new Set(assignmentsData?.map(a => a.team_member_id) || []);
      setAssignedMemberIds(assignedIds);
    } catch (err) {
      console.error('Error fetching team members:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleMemberAssignment = async (memberId: string) => {
    const isCurrentlyAssigned = assignedMemberIds.has(memberId);
    
    // If trying to add and at limit, show upgrade modal
    if (!isCurrentlyAssigned && !isUnlimited) {
      const limitCheck = checkTeamMemberLimit(subscriptionTier, assignedMemberIds.size);
      if (!limitCheck.allowed) {
        setShowLimitModal(true);
        return;
      }
    }
    
    setSaving(true);
    try {
      if (isCurrentlyAssigned) {
        // Remove assignment
        const { error } = await supabase
          .from('team_job_assignments')
          .delete()
          .eq('team_member_id', memberId)
          .eq('job_id', job.id);

        if (error) throw error;
        
        setAssignedMemberIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(memberId);
          return newSet;
        });
      } else {
        // Add assignment
        const { error } = await supabase
          .from('team_job_assignments')
          .insert({
            team_member_id: memberId,
            job_id: job.id,
            assigned_by: ownerId,
          });

        if (error) throw error;
        
        setAssignedMemberIds(prev => new Set([...prev, memberId]));

        // Create notification for the team member assignment
        const member = teamMembers.find(m => m.id === memberId);
        if (member) {
          await supabase.from('notifications').insert({
            user_id: ownerId,
            type: 'team_assignment',
            title: 'Team Member Assigned',
            message: `${member.full_name || member.email} has been assigned to ${job.title}`,
            job_id: job.id,
            read: false,
          });
        }
      }

      onAssignmentChanged();
    } catch (err) {
      console.error('Error toggling assignment:', err);
    } finally {
      setSaving(false);
    }
  };

  const filteredMembers = teamMembers.filter(member =>
    member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (member.full_name?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const currentAssignedCount = assignedMemberIds.size;
  const limitCheck = checkTeamMemberLimit(subscriptionTier, currentAssignedCount);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <UserGroupIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Assign Team</h2>
                <p className="text-sm text-gray-500 truncate max-w-[200px]">
                  {job.title}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Team Member Limit Banner */}
          {isUnlimited ? (
            <div className="mx-4 mt-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-3 border border-purple-200">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-800 flex items-center gap-1">
                  Enterprise: Unlimited team members
                  <Infinity className="w-4 h-4" />
                </span>
              </div>
            </div>
          ) : (
            <div className={`mx-4 mt-4 rounded-xl p-3 border ${
              limitCheck.remaining === 0 
                ? 'bg-amber-50 border-amber-200' 
                : limitCheck.remaining === 1
                  ? 'bg-yellow-50 border-yellow-200'
                  : 'bg-blue-50 border-blue-200'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Zap className={`w-4 h-4 ${
                    limitCheck.remaining === 0 
                      ? 'text-amber-600' 
                      : limitCheck.remaining === 1
                        ? 'text-yellow-600'
                        : 'text-blue-600'
                  }`} />
                  <span className={`text-sm font-medium ${
                    limitCheck.remaining === 0 
                      ? 'text-amber-800' 
                      : limitCheck.remaining === 1
                        ? 'text-yellow-800'
                        : 'text-blue-800'
                  }`}>
                    {formatTeamLimitText(currentAssignedCount, maxTeamMembers)}
                  </span>
                </div>
                {limitCheck.remaining === 0 && (
                  <button
                    onClick={() => setShowLimitModal(true)}
                    className="flex items-center gap-1 text-xs font-medium text-purple-600 hover:text-purple-700"
                  >
                    Upgrade
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>
              
              {/* Progress bar */}
              <div className="w-full bg-white/50 rounded-full h-1.5">
                <div 
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    limitCheck.remaining === 0 
                      ? 'bg-amber-500' 
                      : limitCheck.remaining === 1
                        ? 'bg-yellow-500'
                        : 'bg-blue-500'
                  }`}
                  style={{ width: `${Math.min((currentAssignedCount / maxTeamMembers) * 100, 100)}%` }}
                />
              </div>
              
              {limitCheck.remaining === 0 && (
                <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                  <AlertTriangleIcon className="w-3 h-3" />
                  Upgrade to Enterprise for unlimited team members
                </p>
              )}
            </div>
          )}

          {/* Search */}
          <div className="p-4 border-b border-gray-100">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search team members..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          {/* Team Members List */}
          <div className="flex-1 overflow-y-auto p-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredMembers.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                {searchQuery ? 'No team members match your search' : 'No team members available'}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredMembers.map((member) => {
                  const isAssigned = assignedMemberIds.has(member.id);
                  const canAssign = isAssigned || isUnlimited || limitCheck.allowed;
                  
                  return (
                    <button
                      key={member.id}
                      onClick={() => toggleMemberAssignment(member.id)}
                      disabled={saving || (!isAssigned && !canAssign)}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                        isAssigned
                          ? 'border-blue-500 bg-blue-50'
                          : canAssign
                            ? 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            : 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          isAssigned ? 'bg-blue-500 text-white' : 'bg-gray-200'
                        }`}>
                          {isAssigned && <CheckIcon className="w-4 h-4" />}
                        </div>
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0">
                          {(member.full_name || member.email).charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className={`font-semibold truncate ${isAssigned ? 'text-blue-700' : 'text-gray-900'}`}>
                              {member.full_name || 'Unnamed'}
                            </h3>
                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                              member.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                              member.role === 'member' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {member.role}
                            </span>
                          </div>
                          <p className={`text-sm truncate ${isAssigned ? 'text-blue-600' : 'text-gray-500'}`}>
                            {member.email}
                          </p>
                        </div>
                        {!isAssigned && !canAssign && (
                          <span className="text-xs text-amber-600 font-medium">Limit reached</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-gray-100 bg-gray-50">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                {assignedMemberIds.size} team member{assignedMemberIds.size !== 1 ? 's' : ''} assigned
                {!isUnlimited && (
                  <span className="text-gray-400"> (max {maxTeamMembers})</span>
                )}
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Team Member Limit Modal */}
      <TeamMemberLimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        currentCount={currentAssignedCount}
        maxMembers={maxTeamMembers}
        tier={subscriptionTier}
        projectName={job.title}
      />
    </>
  );
};

export default AssignTeamToJobModal;
