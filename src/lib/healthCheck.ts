/**
 * Health Check Utility
 * 
 * This module provides health check functionality to verify
 * all critical services are operational.
 * 
 * For server-side health checks, use the edge function:
 * GET /functions/v1/health-check
 */

import { supabase, isDemoMode, testSupabaseConnection } from './supabase';

// Health check status
export type HealthStatus = 'healthy' | 'degraded' | 'unhealthy' | 'unknown';

// Service health interface
export interface ServiceHealth {
  name: string;
  status: HealthStatus;
  latency?: number;
  message?: string;
  lastChecked: string;
}

// Overall health report
export interface HealthReport {
  status: HealthStatus;
  timestamp: string;
  version: string;
  build: string;
  environment: string;
  services: ServiceHealth[];
  checks: {
    database: boolean;
    auth: boolean;
    storage: boolean;
    realtime: boolean;
    stripe: boolean;
    pwa: boolean;
  };
}


/**
 * Check database connectivity
 */
async function checkDatabase(): Promise<ServiceHealth> {
  const startTime = Date.now();
  const name = 'Database';
  
  if (isDemoMode) {
    return {
      name,
      status: 'healthy',
      message: 'Running in demo mode',
      lastChecked: new Date().toISOString(),
    };
  }

  try {
    const { error } = await supabase.from('users').select('count').limit(1);
    const latency = Date.now() - startTime;
    
    if (error && error.code !== 'PGRST116') {
      return {
        name,
        status: 'unhealthy',
        latency,
        message: error.message,
        lastChecked: new Date().toISOString(),
      };
    }

    return {
      name,
      status: latency < 1000 ? 'healthy' : 'degraded',
      latency,
      message: latency < 1000 ? 'Connected' : 'Slow response',
      lastChecked: new Date().toISOString(),
    };
  } catch (error: any) {
    return {
      name,
      status: 'unhealthy',
      latency: Date.now() - startTime,
      message: error.message,
      lastChecked: new Date().toISOString(),
    };
  }
}

/**
 * Check authentication service
 */
async function checkAuth(): Promise<ServiceHealth> {
  const startTime = Date.now();
  const name = 'Authentication';
  
  if (isDemoMode) {
    return {
      name,
      status: 'healthy',
      message: 'Running in demo mode',
      lastChecked: new Date().toISOString(),
    };
  }

  try {
    const { error } = await supabase.auth.getSession();
    const latency = Date.now() - startTime;
    
    if (error) {
      return {
        name,
        status: 'unhealthy',
        latency,
        message: error.message,
        lastChecked: new Date().toISOString(),
      };
    }

    return {
      name,
      status: latency < 500 ? 'healthy' : 'degraded',
      latency,
      message: 'Operational',
      lastChecked: new Date().toISOString(),
    };
  } catch (error: any) {
    return {
      name,
      status: 'unhealthy',
      latency: Date.now() - startTime,
      message: error.message,
      lastChecked: new Date().toISOString(),
    };
  }
}

/**
 * Check storage service
 */
async function checkStorage(): Promise<ServiceHealth> {
  const startTime = Date.now();
  const name = 'Storage';
  
  if (isDemoMode) {
    return {
      name,
      status: 'healthy',
      message: 'Running in demo mode',
      lastChecked: new Date().toISOString(),
    };
  }

  try {
    const { error } = await supabase.storage.listBuckets();
    const latency = Date.now() - startTime;
    
    if (error) {
      return {
        name,
        status: 'degraded',
        latency,
        message: error.message,
        lastChecked: new Date().toISOString(),
      };
    }

    return {
      name,
      status: 'healthy',
      latency,
      message: 'Operational',
      lastChecked: new Date().toISOString(),
    };
  } catch (error: any) {
    return {
      name,
      status: 'unhealthy',
      latency: Date.now() - startTime,
      message: error.message,
      lastChecked: new Date().toISOString(),
    };
  }
}

/**
 * Check Stripe connectivity
 */
async function checkStripe(): Promise<ServiceHealth> {
  const name = 'Stripe';
  const hasStripeKey = !!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
  
  if (!hasStripeKey) {
    return {
      name,
      status: 'unknown',
      message: 'Stripe not configured',
      lastChecked: new Date().toISOString(),
    };
  }

  // Check if Stripe.js is loaded
  const stripeLoaded = typeof (window as any).Stripe !== 'undefined';
  
  return {
    name,
    status: stripeLoaded || hasStripeKey ? 'healthy' : 'degraded',
    message: hasStripeKey ? 'Configured' : 'Not configured',
    lastChecked: new Date().toISOString(),
  };
}

/**
 * Check PWA status
 */
async function checkPWA(): Promise<ServiceHealth> {
  const name = 'PWA';
  
  const swSupported = 'serviceWorker' in navigator;
  const swRegistered = swSupported && (await navigator.serviceWorker.getRegistration());
  
  return {
    name,
    status: swRegistered ? 'healthy' : swSupported ? 'degraded' : 'unhealthy',
    message: swRegistered ? 'Service worker active' : swSupported ? 'Not registered' : 'Not supported',
    lastChecked: new Date().toISOString(),
  };
}

/**
 * Check realtime connection
 */
function checkRealtime(): ServiceHealth {
  const name = 'Realtime';
  
  if (isDemoMode) {
    return {
      name,
      status: 'healthy',
      message: 'Running in demo mode',
      lastChecked: new Date().toISOString(),
    };
  }

  // Check if we have any active channels
  const channels = supabase.getChannels();
  
  return {
    name,
    status: 'healthy',
    message: `${channels.length} active channels`,
    lastChecked: new Date().toISOString(),
  };
}

/**
 * Run full health check (client-side)
 */
export async function runHealthCheck(): Promise<HealthReport> {
  const [database, auth, storage, stripe, pwa] = await Promise.all([
    checkDatabase(),
    checkAuth(),
    checkStorage(),
    checkStripe(),
    checkPWA(),
  ]);
  
  const realtime = checkRealtime();
  
  const services = [database, auth, storage, realtime, stripe, pwa];
  
  // Determine overall status
  const unhealthyCount = services.filter(s => s.status === 'unhealthy').length;
  const degradedCount = services.filter(s => s.status === 'degraded').length;
  
  let overallStatus: HealthStatus = 'healthy';
  if (unhealthyCount > 0) {
    overallStatus = unhealthyCount > 2 ? 'unhealthy' : 'degraded';
  } else if (degradedCount > 1) {
    overallStatus = 'degraded';
  }

  return {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    build: import.meta.env.VITE_BUILD_SHA || import.meta.env.VITE_BUILD_ID || 'dev',
    environment: import.meta.env.MODE || 'development',
    services,
    checks: {
      database: database.status === 'healthy',
      auth: auth.status === 'healthy',
      storage: storage.status !== 'unhealthy',
      realtime: realtime.status === 'healthy',
      stripe: stripe.status !== 'unhealthy',
      pwa: pwa.status === 'healthy',
    },
  };

}

/**
 * Run server-side health check via edge function
 */
export async function runServerHealthCheck(): Promise<HealthReport | null> {
  try {
    const { data, error } = await supabase.functions.invoke('health-check');
    
    if (error) {
      console.error('Server health check failed:', error);
      return null;
    }
    
    return data as HealthReport;
  } catch (error) {
    console.error('Server health check error:', error);
    return null;
  }
}

/**
 * Quick health check (just database and auth)
 */
export async function quickHealthCheck(): Promise<{
  healthy: boolean;
  message: string;
}> {
  if (isDemoMode) {
    return { healthy: true, message: 'Running in demo mode' };
  }

  try {
    const result = await testSupabaseConnection();
    return {
      healthy: result.success,
      message: result.success ? 'All systems operational' : result.details.error || 'Connection failed',
    };
  } catch (error: any) {
    return {
      healthy: false,
      message: error.message,
    };
  }
}

/**
 * Get system info
 */
export function getSystemInfo(): Record<string, string | boolean | number> {
  return {
    appName: import.meta.env.VITE_APP_NAME || 'ProJob Shield',
    appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
    environment: import.meta.env.MODE || 'development',
    demoMode: isDemoMode,
    analyticsEnabled: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
    errorReportingEnabled: import.meta.env.VITE_ENABLE_ERROR_REPORTING === 'true',
    pwaEnabled: import.meta.env.VITE_ENABLE_PWA !== 'false',
    userAgent: navigator.userAgent,
    language: navigator.language,
    online: navigator.onLine,
    screenWidth: window.innerWidth,
    screenHeight: window.innerHeight,
    devicePixelRatio: window.devicePixelRatio,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

export default {
  runHealthCheck,
  runServerHealthCheck,
  quickHealthCheck,
  getSystemInfo,
};
