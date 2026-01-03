import React, { useState, useEffect } from 'react';
import { isDemoMode, getConnectionStatus, onConnectionStatusChange, ConnectionStatus } from '@/lib/supabase';
import { AlertTriangle, X, Info, CheckCircle, Database, Wifi } from 'lucide-react';

const DemoModeBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);
  const [status, setStatus] = useState<ConnectionStatus>(getConnectionStatus());
  const [showSetupGuide, setShowSetupGuide] = useState(false);

  useEffect(() => {
    const unsubscribe = onConnectionStatusChange(setStatus);
    return unsubscribe;
  }, []);

  // Don't show if connected and not in demo mode
  if (status === 'connected' && !isDemoMode) {
    return null;
  }

  // Don't show if dismissed
  if (dismissed) {
    return null;
  }

  const getBannerConfig = () => {
    switch (status) {
      case 'connected':
        return {
          bgColor: 'bg-green-500',
          textColor: 'text-green-950',
          icon: <CheckCircle className="h-5 w-5" />,
          title: 'Connected',
          message: 'Successfully connected to Supabase database.',
          showSetup: false,
        };
      case 'connecting':
        return {
          bgColor: 'bg-blue-500',
          textColor: 'text-blue-950',
          icon: <Wifi className="h-5 w-5 animate-pulse" />,
          title: 'Connecting...',
          message: 'Establishing connection to database.',
          showSetup: false,
        };
      case 'error':
        return {
          bgColor: 'bg-red-500',
          textColor: 'text-red-950',
          icon: <AlertTriangle className="h-5 w-5" />,
          title: 'Connection Error',
          message: 'Failed to connect to database. Check your credentials.',
          showSetup: true,
        };
      case 'demo':
      default:
        return {
          bgColor: 'bg-amber-500',
          textColor: 'text-amber-950',
          icon: <Database className="h-5 w-5" />,
          title: 'Demo Mode',
          message: 'Running without database. Data will not be saved.',
          showSetup: true,
        };
    }
  };

  const config = getBannerConfig();

  return (
    <>
      <div className={`${config.bgColor} ${config.textColor} px-4 py-2 relative z-50`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {config.icon}
            <div className="text-sm font-medium">
              <span className="font-bold">{config.title}:</span>{' '}
              <span className="hidden sm:inline">{config.message}</span>
              <span className="sm:hidden">
                {status === 'demo' ? 'Data not saved' : config.title}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {config.showSetup && (
              <button
                onClick={() => setShowSetupGuide(true)}
                className="hidden md:flex items-center gap-1 text-xs bg-white/20 hover:bg-white/30 px-3 py-1 rounded-full transition-colors"
              >
                <Info className="h-3 w-3" />
                Setup Guide
              </button>
            )}
            <button
              onClick={() => setDismissed(true)}
              className="p-1 hover:bg-white/20 rounded-full transition-colors"
              aria-label="Dismiss banner"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Setup Guide Modal */}
      {showSetupGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowSetupGuide(false)}
          />
          <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-4 text-white">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Database className="w-5 h-5" />
                  Connect to Supabase
                </h2>
                <button
                  onClick={() => setShowSetupGuide(false)}
                  className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Follow these steps to connect ProJob Shield to your Supabase database:
              </p>
              
              <ol className="space-y-4">
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-bold">1</span>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Create a Supabase Project</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Go to <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">supabase.com</a> and create a new project.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-bold">2</span>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Get Your API Credentials</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      In your project, go to <strong>Settings → API</strong> and copy:
                    </p>
                    <ul className="text-sm text-gray-600 dark:text-gray-400 mt-1 list-disc list-inside">
                      <li>Project URL</li>
                      <li>anon/public key</li>
                    </ul>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-bold">3</span>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Update Environment Variables</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Edit your <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">.env</code> file:
                    </p>
                    <div className="bg-gray-900 text-gray-100 p-3 rounded-lg text-xs font-mono overflow-x-auto">
                      <div>VITE_SUPABASE_URL=https://your-project.supabase.co</div>
                      <div>VITE_SUPABASE_ANON_KEY=your-anon-key-here</div>
                    </div>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-bold">4</span>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Run Database Migrations</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Execute the SQL migrations in the Supabase SQL Editor to create the required tables.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-sm font-bold">5</span>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Restart Development Server</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Stop and restart your dev server to load the new environment variables.
                    </p>
                  </div>
                </li>
              </ol>

              <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-xl">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-green-800 dark:text-green-200">
                    Once connected, you'll have full access to user authentication, data persistence, file storage, and real-time features.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowSetupGuide(false)}
                className="mt-6 w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DemoModeBanner;
