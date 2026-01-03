/**
 * Analytics Utility
 * 
 * This module provides analytics tracking integration with Google Analytics 4
 * and custom event tracking for the application.
 */

// Event categories
export type EventCategory = 
  | 'engagement'
  | 'conversion'
  | 'navigation'
  | 'error'
  | 'user'
  | 'job'
  | 'proof'
  | 'payment'
  | 'chat';

// Standard event names
export type StandardEvent = 
  | 'page_view'
  | 'login'
  | 'sign_up'
  | 'logout'
  | 'search'
  | 'select_content'
  | 'share'
  | 'purchase'
  | 'begin_checkout'
  | 'add_to_cart';

// Custom event interface
export interface AnalyticsEvent {
  name: string;
  category?: EventCategory;
  label?: string;
  value?: number;
  params?: Record<string, string | number | boolean>;
}

// User properties interface
export interface UserProperties {
  user_id?: string;
  subscription_tier?: string;
  account_type?: string;
  company_size?: string;
  signup_date?: string;
}

// Check if analytics is enabled
const isAnalyticsEnabled = () => {
  return import.meta.env.VITE_ENABLE_ANALYTICS === 'true' &&
         import.meta.env.VITE_GA_MEASUREMENT_ID;
};

// Analytics class
class Analytics {
  private initialized = false;
  private measurementId: string | null = null;
  private userProperties: UserProperties = {};
  private eventQueue: AnalyticsEvent[] = [];

  /**
   * Initialize analytics
   */
  init(options?: { measurementId?: string }) {
    if (this.initialized) return;

    this.measurementId = options?.measurementId || import.meta.env.VITE_GA_MEASUREMENT_ID || null;

    if (!this.measurementId) {
      console.info('[Analytics] No measurement ID configured, running in local mode');
      this.initialized = true;
      return;
    }

    // Load Google Analytics script
    this.loadGAScript();
    
    this.initialized = true;
    console.info('[Analytics] Initialized with ID:', this.measurementId);
  }

  /**
   * Load Google Analytics 4 script
   */
  private loadGAScript() {
    if (!this.measurementId || typeof document === 'undefined') return;

    // Check if already loaded
    if (document.querySelector(`script[src*="googletagmanager.com/gtag"]`)) {
      return;
    }

    // Create script element
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${this.measurementId}`;
    document.head.appendChild(script);

    // Initialize gtag
    (window as any).dataLayer = (window as any).dataLayer || [];
    function gtag(...args: unknown[]) {
      (window as any).dataLayer.push(args);
    }
    (window as any).gtag = gtag;
    
    gtag('js', new Date());
    gtag('config', this.measurementId, {
      send_page_view: false, // We'll handle page views manually
      cookie_flags: 'SameSite=None;Secure',
    });

    // Process queued events
    this.processEventQueue();
  }

  /**
   * Process queued events after initialization
   */
  private processEventQueue() {
    while (this.eventQueue.length > 0) {
      const event = this.eventQueue.shift();
      if (event) {
        this.trackEvent(event);
      }
    }
  }

  /**
   * Set user properties
   */
  setUserProperties(properties: UserProperties) {
    this.userProperties = { ...this.userProperties, ...properties };
    
    if (isAnalyticsEnabled() && (window as any).gtag) {
      (window as any).gtag('set', 'user_properties', this.userProperties);
    }

    if (import.meta.env.DEV) {
      console.log('[Analytics] User properties set:', this.userProperties);
    }
  }

  /**
   * Set user ID
   */
  setUserId(userId: string | null) {
    if (userId) {
      this.userProperties.user_id = userId;
      
      if (isAnalyticsEnabled() && (window as any).gtag) {
        (window as any).gtag('config', this.measurementId, {
          user_id: userId,
        });
      }
    }

    if (import.meta.env.DEV) {
      console.log('[Analytics] User ID set:', userId);
    }
  }

  /**
   * Track page view
   */
  trackPageView(pagePath?: string, pageTitle?: string) {
    const path = pagePath || window.location.pathname;
    const title = pageTitle || document.title;

    this.trackEvent({
      name: 'page_view',
      category: 'navigation',
      params: {
        page_path: path,
        page_title: title,
        page_location: window.location.href,
      },
    });
  }

  /**
   * Track custom event
   */
  trackEvent(event: AnalyticsEvent) {
    // Queue event if not initialized
    if (!this.initialized) {
      this.eventQueue.push(event);
      return;
    }

    const eventData = {
      event_category: event.category || 'engagement',
      event_label: event.label,
      value: event.value,
      ...event.params,
    };

    // Send to Google Analytics
    if (isAnalyticsEnabled() && (window as any).gtag) {
      (window as any).gtag('event', event.name, eventData);
    }

    // Store locally for debugging
    this.storeEventLocally(event);

    if (import.meta.env.DEV) {
      console.log('[Analytics] Event tracked:', event.name, eventData);
    }
  }

  /**
   * Store event locally for debugging
   */
  private storeEventLocally(event: AnalyticsEvent) {
    try {
      const storedEvents = JSON.parse(localStorage.getItem('analytics_events') || '[]');
      storedEvents.push({
        ...event,
        timestamp: new Date().toISOString(),
        url: window.location.href,
      });

      // Keep only last 100 events
      if (storedEvents.length > 100) {
        storedEvents.splice(0, storedEvents.length - 100);
      }

      localStorage.setItem('analytics_events', JSON.stringify(storedEvents));
    } catch (e) {
      // Ignore storage errors
    }
  }

  /**
   * Track login event
   */
  trackLogin(method: string = 'email') {
    this.trackEvent({
      name: 'login',
      category: 'user',
      params: { method },
    });
  }

  /**
   * Track signup event
   */
  trackSignUp(method: string = 'email') {
    this.trackEvent({
      name: 'sign_up',
      category: 'user',
      params: { method },
    });
  }

  /**
   * Track job creation
   */
  trackJobCreated(jobType: string, value?: number) {
    this.trackEvent({
      name: 'job_created',
      category: 'job',
      label: jobType,
      value,
      params: { job_type: jobType },
    });
  }

  /**
   * Track proof submission
   */
  trackProofSubmitted(proofType: string, jobId: string) {
    this.trackEvent({
      name: 'proof_submitted',
      category: 'proof',
      label: proofType,
      params: { proof_type: proofType, job_id: jobId },
    });
  }

  /**
   * Track subscription purchase
   */
  trackSubscription(tier: string, value: number, currency: string = 'USD') {
    this.trackEvent({
      name: 'purchase',
      category: 'payment',
      label: tier,
      value,
      params: {
        currency,
        transaction_id: `sub_${Date.now()}`,
        items: [{ item_name: `${tier} Subscription`, price: value }],
      },
    });
  }

  /**
   * Track checkout started
   */
  trackCheckoutStarted(tier: string, value: number) {
    this.trackEvent({
      name: 'begin_checkout',
      category: 'conversion',
      label: tier,
      value,
      params: { subscription_tier: tier },
    });
  }

  /**
   * Track search
   */
  trackSearch(searchTerm: string, resultsCount?: number) {
    this.trackEvent({
      name: 'search',
      category: 'engagement',
      label: searchTerm,
      params: {
        search_term: searchTerm,
        results_count: resultsCount,
      },
    });
  }

  /**
   * Track error
   */
  trackError(errorType: string, errorMessage: string) {
    this.trackEvent({
      name: 'error',
      category: 'error',
      label: errorType,
      params: {
        error_type: errorType,
        error_message: errorMessage.substring(0, 100),
      },
    });
  }

  /**
   * Track feature usage
   */
  trackFeatureUsed(featureName: string, details?: Record<string, string | number>) {
    this.trackEvent({
      name: 'feature_used',
      category: 'engagement',
      label: featureName,
      params: {
        feature_name: featureName,
        ...details,
      },
    });
  }

  /**
   * Get stored events (for debugging)
   */
  getStoredEvents(): unknown[] {
    try {
      return JSON.parse(localStorage.getItem('analytics_events') || '[]');
    } catch {
      return [];
    }
  }

  /**
   * Clear stored events
   */
  clearStoredEvents() {
    localStorage.removeItem('analytics_events');
  }
}

// Export singleton instance
export const analytics = new Analytics();

// Convenience functions
export const trackPageView = (pagePath?: string, pageTitle?: string) => 
  analytics.trackPageView(pagePath, pageTitle);

export const trackEvent = (event: AnalyticsEvent) => 
  analytics.trackEvent(event);

export const setUserId = (userId: string | null) => 
  analytics.setUserId(userId);

export const setUserProperties = (properties: UserProperties) => 
  analytics.setUserProperties(properties);

export const trackLogin = (method?: string) => 
  analytics.trackLogin(method);

export const trackSignUp = (method?: string) => 
  analytics.trackSignUp(method);

export const trackJobCreated = (jobType: string, value?: number) => 
  analytics.trackJobCreated(jobType, value);

export const trackProofSubmitted = (proofType: string, jobId: string) => 
  analytics.trackProofSubmitted(proofType, jobId);

export const trackSubscription = (tier: string, value: number, currency?: string) => 
  analytics.trackSubscription(tier, value, currency);

export const trackCheckoutStarted = (tier: string, value: number) => 
  analytics.trackCheckoutStarted(tier, value);

export const trackSearch = (searchTerm: string, resultsCount?: number) => 
  analytics.trackSearch(searchTerm, resultsCount);

export const trackError = (errorType: string, errorMessage: string) => 
  analytics.trackError(errorType, errorMessage);

export const trackFeatureUsed = (featureName: string, details?: Record<string, string | number>) => 
  analytics.trackFeatureUsed(featureName, details);

// Initialize on import if enabled
if (typeof window !== 'undefined') {
  analytics.init();
}

export default analytics;
