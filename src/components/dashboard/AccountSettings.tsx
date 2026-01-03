import React, { useState } from 'react';
import { User } from '@/types';
import { supabase, isDemoMode } from '@/lib/supabase';
import { 
  Download, 
  Trash2, 
  Shield, 
  Mail, 
  AlertTriangle, 
  CheckCircle, 
  Loader2,
  FileJson,
  FileSpreadsheet,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
  Info
} from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

interface AccountSettingsProps {
  user: User;
  onUserUpdate?: (user: User) => void;
}

const AccountSettings: React.FC<AccountSettingsProps> = ({ user, onUserUpdate }) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const handleExportData = async (format: 'json' | 'csv') => {
    setLoading(`export-${format}`);
    try {
      // In demo mode, create sample export data
      if (isDemoMode) {
        const sampleData = {
          exportDate: new Date().toISOString(),
          user: {
            id: user.id,
            name: user.full_name,
            email: user.email,
            role: user.user_type,
            createdAt: user.created_at
          },
          jobs: [
            { id: 'demo-job-1', title: 'Kitchen Renovation', status: 'in_progress' },
            { id: 'demo-job-2', title: 'Bathroom Remodel', status: 'completed' }
          ],
          proofEntries: [
            { id: 'proof-1', jobId: 'demo-job-1', type: 'photo', timestamp: new Date().toISOString() }
          ],
          messages: [],
          disputes: []
        };

        const blob = new Blob(
          [format === 'json' ? JSON.stringify(sampleData, null, 2) : convertToCSV(sampleData)],
          { type: format === 'json' ? 'application/json' : 'text/csv' }
        );
        downloadBlob(blob, format);
        
        toast({
          title: 'Demo Export Complete',
          description: `Sample data has been exported as ${format.toUpperCase()}.`,
        });
        setLoading(null);
        return;
      }


      const { data, error } = await supabase.functions.invoke('export-user-data', {
        body: {
          userId: user.id,
          format,
          includeProofs: true,
          includeMessages: true,
          includeDisputes: true
        }
      });

      if (error) throw error;

      // Create download
      const blob = new Blob(
        [format === 'json' ? JSON.stringify(data, null, 2) : data],
        { type: format === 'json' ? 'application/json' : 'text/csv' }
      );
      downloadBlob(blob, format);

      toast({
        title: 'Export Complete',
        description: `Your data has been exported as ${format.toUpperCase()}.`,
      });
    } catch (err: any) {
      toast({
        title: 'Export Failed',
        description: err.message || 'Failed to export data',
        variant: 'destructive'
      });
    } finally {
      setLoading(null);
    }
  };

  const convertToCSV = (data: any): string => {
    const lines = ['Section,Field,Value'];
    lines.push(`User,ID,${data.user.id}`);
    lines.push(`User,Name,${data.user.name}`);
    lines.push(`User,Email,${data.user.email}`);
    lines.push(`User,Role,${data.user.role}`);
    data.jobs.forEach((job: any, i: number) => {
      lines.push(`Job ${i + 1},ID,${job.id}`);
      lines.push(`Job ${i + 1},Title,${job.title}`);
      lines.push(`Job ${i + 1},Status,${job.status}`);
    });
    return lines.join('\n');
  };

  const downloadBlob = (blob: Blob, format: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `projobshield-export-${new Date().toISOString().split('T')[0]}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  const handleResendVerification = async () => {
    setLoading('verification');
    try {
      // Use Supabase Auth to resend verification email
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: user.email,
        options: {
          emailRedirectTo: `${window.location.origin}/verify-email`,
        },
      });

      if (error) throw error;

      toast({
        title: 'Verification Email Sent',
        description: 'Please check your inbox for the verification link.',
      });
    } catch (err: any) {
      toast({
        title: 'Failed to Send',
        description: err.message || 'Could not send verification email',
        variant: 'destructive'
      });
    } finally {
      setLoading(null);
    }
  };


  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE MY ACCOUNT') {
      toast({
        title: 'Confirmation Required',
        description: 'Please type "DELETE MY ACCOUNT" to confirm.',
        variant: 'destructive'
      });
      return;
    }

    setLoading('delete');
    try {
      // Create deletion request
      const { error } = await supabase
        .from('account_deletion_requests')
        .insert({
          user_id: user.id,
          status: 'pending',
          scheduled_deletion_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
        });

      if (error) throw error;

      // Log the event
      await supabase.from('activity_log').insert({
        user_id: user.id,
        action_type: 'account_deletion_requested',
        entity_type: 'user',
        entity_id: user.id,
        description: 'Account deletion requested',
        created_at: new Date().toISOString()
      });

      toast({
        title: 'Deletion Scheduled',
        description: 'Your account will be deleted in 30 days. You can cancel this request by contacting support.',
      });

      setShowDeleteConfirm(false);
      setDeleteConfirmText('');
    } catch (err: any) {
      toast({
        title: 'Request Failed',
        description: err.message || 'Could not process deletion request',
        variant: 'destructive'
      });
    } finally {
      setLoading(null);
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.new !== passwordData.confirm) {
      toast({
        title: 'Passwords Do Not Match',
        description: 'Please ensure both passwords are identical.',
        variant: 'destructive'
      });
      return;
    }

    if (passwordData.new.length < 8) {
      toast({
        title: 'Password Too Short',
        description: 'Password must be at least 8 characters.',
        variant: 'destructive'
      });
      return;
    }

    // Validate password strength
    if (!/[A-Z]/.test(passwordData.new)) {
      toast({
        title: 'Weak Password',
        description: 'Password must contain at least one uppercase letter.',
        variant: 'destructive'
      });
      return;
    }

    if (!/[0-9]/.test(passwordData.new)) {
      toast({
        title: 'Weak Password',
        description: 'Password must contain at least one number.',
        variant: 'destructive'
      });
      return;
    }

    setLoading('password');
    try {
      // Use Supabase Auth to update password
      const { error } = await supabase.auth.updateUser({
        password: passwordData.new,
      });

      if (error) throw error;

      // Log the password change
      await supabase.from('activity_log').insert({
        user_id: user.id,
        action_type: 'password_change',
        entity_type: 'user',
        entity_id: user.id,
        description: 'Password changed successfully',
        created_at: new Date().toISOString()
      });

      toast({
        title: 'Password Updated',
        description: 'Your password has been changed successfully.',
      });

      setShowPasswordChange(false);
      setPasswordData({ current: '', new: '', confirm: '' });
    } catch (err: any) {
      toast({
        title: 'Update Failed',
        description: err.message || 'Could not update password',
        variant: 'destructive'
      });
    } finally {
      setLoading(null);
    }
  };


  return (
    <div className="space-y-6">
      {/* Email Verification Status */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Mail className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Email Verification</h3>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {user.email_verified ? (
              <>
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-green-700 dark:text-green-400 font-medium">Email Verified</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <span className="text-amber-700 dark:text-amber-400 font-medium">Email Not Verified</span>
              </>
            )}
          </div>
          
          {!user.email_verified && (
            <button
              onClick={handleResendVerification}
              disabled={loading === 'verification'}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading === 'verification' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Resend Verification
            </button>
          )}
        </div>
        
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
          {user.email_verified 
            ? `Your email ${user.email} has been verified.`
            : 'Please verify your email to access all features and receive important notifications.'}
        </p>
      </div>

      {/* Password Security */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Lock className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Password & Security</h3>
        </div>

        {!showPasswordChange ? (
          <button
            onClick={() => setShowPasswordChange(true)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
          >
            Change Password
          </button>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showPasswords.current ? 'text' : 'password'}
                  value={passwordData.current}
                  onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                  className="w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  value={passwordData.new}
                  onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                  className="w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  value={passwordData.confirm}
                  onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                  className="w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handlePasswordChange}
                disabled={loading === 'password'}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {loading === 'password' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Update Password'
                )}
              </button>
              <button
                onClick={() => {
                  setShowPasswordChange(false);
                  setPasswordData({ current: '', new: '', confirm: '' });
                }}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Data Export */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Download className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Export Your Data</h3>
        </div>
        
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Download a copy of all your data including jobs, proof entries, messages, and account information. 
          This is your data and you have the right to access it at any time (GDPR compliant).
        </p>
        
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleExportData('json')}
            disabled={loading === 'export-json'}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading === 'export-json' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileJson className="w-4 h-4" />
            )}
            Export as JSON
          </button>
          <button
            onClick={() => handleExportData('csv')}
            disabled={loading === 'export-csv'}
            className="flex items-center gap-2 px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-50"
          >
            {loading === 'export-csv' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-4 h-4" />
            )}
            Export as CSV
          </button>
        </div>
      </div>

      {/* Privacy & Data */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Privacy & Data Rights</h3>
        </div>
        
        <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
          <p>Under GDPR and CCPA, you have the following rights:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li><strong>Right to Access:</strong> Request a copy of your personal data</li>
            <li><strong>Right to Rectification:</strong> Request correction of inaccurate data</li>
            <li><strong>Right to Erasure:</strong> Request deletion of your data</li>
            <li><strong>Right to Portability:</strong> Receive your data in a portable format</li>
            <li><strong>Right to Object:</strong> Object to processing of your data</li>
          </ul>
          <p className="mt-3">
            For any privacy-related requests, please contact{' '}
            <a href="mailto:privacy@projobshield.com" className="text-blue-600 hover:underline">
              privacy@projobshield.com
            </a>
          </p>
        </div>
      </div>

      {/* Delete Account */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-red-200 dark:border-red-900 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Trash2 className="w-6 h-6 text-red-600" />
          <h3 className="text-lg font-semibold text-red-700 dark:text-red-400">Delete Account</h3>
        </div>
        
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-800 dark:text-red-200">
              <p className="font-semibold mb-1">Warning: This action cannot be undone</p>
              <p>Deleting your account will permanently remove all your data including jobs, proof entries, messages, and team information. You will have 30 days to cancel this request before deletion is finalized.</p>
            </div>
          </div>
        </div>

        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            Request Account Deletion
          </button>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              To confirm deletion, please type <strong>DELETE MY ACCOUNT</strong> below:
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE MY ACCOUNT"
              className="w-full px-4 py-2 border border-red-300 dark:border-red-700 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500"
            />
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount}
                disabled={loading === 'delete' || deleteConfirmText !== 'DELETE MY ACCOUNT'}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading === 'delete' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Confirm Deletion
              </button>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteConfirmText('');
                }}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountSettings;
