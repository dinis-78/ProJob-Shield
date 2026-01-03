import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  HistoryIcon,
  CameraIcon,
  BriefcaseIcon,
  UserPlusIcon,
  DocumentIcon,
  ShareIcon,
  ScaleIcon,
  FilterIcon,
  SearchIcon,
  RefreshIcon,
} from '@/components/icons/Icons';
import { teamMemberData, contractorImages, subcontractorImages } from '@/data/sampleData';

interface ActivityLogEntry {
  id: string;
  user_id: string;
  user_name?: string;
  user_image?: string;
  action_type: string;
  entity_type: string;
  entity_id: string | null;
  description: string;
  metadata: Record<string, any>;
  created_at: string;
}

interface ActivityLogProps {
  userId: string;
}

// Map of user IDs to their info for demo purposes
const userInfoMap: Record<string, { name: string; image: string; role: string }> = {
  'user-1': { name: 'John Builder', image: contractorImages[0], role: 'Owner' },
  'user-2': { name: 'Marcus Rodriguez', image: teamMemberData[0].image, role: 'Project Manager' },
  'user-3': { name: 'Sarah Chen', image: teamMemberData[1].image, role: 'Site Supervisor' },
  'user-4': { name: 'David Thompson', image: teamMemberData[2].image, role: 'Foreman' },
  'user-5': { name: 'Jennifer Martinez', image: teamMemberData[3].image, role: 'Safety Officer' },
  'user-6': { name: 'Mike Thompson', image: subcontractorImages[0], role: 'Electrician' },
  'user-7': { name: 'John Davis', image: subcontractorImages[4], role: 'Plumber' },
};

const ActivityLog: React.FC<ActivityLogProps> = ({ userId }) => {
  const [activities, setActivities] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchActivities();
  }, [userId]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setActivities(data || []);
    } catch (err) {
      console.error('Error fetching activities:', err);
      // Use sample data for demo
      setActivities(generateSampleActivities());
    } finally {
      setLoading(false);
    }
  };

  const generateSampleActivities = (): ActivityLogEntry[] => {
    const now = new Date();
    const users = Object.keys(userInfoMap);
    
    return [
      {
        id: '1',
        user_id: 'user-1',
        user_name: userInfoMap['user-1'].name,
        user_image: userInfoMap['user-1'].image,
        action_type: 'job_created',
        entity_type: 'job',
        entity_id: '1',
        description: 'Created new job "Kitchen Renovation"',
        metadata: { job_title: 'Kitchen Renovation', client: 'John Smith' },
        created_at: new Date(now.getTime() - 1000 * 60 * 30).toISOString(),
      },
      {
        id: '2',
        user_id: 'user-2',
        user_name: userInfoMap['user-2'].name,
        user_image: userInfoMap['user-2'].image,
        action_type: 'proof_uploaded',
        entity_type: 'proof_entry',
        entity_id: '1',
        description: 'Uploaded photo proof for "Kitchen Renovation"',
        metadata: { entry_type: 'photo', job_title: 'Kitchen Renovation' },
        created_at: new Date(now.getTime() - 1000 * 60 * 60 * 2).toISOString(),
      },
      {
        id: '3',
        user_id: 'user-3',
        user_name: userInfoMap['user-3'].name,
        user_image: userInfoMap['user-3'].image,
        action_type: 'team_invite_sent',
        entity_type: 'team_member',
        entity_id: '1',
        description: 'Sent team invitation to john@example.com',
        metadata: { email: 'john@example.com', role: 'member' },
        created_at: new Date(now.getTime() - 1000 * 60 * 60 * 5).toISOString(),
      },
      {
        id: '4',
        user_id: 'user-4',
        user_name: userInfoMap['user-4'].name,
        user_image: userInfoMap['user-4'].image,
        action_type: 'report_generated',
        entity_type: 'report',
        entity_id: '1',
        description: 'Generated progress report for "Bathroom Remodel"',
        metadata: { report_type: 'progress', job_title: 'Bathroom Remodel' },
        created_at: new Date(now.getTime() - 1000 * 60 * 60 * 24).toISOString(),
      },
      {
        id: '5',
        user_id: 'user-1',
        user_name: userInfoMap['user-1'].name,
        user_image: userInfoMap['user-1'].image,
        action_type: 'job_shared',
        entity_type: 'job',
        entity_id: '2',
        description: 'Shared job "Bathroom Remodel" with client',
        metadata: { job_title: 'Bathroom Remodel', client_email: 'sarah@example.com' },
        created_at: new Date(now.getTime() - 1000 * 60 * 60 * 48).toISOString(),
      },
      {
        id: '6',
        user_id: 'user-6',
        user_name: userInfoMap['user-6'].name,
        user_image: userInfoMap['user-6'].image,
        action_type: 'proof_uploaded',
        entity_type: 'proof_entry',
        entity_id: '3',
        description: 'Uploaded electrical inspection photos',
        metadata: { entry_type: 'photo', job_title: 'Kitchen Renovation' },
        created_at: new Date(now.getTime() - 1000 * 60 * 60 * 52).toISOString(),
      },
      {
        id: '7',
        user_id: 'user-5',
        user_name: userInfoMap['user-5'].name,
        user_image: userInfoMap['user-5'].image,
        action_type: 'dispute_opened',
        entity_type: 'dispute',
        entity_id: '1',
        description: 'Opened dispute for "Deck Construction"',
        metadata: { dispute_type: 'payment', job_title: 'Deck Construction' },
        created_at: new Date(now.getTime() - 1000 * 60 * 60 * 72).toISOString(),
      },
      {
        id: '8',
        user_id: 'user-7',
        user_name: userInfoMap['user-7'].name,
        user_image: userInfoMap['user-7'].image,
        action_type: 'proof_uploaded',
        entity_type: 'proof_entry',
        entity_id: '4',
        description: 'Uploaded plumbing completion photos',
        metadata: { entry_type: 'photo', job_title: 'Bathroom Remodel' },
        created_at: new Date(now.getTime() - 1000 * 60 * 60 * 80).toISOString(),
      },
      {
        id: '9',
        user_id: 'user-2',
        user_name: userInfoMap['user-2'].name,
        user_image: userInfoMap['user-2'].image,
        action_type: 'job_completed',
        entity_type: 'job',
        entity_id: '3',
        description: 'Marked job "Deck Construction" as completed',
        metadata: { job_title: 'Deck Construction' },
        created_at: new Date(now.getTime() - 1000 * 60 * 60 * 96).toISOString(),
      },
      {
        id: '10',
        user_id: 'user-3',
        user_name: userInfoMap['user-3'].name,
        user_image: userInfoMap['user-3'].image,
        action_type: 'proof_uploaded',
        entity_type: 'proof_entry',
        entity_id: '2',
        description: 'Uploaded video proof for "Roof Replacement"',
        metadata: { entry_type: 'video', job_title: 'Roof Replacement' },
        created_at: new Date(now.getTime() - 1000 * 60 * 60 * 120).toISOString(),
      },
    ];
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'job_created':
      case 'job_completed':
      case 'job_updated':
        return <BriefcaseIcon className="w-4 h-4" />;
      case 'proof_uploaded':
        return <CameraIcon className="w-4 h-4" />;
      case 'team_invite_sent':
      case 'team_member_joined':
        return <UserPlusIcon className="w-4 h-4" />;
      case 'report_generated':
        return <DocumentIcon className="w-4 h-4" />;
      case 'job_shared':
        return <ShareIcon className="w-4 h-4" />;
      case 'dispute_opened':
      case 'dispute_resolved':
        return <ScaleIcon className="w-4 h-4" />;
      default:
        return <HistoryIcon className="w-4 h-4" />;
    }
  };

  const getActionColor = (actionType: string) => {
    switch (actionType) {
      case 'job_created':
        return 'bg-blue-100 text-blue-600';
      case 'job_completed':
        return 'bg-green-100 text-green-600';
      case 'proof_uploaded':
        return 'bg-purple-100 text-purple-600';
      case 'team_invite_sent':
      case 'team_member_joined':
        return 'bg-indigo-100 text-indigo-600';
      case 'report_generated':
        return 'bg-emerald-100 text-emerald-600';
      case 'job_shared':
        return 'bg-cyan-100 text-cyan-600';
      case 'dispute_opened':
        return 'bg-red-100 text-red-600';
      case 'dispute_resolved':
        return 'bg-green-100 text-green-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const filterOptions = [
    { value: 'all', label: 'All Activities' },
    { value: 'job', label: 'Jobs' },
    { value: 'proof_entry', label: 'Proof Entries' },
    { value: 'team_member', label: 'Team' },
    { value: 'report', label: 'Reports' },
    { value: 'dispute', label: 'Disputes' },
  ];

  const filteredActivities = activities.filter(activity => {
    const matchesFilter = filter === 'all' || activity.entity_type === filter;
    const matchesSearch = searchQuery === '' || 
      activity.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.user_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Activity Log</h1>
          <p className="text-gray-600">Track all actions and changes in your account</p>
        </div>
        <button
          onClick={fetchActivities}
          className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <RefreshIcon className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search activities or team members..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <FilterIcon className="w-5 h-5 text-gray-400" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            {filterOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Activity List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full" />
        </div>
      ) : filteredActivities.length > 0 ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-100">
            {filteredActivities.map((activity) => (
              <div
                key={activity.id}
                className="p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start gap-4">
                  {/* User Avatar */}
                  <div className="relative flex-shrink-0">
                    {activity.user_image ? (
                      <img
                        src={activity.user_image}
                        alt={activity.user_name || 'User'}
                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-500 font-medium text-lg">
                          {activity.user_name?.charAt(0) || 'U'}
                        </span>
                      </div>
                    )}
                    {/* Action icon badge */}
                    <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center ${getActionColor(activity.action_type)} border-2 border-white`}>
                      {getActionIcon(activity.action_type)}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-gray-900">
                          <span className="font-semibold">{activity.user_name || 'Unknown User'}</span>
                          <span className="text-gray-600 ml-1">{activity.description.replace(activity.user_name || '', '').replace('Created', 'created').replace('Uploaded', 'uploaded').replace('Sent', 'sent').replace('Generated', 'generated').replace('Shared', 'shared').replace('Opened', 'opened').replace('Marked', 'marked')}</span>
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-sm text-gray-500">
                            {formatTimeAgo(activity.created_at)}
                          </span>
                          {activity.metadata?.job_title && (
                            <span className="text-sm text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                              {activity.metadata.job_title}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {new Date(activity.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <HistoryIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Activities Found</h3>
          <p className="text-gray-500">
            {searchQuery || filter !== 'all'
              ? 'No activities match your search criteria.'
              : 'Your activity log is empty. Start by creating a job!'}
          </p>
        </div>
      )}
    </div>
  );
};

export default ActivityLog;
