import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Import production utilities
import { errorTracker, setUser as setErrorUser } from './lib/errorTracking';
import { analytics, setUserId as setAnalyticsUserId, trackPageView } from './lib/analytics';
import { validateConfig, features, isProduction, isDevelopment } from './lib/productionConfig';

// Validate configuration on startup
const configValidation = validateConfig();
if (!configValidation.valid && isProduction) {
  console.error('Configuration errors detected:', configValidation.errors);
}

// Initialize error tracking
if (features.errorReporting) {
  errorTracker.init();
}

// Initialize analytics
if (features.analytics) {
  analytics.init();
}

// Track initial page view
if (features.analytics) {
  trackPageView();
}

// Listen for route changes to track page views
if (features.analytics) {
  let lastPath = window.location.pathname;
  
  // Use MutationObserver to detect SPA navigation
  const observer = new MutationObserver(() => {
    if (window.location.pathname !== lastPath) {
      lastPath = window.location.pathname;
      trackPageView();
    }
  });
  
  observer.observe(document.body, { childList: true, subtree: true });
}

// Register service worker for PWA
const registerServiceWorker = async () => {
  if (!features.pwa || !('serviceWorker' in navigator)) {
    if (isDevelopment) {
      console.log('PWA disabled or not supported');
    }
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/'
    });
    
    if (isDevelopment) {
      console.log('Service Worker registered successfully:', registration.scope);
    }
    
    // Check for updates
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New content is available
            if (isDevelopment) {
              console.log('New content available, please refresh.');
            }
            
            // Show update notification
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('ProJob Shield Update', {
                body: 'A new version is available. Refresh to update.',
                icon: '/icons/icon-192x192.png'
              });
            }
            
            // Show UI prompt for update
            const shouldRefresh = window.confirm('New version available! Refresh to update?');
            if (shouldRefresh) {
              newWorker.postMessage({ type: 'SKIP_WAITING' });
              window.location.reload();
            }
          }
        });
      }
    });
    
    // Handle controller change (when new SW takes over)
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (isDevelopment) {
        console.log('Service Worker controller changed');
      }
    });
    
    // Listen for messages from service worker
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (isDevelopment) {
        console.log('Message from SW:', event.data);
      }
      
      if (event.data.type === 'SYNC_COMPLETE') {
        if (isDevelopment) {
          console.log('Offline sync completed');
        }
        // Dispatch custom event for components to react
        window.dispatchEvent(new CustomEvent('sync-complete', { detail: event.data }));
      }
      
      if (event.data.type === 'PROOF_SYNCED') {
        window.dispatchEvent(new CustomEvent('proof-synced', { detail: event.data }));
      }
      
      if (event.data.type === 'NOTIFICATION_CLICKED') {
        // Handle notification click navigation
        if (event.data.url) {
          window.location.href = event.data.url;
        }
      }
    });
    
    // Register for periodic background sync if supported
    if ('periodicSync' in registration) {
      try {
        await (registration as any).periodicSync.register('sync-proofs', {
          minInterval: 24 * 60 * 60 * 1000 // 24 hours
        });
        if (isDevelopment) {
          console.log('Periodic sync registered');
        }
      } catch (err) {
        if (isDevelopment) {
          console.log('Periodic sync not supported:', err);
        }
      }
    }
    
  } catch (error) {
    console.error('Service Worker registration failed:', error);
    if (features.errorReporting) {
      errorTracker.captureException(error as Error, {
        component: 'ServiceWorker',
        action: 'registration',
      });
    }
  }
};

// Register SW after page load
window.addEventListener('load', () => {
  registerServiceWorker();
});

// Handle online/offline events
window.addEventListener('online', () => {
  if (isDevelopment) {
    console.log('Back online - triggering sync');
  }
  
  // Dispatch custom event
  window.dispatchEvent(new CustomEvent('connection-change', { detail: { online: true } }));
  
  // Trigger service worker sync
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({ type: 'SYNC_NOW' });
  }
});

window.addEventListener('offline', () => {
  if (isDevelopment) {
    console.log('Gone offline - enabling offline mode');
  }
  
  // Dispatch custom event
  window.dispatchEvent(new CustomEvent('connection-change', { detail: { online: false } }));
});

// Global error handler for uncaught errors
window.addEventListener('error', (event) => {
  if (features.errorReporting) {
    errorTracker.captureException(event.error || new Error(event.message), {
      extra: {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      },
    });
  }
});

// Global handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  if (features.errorReporting) {
    const error = event.reason instanceof Error 
      ? event.reason 
      : new Error(String(event.reason));
    
    errorTracker.captureException(error, {
      extra: { type: 'unhandledrejection' },
    });
  }
});

// Export functions for use in components
export const initializeUserTracking = (user: { id: string; email?: string; name?: string } | null) => {
  if (user) {
    if (features.errorReporting) {
      setErrorUser(user);
    }
    if (features.analytics) {
      setAnalyticsUserId(user.id);
    }
  } else {
    if (features.errorReporting) {
      setErrorUser(null);
    }
    if (features.analytics) {
      setAnalyticsUserId(null);
    }
  }
};

// Performance monitoring
if (isProduction && 'performance' in window) {
  window.addEventListener('load', () => {
    // Report performance metrics after page load
    setTimeout(() => {
      const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (perfData && features.analytics) {
        analytics.trackEvent({
          name: 'page_performance',
          category: 'engagement',
          params: {
            dns_time: Math.round(perfData.domainLookupEnd - perfData.domainLookupStart),
            connect_time: Math.round(perfData.connectEnd - perfData.connectStart),
            ttfb: Math.round(perfData.responseStart - perfData.requestStart),
            dom_load: Math.round(perfData.domContentLoadedEventEnd - perfData.navigationStart),
            full_load: Math.round(perfData.loadEventEnd - perfData.navigationStart),
          },
        });
      }
    }, 3000);
  });
}

// Render the app
createRoot(document.getElementById("root")!).render(<App />);
