import React, { useState, useEffect } from 'react';
import { runHealthCheck, getSystemInfo, HealthReport, HealthStatus } from '@/lib/healthCheck';
import { 
  CheckCircleIcon, 
  XIcon, 
  RefreshIcon,
  ServerIcon,
  DatabaseIcon,
  ShieldCheckIcon,
  WifiIcon,
  BellIcon,
  CreditCardIcon
} from '@/components/icons/Icons';

interface SystemStatusProps {
  showDetails?: boolean;
}

const SystemStatus: React.FC<SystemStatusProps> = ({ showDetails = true }) => {
  const [healthReport, setHealthReport] = useState<HealthReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkHealth = async () => {
    setLoading(true);
    try {
      const report = await runHealthCheck();
      setHealthReport(report);
      setLastChecked(new Date());
    } catch (error) {
      console.error('Health check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
    // Auto-refresh every 5 minutes
    const interval = setInterval(checkHealth, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: HealthStatus) => {
    switch (status) {
      case 'healthy':
        return 'text-green-500 bg-green-100';
      case 'degraded':
        return 'text-yellow-500 bg-yellow-100';
      case 'unhealthy':
        return 'text-red-500 bg-red-100';
      default:
        return 'text-gray-500 bg-gray-100';
    }
  };

  const getStatusIcon = (status: HealthStatus) => {
    switch (status) {
      case 'healthy':
        return <CheckCircleIcon className="w-5 h-5" />;
      case 'degraded':
        return <RefreshIcon className="w-5 h-5" />;
      case 'unhealthy':
        return <XIcon className="w-5 h-5" />;
      default:
        return <RefreshIcon className="w-5 h-5" />;
    }
  };

  const getServiceIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'database':
        return <DatabaseIcon className="w-5 h-5" />;
      case 'authentication':
        return <ShieldCheckIcon className="w-5 h-5" />;
      case 'storage':
        return <ServerIcon className="w-5 h-5" />;
      case 'realtime':
        return <WifiIcon className="w-5 h-5" />;
      case 'stripe':
        return <CreditCardIcon className="w-5 h-5" />;
      case 'pwa':
        return <BellIcon className="w-5 h-5" />;
      default:
        return <ServerIcon className="w-5 h-5" />;
    }
  };

  const systemInfo = getSystemInfo();

  if (loading && !healthReport) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900">System Status</h2>
          {lastChecked && (
            <p className="text-sm text-gray-500">
              Last checked: {lastChecked.toLocaleTimeString()}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {healthReport && (
            <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(healthReport.status)}`}>
              {healthReport.status}
            </span>
          )}
          <button
            onClick={checkHealth}
            disabled={loading}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshIcon className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Services Grid */}
      {healthReport && showDetails && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {healthReport.services.map((service) => (
            <div
              key={service.name}
              className={`p-4 rounded-xl border ${
                service.status === 'healthy' ? 'border-green-200 bg-green-50' :
                service.status === 'degraded' ? 'border-yellow-200 bg-yellow-50' :
                service.status === 'unhealthy' ? 'border-red-200 bg-red-50' :
                'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-lg ${getStatusColor(service.status)}`}>
                  {getServiceIcon(service.name)}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{service.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{service.status}</p>
                </div>
              </div>
              {service.latency !== undefined && (
                <p className="text-xs text-gray-500">
                  Latency: {service.latency}ms
                </p>
              )}
              {service.message && (
                <p className="text-xs text-gray-600 mt-1 truncate">
                  {service.message}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Quick Status */}
      {!showDetails && healthReport && (
        <div className="flex items-center gap-4 flex-wrap">
          {healthReport.services.map((service) => (
            <div
              key={service.name}
              className="flex items-center gap-2"
            >
              <div className={`w-2 h-2 rounded-full ${
                service.status === 'healthy' ? 'bg-green-500' :
                service.status === 'degraded' ? 'bg-yellow-500' :
                'bg-red-500'
              }`} />
              <span className="text-sm text-gray-600">{service.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* System Info */}
      {showDetails && (
        <div className="border-t border-gray-100 pt-4 mt-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            System Information
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Version</p>
              <p className="font-medium text-gray-900">{systemInfo.appVersion}</p>
            </div>
            <div>
              <p className="text-gray-500">Environment</p>
              <p className="font-medium text-gray-900 capitalize">{systemInfo.environment}</p>
            </div>
            <div>
              <p className="text-gray-500">Demo Mode</p>
              <p className="font-medium text-gray-900">{systemInfo.demoMode ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <p className="text-gray-500">Connection</p>
              <p className="font-medium text-gray-900">{systemInfo.online ? 'Online' : 'Offline'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Feature Flags */}
      {showDetails && (
        <div className="border-t border-gray-100 pt-4 mt-4">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Features
          </h3>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'Analytics', enabled: systemInfo.analyticsEnabled },
              { name: 'Error Reporting', enabled: systemInfo.errorReportingEnabled },
              { name: 'PWA', enabled: systemInfo.pwaEnabled },
            ].map((feature) => (
              <span
                key={feature.name}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  feature.enabled
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {feature.name}: {feature.enabled ? 'On' : 'Off'}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemStatus;
