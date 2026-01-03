import React, { useState, useEffect } from 'react';
import { Job, ClientAccess } from '@/types';
import { supabase } from '@/lib/supabase';
import { 
  XIcon, 
  ShareIcon, 
  LinkIcon, 
  CopyIcon, 
  MailIcon,
  CheckCircleIcon,
  EyeIcon,
  TrashIcon
} from '@/components/icons/Icons';
import { toast } from '@/components/ui/use-toast';

interface ShareJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: Job;
  userId: string;
}

const ShareJobModal: React.FC<ShareJobModalProps> = ({ isOpen, onClose, job, userId }) => {
  const [clientEmail, setClientEmail] = useState(job.client_email || '');
  const [clientName, setClientName] = useState(job.client_name || '');
  const [expiresIn, setExpiresIn] = useState('7');
  const [creating, setCreating] = useState(false);
  const [existingAccess, setExistingAccess] = useState<ClientAccess[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchExistingAccess();
    }
  }, [isOpen, job.id]);

  const fetchExistingAccess = async () => {
    try {
      const { data, error } = await supabase
        .from('client_access')
        .select('*')
        .eq('job_id', job.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setExistingAccess(data || []);
    } catch (err) {
      console.error('Error fetching client access:', err);
    }
  };

  const generateAccessToken = () => {
    return `${job.id.substring(0, 8)}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 10)}`;
  };

  const createClientAccess = async () => {
    setCreating(true);
    try {
      const accessToken = generateAccessToken();
      const expiresAt = expiresIn === 'never' 
        ? null 
        : new Date(Date.now() + parseInt(expiresIn) * 24 * 60 * 60 * 1000).toISOString();

      const { data, error } = await supabase
        .from('client_access')
        .insert({
          job_id: job.id,
          access_token: accessToken,
          client_email: clientEmail || null,
          client_name: clientName || null,
          expires_at: expiresAt,
        })
        .select()
        .single();

      if (error) throw error;

      // Create notification
      await supabase.from('notifications').insert({
        user_id: userId,
        type: 'system',
        title: 'Client Access Created',
        message: `A new client portal link has been created for "${job.title}".`,
        job_id: job.id,
      });

      setExistingAccess([data, ...existingAccess]);
      toast({
        title: 'Access Link Created',
        description: 'Client portal access link has been generated.',
      });
    } catch (err) {
      console.error('Error creating client access:', err);
      toast({
        title: 'Error',
        description: 'Failed to create access link. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setCreating(false);
    }
  };

  const copyLink = (accessToken: string) => {
    const link = `${window.location.origin}/client-portal/${accessToken}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: 'Link Copied',
      description: 'Client portal link copied to clipboard.',
    });
  };

  const deleteAccess = async (accessId: string) => {
    try {
      const { error } = await supabase
        .from('client_access')
        .delete()
        .eq('id', accessId);

      if (error) throw error;
      setExistingAccess(existingAccess.filter((a) => a.id !== accessId));
      toast({
        title: 'Access Revoked',
        description: 'Client access has been revoked.',
      });
    } catch (err) {
      console.error('Error deleting access:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <ShareIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Share with Client</h2>
              <p className="text-sm text-gray-500">{job.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {/* Create New Access */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Create Client Portal Access</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client Name</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Enter client name"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client Email (optional)</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link Expires In</label>
                <select
                  value={expiresIn}
                  onChange={(e) => setExpiresIn(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="1">1 day</option>
                  <option value="7">7 days</option>
                  <option value="30">30 days</option>
                  <option value="90">90 days</option>
                  <option value="never">Never</option>
                </select>
              </div>

              <button
                onClick={createClientAccess}
                disabled={creating}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {creating ? (
                  <span>Creating...</span>
                ) : (
                  <>
                    <LinkIcon className="w-5 h-5" />
                    Generate Access Link
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Existing Access Links */}
          {existingAccess.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Active Access Links</h3>
              <div className="space-y-3">
                {existingAccess.map((access) => (
                  <div
                    key={access.id}
                    className="p-4 bg-gray-50 rounded-xl"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-medium text-gray-900">
                          {access.client_name || 'Unnamed Client'}
                        </div>
                        {access.client_email && (
                          <div className="text-sm text-gray-500 flex items-center gap-1">
                            <MailIcon className="w-3 h-3" />
                            {access.client_email}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => copyLink(access.access_token)}
                          className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                          title="Copy link"
                        >
                          {copied ? (
                            <CheckCircleIcon className="w-4 h-4 text-green-500" />
                          ) : (
                            <CopyIcon className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                        <button
                          onClick={() => deleteAccess(access.id)}
                          className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                          title="Revoke access"
                        >
                          <TrashIcon className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <EyeIcon className="w-3 h-3" />
                        {access.view_count} views
                      </span>
                      <span>
                        {access.expires_at
                          ? `Expires ${new Date(access.expires_at).toLocaleDateString()}`
                          : 'Never expires'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <p className="text-xs text-gray-500 text-center">
            Clients can view job progress, proof entries, and milestones through the portal link.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ShareJobModal;
