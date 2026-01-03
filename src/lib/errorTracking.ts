/**
 * Error Tracking & Monitoring Utility
 * 
 * This module provides error tracking integration with Sentry
 * and custom error handling for the application.
 */

// Error severity levels
export type ErrorSeverity = 'fatal' | 'error' | 'warning' | 'info' | 'debug';

// Error context interface
export interface ErrorContext {
  userId?: string;
  email?: string;
  sessionId?: string;
  page?: string;
  action?: string;
  component?: string;
  extra?: Record<string, unknown>;
}

// Check if error reporting is enabled
const isErrorReportingEnabled = () => {
  return import.meta.env.VITE_ENABLE_ERROR_REPORTING === 'true' &&
         import.meta.env.VITE_SENTRY_DSN;
};

// Sentry-like error tracking (can be replaced with actual Sentry SDK)
class ErrorTracker {
  private initialized = false;
  private dsn: string | null = null;
  private environment: string = 'development';
  private userContext: ErrorContext = {};
  private breadcrumbs: Array<{
    timestamp: number;
    category: string;
    message: string;
    level: ErrorSeverity;
    data?: Record<string, unknown>;
  }> = [];

  /**
   * Initialize error tracking
   */
  init(options?: {
    dsn?: string;
    environment?: string;
    release?: string;
    tracesSampleRate?: number;
  }) {
    if (this.initialized) return;

    this.dsn = options?.dsn || import.meta.env.VITE_SENTRY_DSN || null;
    this.environment = options?.environment || import.meta.env.VITE_SENTRY_ENVIRONMENT || 'development';

    if (!this.dsn) {
      console.info('[ErrorTracker] No DSN configured, running in local mode');
      this.initialized = true;
      return;
    }

    // Set up global error handlers
    this.setupGlobalHandlers();
    
    this.initialized = true;
    console.info(`[ErrorTracker] Initialized for ${this.environment}`);
  }

  /**
   * Set up global error handlers
   */
  private setupGlobalHandlers() {
    // Unhandled errors
    window.addEventListener('error', (event) => {
      this.captureException(event.error || new Error(event.message), {
        extra: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    });

    // Unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.captureException(
        event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
        { extra: { type: 'unhandledrejection' } }
      );
    });

    // React error boundary integration
    if (typeof window !== 'undefined') {
      (window as any).__ERROR_TRACKER__ = this;
    }
  }

  /**
   * Set user context for error reports
   */
  setUser(user: { id?: string; email?: string; name?: string } | null) {
    if (user) {
      this.userContext = {
        userId: user.id,
        email: user.email,
      };
    } else {
      this.userContext = {};
    }
  }

  /**
   * Add a breadcrumb for debugging
   */
  addBreadcrumb(breadcrumb: {
    category: string;
    message: string;
    level?: ErrorSeverity;
    data?: Record<string, unknown>;
  }) {
    this.breadcrumbs.push({
      timestamp: Date.now(),
      category: breadcrumb.category,
      message: breadcrumb.message,
      level: breadcrumb.level || 'info',
      data: breadcrumb.data,
    });

    // Keep only last 100 breadcrumbs
    if (this.breadcrumbs.length > 100) {
      this.breadcrumbs = this.breadcrumbs.slice(-100);
    }
  }

  /**
   * Capture an exception
   */
  captureException(error: Error, context?: ErrorContext) {
    const errorReport = this.buildErrorReport(error, 'error', context);
    
    if (isErrorReportingEnabled() && this.dsn) {
      this.sendToServer(errorReport);
    }

    // Always log to console in development
    if (import.meta.env.DEV) {
      console.error('[ErrorTracker] Exception captured:', error, context);
    }

    return errorReport.eventId;
  }

  /**
   * Capture a message
   */
  captureMessage(message: string, level: ErrorSeverity = 'info', context?: ErrorContext) {
    const errorReport = this.buildErrorReport(new Error(message), level, context);
    
    if (isErrorReportingEnabled() && this.dsn) {
      this.sendToServer(errorReport);
    }

    if (import.meta.env.DEV) {
      console.log(`[ErrorTracker] Message captured (${level}):`, message, context);
    }

    return errorReport.eventId;
  }

  /**
   * Build error report object
   */
  private buildErrorReport(error: Error, level: ErrorSeverity, context?: ErrorContext) {
    const eventId = this.generateEventId();
    
    return {
      eventId,
      timestamp: new Date().toISOString(),
      level,
      environment: this.environment,
      release: import.meta.env.VITE_APP_VERSION || '1.0.0',
      platform: 'javascript',
      
      // Error details
      exception: {
        type: error.name,
        value: error.message,
        stacktrace: error.stack,
      },
      
      // Context
      user: this.userContext,
      tags: {
        page: context?.page || window.location.pathname,
        action: context?.action,
        component: context?.component,
      },
      extra: {
        ...context?.extra,
        url: window.location.href,
        userAgent: navigator.userAgent,
        screenSize: `${window.innerWidth}x${window.innerHeight}`,
        timestamp: Date.now(),
      },
      
      // Breadcrumbs for debugging
      breadcrumbs: this.breadcrumbs.slice(-20),
    };
  }

  /**
   * Send error report to server
   */
  private async sendToServer(report: ReturnType<typeof this.buildErrorReport>) {
    if (!this.dsn) return;

    try {
      // In production, this would send to Sentry or your error tracking service
      // For now, we'll store in localStorage for debugging
      const storedErrors = JSON.parse(localStorage.getItem('error_reports') || '[]');
      storedErrors.push(report);
      
      // Keep only last 50 errors
      if (storedErrors.length > 50) {
        storedErrors.splice(0, storedErrors.length - 50);
      }
      
      localStorage.setItem('error_reports', JSON.stringify(storedErrors));

      // If you have a real Sentry DSN, uncomment this:
      // await fetch(this.dsn, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(report),
      // });
      
    } catch (e) {
      console.error('[ErrorTracker] Failed to send error report:', e);
    }
  }

  /**
   * Generate unique event ID
   */
  private generateEventId(): string {
    return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /**
   * Get stored error reports (for debugging)
   */
  getStoredErrors(): unknown[] {
    try {
      return JSON.parse(localStorage.getItem('error_reports') || '[]');
    } catch {
      return [];
    }
  }

  /**
   * Clear stored error reports
   */
  clearStoredErrors() {
    localStorage.removeItem('error_reports');
  }
}

// Export singleton instance
export const errorTracker = new ErrorTracker();

// Convenience functions
export const captureException = (error: Error, context?: ErrorContext) => 
  errorTracker.captureException(error, context);

export const captureMessage = (message: string, level?: ErrorSeverity, context?: ErrorContext) => 
  errorTracker.captureMessage(message, level, context);

export const setUser = (user: { id?: string; email?: string; name?: string } | null) => 
  errorTracker.setUser(user);

export const addBreadcrumb = (breadcrumb: {
  category: string;
  message: string;
  level?: ErrorSeverity;
  data?: Record<string, unknown>;
}) => errorTracker.addBreadcrumb(breadcrumb);

// Initialize on import if enabled
if (typeof window !== 'undefined') {
  errorTracker.init();
}

export default errorTracker;
