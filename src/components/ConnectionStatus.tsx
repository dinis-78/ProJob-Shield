import React, { useState, useEffect } from 'react';
import { 
  getConnectionStatus, 
  onConnectionStatusChange, 
  testSupabaseConnection,
  ConnectionStatus as ConnectionStatusType 
} from '@/lib/supabase';
import { Wifi, WifiOff, AlertCircle, CheckCircle, Loader2, Database, RefreshCw } from 'lucide-react';

interface ConnectionStatusProps {
  showDetails?: boolean;
  className?: string;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ showDetails = false, className = '' }) => {
  const [status, setStatus] = useState<ConnectionStatusType>(getConnectionStatus());
  const [testing, setTesting] = useState(false);
  const [details, setDetails] = useState<{
    url: string;
    hasKey: boolean;
    authWorking: boolean;
    dbWorking: boolean;
    error?: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = onConnectionStatusChange(setStatus);
    return unsubscribe;
  }, []);

  const handleTestConnection = async () => {
    setTesting(true);
    const result = await testSupabaseConnection();
    setStatus(result.status);
    setDetails(result.details);
    setTesting(false);
  };

  const getStatusConfig = () => {
    switch (status) {
      case 'connected':
        return {
          icon: <CheckCircle className="w-4 h-4" />,
          label: 'Connected',
          color: 'text-green-600 dark:text-green-400',
          bgColor: 'bg-green-100 dark:bg-green-900/30',
          borderColor: 'border-green-200 dark:border-green-800',
        };
      case 'connecting':
        return {
          icon: <Loader2 className="w-4 h-4 animate-spin" />,
          label: 'Connecting...',
          color: 'text-blue-600 dark:text-blue-400',
          bgColor: 'bg-blue-100 dark:bg-blue-900/30',
          borderColor: 'border-blue-200 dark:border-blue-800',
        };
      case 'disconnected':
        return {
          icon: <WifiOff className="w-4 h-4" />,
          label: 'Disconnected',
          color: 'text-gray-600 dark:text-gray-400',
          bgColor: 'bg-gray-100 dark:bg-gray-900/30',
          borderColor: 'border-gray-200 dark:border-gray-800',
        };
      case 'error':
        return {
          icon: <AlertCircle className="w-4 h-4" />,
          label: 'Connection Error',
          color: 'text-red-600 dark:text-red-400',
          bgColor: 'bg-red-100 dark:bg-red-900/30',
          borderColor: 'border-red-200 dark:border-red-800',
        };
      case 'demo':
      default:
        return {
          icon: <Database className="w-4 h-4" />,
          label: 'Demo Mode',
          color: 'text-amber-600 dark:text-amber-400',
          bgColor: 'bg-amber-100 dark:bg-amber-900/30',
          borderColor: 'border-amber-200 dark:border-amber-800',
        };
    }
  };

  const config = getStatusConfig();

  if (!showDetails) {
    // Compact badge view
    return (
      <div 
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${config.bgColor} ${config.color} ${className}`}
        title={`Database: ${config.label}`}
      >
        {config.icon}
        <span>{config.label}</span>
      </div>
    );
  }

  // Detailed view with test button
  return (
    <div className={`rounded-xl border ${config.borderColor} ${config.bgColor} p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={config.color}>{config.icon}</div>
          <span className={`font-medium ${config.color}`}>{config.label}</span>
        </div>
        <button
          onClick={handleTestConnection}
          disabled={testing}
          className="flex items-center gap-1 px-3 py-1 text-sm bg-white dark:bg-slate-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors disabled:opacity-50"
        >
          {testing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          <span>Test</span>
        </button>
      </div>

      {details && (
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-600 dark:text-gray-400">URL:</span>
            <span className="font-mono text-xs truncate max-w-[200px]" title={details.url}>
              {details.url || 'Not configured'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600 dark:text-gray-400">API Key:</span>
            <span className={details.hasKey ? 'text-green-600' : 'text-red-600'}>
              {details.hasKey ? 'Configured' : 'Missing'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600 dark:text-gray-400">Auth:</span>
            <span className={details.authWorking ? 'text-green-600' : 'text-red-600'}>
              {details.authWorking ? 'Working' : 'Not Working'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600 dark:text-gray-400">Database:</span>
            <span className={details.dbWorking ? 'text-green-600' : 'text-red-600'}>
              {details.dbWorking ? 'Working' : 'Not Working'}
            </span>
          </div>
          {details.error && (
            <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <p className="text-xs text-red-600 dark:text-red-400">{details.error}</p>
            </div>
          )}
        </div>
      )}

      {status === 'demo' && (
        <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
          <p className="mb-2">To connect to a live database:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Create a project at <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">supabase.com</a></li>
            <li>Copy your project URL and anon key</li>
            <li>Update your <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">.env</code> file</li>
            <li>Restart the development server</li>
          </ol>
        </div>
      )}
    </div>
  );
};

export default ConnectionStatus;
