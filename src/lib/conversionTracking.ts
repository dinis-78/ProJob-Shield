/**
 * Conversion & Churn Tracking Module
 * 
 * Tracks user journey from signup to subscription conversion,
 * tier upgrades, and churn indicators.
 */

import { analytics, trackEvent } from './analytics';

// Conversion funnel stages
export type FunnelStage = 
  | 'landing_view'
  | 'pricing_view'
  | 'signup_started'
  | 'signup_completed'
  | 'first_job_created'
  | 'first_proof_uploaded'
  | 'checkout_started'
  | 'checkout_completed'
  | 'subscription_active';

// Subscription events
export type SubscriptionEvent =
  | 'trial_started'
  | 'trial_ended'
  | 'upgrade_started'
  | 'upgrade_completed'
  | 'downgrade_started'
  | 'downgrade_completed'
  | 'cancellation_started'
  | 'cancellation_completed'
  | 'reactivation';

// Churn indicators
export type ChurnIndicator =
  | 'no_login_7_days'
  | 'no_login_14_days'
  | 'no_login_30_days'
  | 'no_jobs_created'
  | 'no_proof_uploaded'
  | 'support_ticket_opened'
  | 'billing_failed'
  | 'downgrade_requested';

interface ConversionData {
  stage: FunnelStage;
  timestamp: string;
  source?: string;
  medium?: string;
  campaign?: string;
  referrer?: string;
}

interface SubscriptionData {
  userId: string;
  fromTier: string;
  toTier: string;
  reason?: string;
  value?: number;
}

class ConversionTracker {
  private sessionId: string;
  private funnelData: ConversionData[] = [];

  constructor() {
    this.sessionId = this.generateSessionId();
    this.loadFunnelData();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private loadFunnelData() {
    try {
      const stored = localStorage.getItem('conversion_funnel');
      if (stored) {
        this.funnelData = JSON.parse(stored);
      }
    } catch (e) {
      this.funnelData = [];
    }
  }

  private saveFunnelData() {
    try {
      localStorage.setItem('conversion_funnel', JSON.stringify(this.funnelData));
    } catch (e) {
      // Ignore storage errors
    }
  }

  /**
   * Track funnel stage progression
   */
  trackFunnelStage(stage: FunnelStage, additionalData?: Record<string, string | number>) {
    const data: ConversionData = {
      stage,
      timestamp: new Date().toISOString(),
      source: this.getUTMParam('utm_source'),
      medium: this.getUTMParam('utm_medium'),
      campaign: this.getUTMParam('utm_campaign'),
      referrer: document.referrer || undefined,
    };

    this.funnelData.push(data);
    this.saveFunnelData();

    // Send to analytics
    trackEvent({
      name: 'funnel_stage',
      category: 'conversion',
      label: stage,
      params: {
        session_id: this.sessionId,
        funnel_stage: stage,
        ...additionalData,
      },
    });

    console.log('[ConversionTracker] Stage tracked:', stage);
  }

  /**
   * Track subscription tier changes
   */
  trackTierChange(event: SubscriptionEvent, data: SubscriptionData) {
    trackEvent({
      name: event,
      category: 'conversion',
      label: `${data.fromTier}_to_${data.toTier}`,
      value: data.value,
      params: {
        user_id: data.userId,
        from_tier: data.fromTier,
        to_tier: data.toTier,
        reason: data.reason || 'not_specified',
      },
    });

    // Track specific conversion metrics
    if (event === 'upgrade_completed') {
      this.trackUpgradeConversion(data);
    } else if (event === 'downgrade_completed' || event === 'cancellation_completed') {
      this.trackChurnEvent(data);
    }
  }

  /**
   * Track upgrade conversion
   */
  private trackUpgradeConversion(data: SubscriptionData) {
    const conversionPath = this.getConversionPath();
    
    trackEvent({
      name: 'subscription_upgrade',
      category: 'conversion',
      value: data.value,
      params: {
        conversion_path: conversionPath.join(' > '),
        days_to_convert: this.getDaysToConvert(),
        from_tier: data.fromTier,
        to_tier: data.toTier,
      },
    });
  }

  /**
   * Track churn event
   */
  private trackChurnEvent(data: SubscriptionData) {
    trackEvent({
      name: 'subscription_churn',
      category: 'conversion',
      params: {
        user_id: data.userId,
        churned_tier: data.fromTier,
        reason: data.reason || 'not_specified',
        lifetime_days: this.getAccountLifetimeDays(),
      },
    });
  }

  /**
   * Track churn indicators (early warning signs)
   */
  trackChurnIndicator(indicator: ChurnIndicator, userId: string) {
    trackEvent({
      name: 'churn_indicator',
      category: 'conversion',
      label: indicator,
      params: {
        user_id: userId,
        indicator_type: indicator,
      },
    });
  }

  /**
   * Track Starter to Professional conversion attempt
   */
  trackStarterToProConversion(userId: string, trigger: string) {
    trackEvent({
      name: 'starter_to_pro_attempt',
      category: 'conversion',
      label: trigger,
      params: {
        user_id: userId,
        trigger_point: trigger,
        days_on_starter: this.getDaysOnTier('free'),
        jobs_created: this.getJobsCreated(),
      },
    });
  }

  /**
   * Track Professional to Enterprise conversion attempt
   */
  trackProToEnterpriseConversion(userId: string, trigger: string) {
    trackEvent({
      name: 'pro_to_enterprise_attempt',
      category: 'conversion',
      label: trigger,
      params: {
        user_id: userId,
        trigger_point: trigger,
        days_on_pro: this.getDaysOnTier('pro'),
        team_size: this.getTeamSize(),
      },
    });
  }

  /**
   * Track feature limit hit (upgrade trigger)
   */
  trackFeatureLimitHit(feature: string, currentTier: string, userId: string) {
    trackEvent({
      name: 'feature_limit_hit',
      category: 'conversion',
      label: feature,
      params: {
        user_id: userId,
        feature_name: feature,
        current_tier: currentTier,
      },
    });
  }

  /**
   * Track pricing page engagement
   */
  trackPricingEngagement(action: string, tier?: string) {
    trackEvent({
      name: 'pricing_engagement',
      category: 'conversion',
      label: action,
      params: {
        action_type: action,
        tier_viewed: tier || 'all',
        session_id: this.sessionId,
      },
    });
  }

  /**
   * Get UTM parameter from URL
   */
  private getUTMParam(param: string): string | undefined {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      return urlParams.get(param) || undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * Get conversion path from funnel data
   */
  private getConversionPath(): string[] {
    return this.funnelData.map(d => d.stage);
  }

  /**
   * Calculate days to convert from first visit
   */
  private getDaysToConvert(): number {
    if (this.funnelData.length === 0) return 0;
    
    const firstVisit = new Date(this.funnelData[0].timestamp);
    const now = new Date();
    return Math.floor((now.getTime() - firstVisit.getTime()) / (1000 * 60 * 60 * 24));
  }

  /**
   * Get account lifetime in days
   */
  private getAccountLifetimeDays(): number {
    try {
      const signupDate = localStorage.getItem('signup_date');
      if (!signupDate) return 0;
      
      const signup = new Date(signupDate);
      const now = new Date();
      return Math.floor((now.getTime() - signup.getTime()) / (1000 * 60 * 60 * 24));
    } catch {
      return 0;
    }
  }

  /**
   * Get days on current tier
   */
  private getDaysOnTier(tier: string): number {
    try {
      const tierStartDate = localStorage.getItem(`tier_${tier}_start`);
      if (!tierStartDate) return 0;
      
      const start = new Date(tierStartDate);
      const now = new Date();
      return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    } catch {
      return 0;
    }
  }

  /**
   * Get jobs created count
   */
  private getJobsCreated(): number {
    try {
      return parseInt(localStorage.getItem('jobs_created_count') || '0', 10);
    } catch {
      return 0;
    }
  }

  /**
   * Get team size
   */
  private getTeamSize(): number {
    try {
      return parseInt(localStorage.getItem('team_size') || '1', 10);
    } catch {
      return 1;
    }
  }

  /**
   * Set signup date for lifetime tracking
   */
  setSignupDate() {
    localStorage.setItem('signup_date', new Date().toISOString());
  }

  /**
   * Set tier start date
   */
  setTierStartDate(tier: string) {
    localStorage.setItem(`tier_${tier}_start`, new Date().toISOString());
  }

  /**
   * Increment jobs created counter
   */
  incrementJobsCreated() {
    const current = this.getJobsCreated();
    localStorage.setItem('jobs_created_count', String(current + 1));
  }

  /**
   * Set team size
   */
  setTeamSize(size: number) {
    localStorage.setItem('team_size', String(size));
  }

  /**
   * Get conversion analytics summary
   */
  getConversionSummary() {
    return {
      sessionId: this.sessionId,
      funnelStages: this.funnelData,
      daysToConvert: this.getDaysToConvert(),
      accountLifetime: this.getAccountLifetimeDays(),
      jobsCreated: this.getJobsCreated(),
      teamSize: this.getTeamSize(),
    };
  }

  /**
   * Clear conversion data (for testing)
   */
  clearData() {
    this.funnelData = [];
    localStorage.removeItem('conversion_funnel');
    localStorage.removeItem('signup_date');
    localStorage.removeItem('jobs_created_count');
    localStorage.removeItem('team_size');
  }
}

// Export singleton instance
export const conversionTracker = new ConversionTracker();

// Convenience exports
export const trackFunnelStage = (stage: FunnelStage, data?: Record<string, string | number>) =>
  conversionTracker.trackFunnelStage(stage, data);

export const trackTierChange = (event: SubscriptionEvent, data: SubscriptionData) =>
  conversionTracker.trackTierChange(event, data);

export const trackChurnIndicator = (indicator: ChurnIndicator, userId: string) =>
  conversionTracker.trackChurnIndicator(indicator, userId);

export const trackStarterToProConversion = (userId: string, trigger: string) =>
  conversionTracker.trackStarterToProConversion(userId, trigger);

export const trackProToEnterpriseConversion = (userId: string, trigger: string) =>
  conversionTracker.trackProToEnterpriseConversion(userId, trigger);

export const trackFeatureLimitHit = (feature: string, currentTier: string, userId: string) =>
  conversionTracker.trackFeatureLimitHit(feature, currentTier, userId);

export const trackPricingEngagement = (action: string, tier?: string) =>
  conversionTracker.trackPricingEngagement(action, tier);

export default conversionTracker;
