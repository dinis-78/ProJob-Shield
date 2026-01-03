/**
 * Production Configuration
 * 
 * Centralized configuration for production deployment.
 * All environment-specific settings should be managed here.
 */

// Environment detection
export const isProduction = import.meta.env.PROD;
export const isDevelopment = import.meta.env.DEV;
export const isTest = import.meta.env.MODE === 'test';

// App configuration
export const appConfig = {
  name: import.meta.env.VITE_APP_NAME || 'ProJob Shield',
  version: import.meta.env.VITE_APP_VERSION || '1.0.0',
  url: import.meta.env.VITE_APP_URL || 'http://localhost:8080',
  supportEmail: 'support@projobshield.com',
};

// Feature flags
export const features = {
  demoMode: import.meta.env.VITE_ENABLE_DEMO_MODE === 'true',
  analytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  errorReporting: import.meta.env.VITE_ENABLE_ERROR_REPORTING === 'true',
  pwa: import.meta.env.VITE_ENABLE_PWA !== 'false',
  pushNotifications: import.meta.env.VITE_ENABLE_PUSH_NOTIFICATIONS === 'true',
};

// API configuration
export const apiConfig = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  stripePublishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '',
};

// Rate limiting
export const rateLimiting = {
  maxRequests: parseInt(import.meta.env.VITE_RATE_LIMIT_MAX || '100', 10),
  windowMs: parseInt(import.meta.env.VITE_RATE_LIMIT_WINDOW || '60000', 10),
};

// File upload configuration
export const uploadConfig = {
  maxFileSize: parseInt(import.meta.env.VITE_MAX_FILE_SIZE || '10485760', 10), // 10MB default
  allowedFileTypes: (import.meta.env.VITE_ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/webp,application/pdf,video/mp4').split(','),
};

// Subscription tiers
export const subscriptionTiers = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    priceYearly: 0,
    jobLimit: 3,
    teamLimit: 1,
    features: [
      'Up to 3 active jobs',
      'Basic proof entries',
      'Email support',
      '7-day proof retention',
    ],
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    price: 29,
    priceYearly: 24,
    stripePriceIdMonthly: 'price_starter_monthly',
    stripePriceIdYearly: 'price_starter_yearly',
    jobLimit: 10,
    teamLimit: 3,
    features: [
      'Up to 10 active jobs',
      'GPS-verified proof',
      'Team collaboration (3 members)',
      'PDF reports',
      'Email support',
      '30-day proof retention',
    ],
  },
  professional: {
    id: 'professional',
    name: 'Professional',
    price: 79,
    priceYearly: 65,
    stripePriceIdMonthly: 'price_pro_monthly',
    stripePriceIdYearly: 'price_pro_yearly',
    jobLimit: 50,
    teamLimit: 10,
    popular: true,
    features: [
      'Up to 50 active jobs',
      'GPS-verified proof',
      'Team collaboration (10 members)',
      'PDF & Excel reports',
      'Priority support',
      'Client portal access',
      '90-day proof retention',
      '14-day free trial',
    ],
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    price: 199,
    priceYearly: 165,
    stripePriceIdMonthly: 'price_enterprise_monthly',
    stripePriceIdYearly: 'price_enterprise_yearly',
    jobLimit: -1, // Unlimited
    teamLimit: -1, // Unlimited
    features: [
      'Unlimited jobs',
      'Unlimited team members',
      'Custom branding',
      'API access',
      'Dedicated account manager',
      'SLA guarantee (99.9% uptime)',
      'Custom integrations',
      'Unlimited proof retention',
      'Advanced analytics',
    ],
  },
};

// Security configuration
export const securityConfig = {
  // Session timeout in milliseconds (30 minutes)
  sessionTimeout: 30 * 60 * 1000,
  
  // Password requirements
  passwordMinLength: 8,
  passwordRequireUppercase: true,
  passwordRequireNumber: true,
  passwordRequireSpecial: true,
  
  // CORS allowed origins
  allowedOrigins: (import.meta.env.VITE_ALLOWED_ORIGINS || '').split(',').filter(Boolean),
  
  // Content Security Policy
  cspDirectives: {
    'default-src': ["'self'"],
    'script-src': ["'self'", "'unsafe-inline'", 'https://js.stripe.com', 'https://www.googletagmanager.com'],
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    'img-src': ["'self'", 'data:', 'https:', 'blob:'],
    'font-src': ["'self'", 'https://fonts.gstatic.com'],
    'connect-src': ["'self'", 'https://*.supabase.co', 'https://api.stripe.com', 'https://www.google-analytics.com'],
    'frame-src': ["'self'", 'https://js.stripe.com', 'https://hooks.stripe.com'],
  },
};

// Monitoring configuration
export const monitoringConfig = {
  sentry: {
    dsn: import.meta.env.VITE_SENTRY_DSN || '',
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || import.meta.env.MODE,
    tracesSampleRate: parseFloat(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE || '0.1'),
  },
  analytics: {
    measurementId: import.meta.env.VITE_GA_MEASUREMENT_ID || '',
  },
};

// PWA configuration
export const pwaConfig = {
  name: appConfig.name,
  shortName: 'ProJob',
  description: 'Professional job documentation and proof management',
  themeColor: '#3b82f6',
  backgroundColor: '#ffffff',
  display: 'standalone' as const,
  orientation: 'portrait' as const,
  scope: '/',
  startUrl: '/',
};

// Cache configuration for service worker
export const cacheConfig = {
  // Cache names
  staticCache: 'projob-static-v1',
  dynamicCache: 'projob-dynamic-v1',
  imageCache: 'projob-images-v1',
  
  // Max items in dynamic cache
  maxDynamicCacheItems: 50,
  
  // Max age for cached items (in seconds)
  maxAge: {
    static: 7 * 24 * 60 * 60, // 7 days
    dynamic: 24 * 60 * 60, // 1 day
    images: 30 * 24 * 60 * 60, // 30 days
  },
};

// Validation helpers
export const validateConfig = (): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!features.demoMode) {
    if (!apiConfig.supabaseUrl) {
      errors.push('VITE_SUPABASE_URL is required');
    }
    if (!apiConfig.supabaseAnonKey) {
      errors.push('VITE_SUPABASE_ANON_KEY is required');
    }
  }

  if (isProduction) {
    if (!appConfig.url.startsWith('https://')) {
      errors.push('VITE_APP_URL must use HTTPS in production');
    }
    if (features.demoMode) {
      errors.push('Demo mode should be disabled in production');
    }
    if (!features.errorReporting) {
      console.warn('Error reporting is disabled in production');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

// Log configuration on startup (development only)
if (isDevelopment) {
  console.group('🔧 ProJob Shield Configuration');
  console.log('Environment:', import.meta.env.MODE);
  console.log('Demo Mode:', features.demoMode);
  console.log('Analytics:', features.analytics);
  console.log('Error Reporting:', features.errorReporting);
  console.log('PWA:', features.pwa);
  
  const validation = validateConfig();
  if (!validation.valid) {
    console.warn('Configuration errors:', validation.errors);
  } else {
    console.log('Configuration: ✅ Valid');
  }
  console.groupEnd();
}

export default {
  app: appConfig,
  features,
  api: apiConfig,
  rateLimiting,
  upload: uploadConfig,
  subscriptions: subscriptionTiers,
  security: securityConfig,
  monitoring: monitoringConfig,
  pwa: pwaConfig,
  cache: cacheConfig,
  validateConfig,
};
