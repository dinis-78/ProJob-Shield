/**
 * Subscription Limits Helper
 * 
 * Manages subscription tier limits for Starter and Enterprise plans:
 * - Starter ($29/mo): 3 new projects per month, 5 internal users per project
 * - Enterprise ($199/mo): Unlimited projects, unlimited users
 */

export type SubscriptionTier = 'free' | 'starter' | 'pro' | 'enterprise';

export interface SubscriptionPlanLimits {
  tier: SubscriptionTier;
  displayName: string;
  price: number;
  yearlyPrice: number;
  maxMonthlyProjects: number; // -1 for unlimited
  maxTeamMembersPerProject: number; // -1 for unlimited
  maxStorageGB: number;
  features: {
    gpsVerification: boolean;
    weatherLogging: boolean;
    brandedReports: boolean;
    clientPortal: boolean;
    clientApprovalWorkflows: boolean;
    disputeResolution: boolean;
    advancedAnalytics: boolean;
    apiAccess: boolean;
    subcontractorManagement: boolean;
    externalContractors: boolean;
    multiCountryCollaboration: boolean;
    prioritySupport: boolean;
  };
}

export const PLAN_LIMITS: Record<SubscriptionTier, SubscriptionPlanLimits> = {
  free: {
    tier: 'free',
    displayName: 'Free Trial',
    price: 0,
    yearlyPrice: 0,
    maxMonthlyProjects: 3, // 3 total during trial, not monthly
    maxTeamMembersPerProject: 1,
    maxStorageGB: 0.5,
    features: {
      gpsVerification: false,
      weatherLogging: false,
      brandedReports: false,
      clientPortal: false,
      clientApprovalWorkflows: false,
      disputeResolution: false,
      advancedAnalytics: false,
      apiAccess: false,
      subcontractorManagement: false,
      externalContractors: false,
      multiCountryCollaboration: false,
      prioritySupport: false,
    },
  },
  starter: {
    tier: 'starter',
    displayName: 'Starter',
    price: 29,
    yearlyPrice: 290, // 2 months free
    maxMonthlyProjects: 3,
    maxTeamMembersPerProject: 5,
    maxStorageGB: 25,
    features: {
      gpsVerification: true,
      weatherLogging: true,
      brandedReports: true,
      clientPortal: true,
      clientApprovalWorkflows: false,
      disputeResolution: false,
      advancedAnalytics: false,
      apiAccess: false,
      subcontractorManagement: false,
      externalContractors: false,
      multiCountryCollaboration: false,
      prioritySupport: false,
    },
  },
  pro: {
    // Pro is now same as Starter for backwards compatibility
    tier: 'pro',
    displayName: 'Starter',
    price: 29,
    yearlyPrice: 290,
    maxMonthlyProjects: 3,
    maxTeamMembersPerProject: 5,
    maxStorageGB: 25,
    features: {
      gpsVerification: true,
      weatherLogging: true,
      brandedReports: true,
      clientPortal: true,
      clientApprovalWorkflows: false,
      disputeResolution: false,
      advancedAnalytics: false,
      apiAccess: false,
      subcontractorManagement: false,
      externalContractors: false,
      multiCountryCollaboration: false,
      prioritySupport: false,
    },
  },
  enterprise: {
    tier: 'enterprise',
    displayName: 'Enterprise',
    price: 199,
    yearlyPrice: 1990, // 2 months free
    maxMonthlyProjects: -1, // Unlimited
    maxTeamMembersPerProject: -1, // Unlimited
    maxStorageGB: 100,
    features: {
      gpsVerification: true,
      weatherLogging: true,
      brandedReports: true,
      clientPortal: true,
      clientApprovalWorkflows: true,
      disputeResolution: true,
      advancedAnalytics: true,
      apiAccess: true,
      subcontractorManagement: true,
      externalContractors: true,
      multiCountryCollaboration: true,
      prioritySupport: true,
    },
  },
};

export interface ProjectLimitCheck {
  allowed: boolean;
  reason: string;
  tier: SubscriptionTier;
  monthlyCount: number;
  monthlyLimit: number;
  remaining: number;
  isUnlimited: boolean;
  upgradeRequired: boolean;
}

export interface TeamMemberLimitCheck {
  allowed: boolean;
  reason: string;
  currentCount: number;
  maxMembers: number;
  remaining: number;
  isUnlimited: boolean;
  upgradeRequired: boolean;
}

/**
 * Check if user can create a new project based on their subscription tier
 */
export function checkProjectLimit(
  tier: SubscriptionTier,
  monthlyProjectCount: number
): ProjectLimitCheck {
  const limits = PLAN_LIMITS[tier] || PLAN_LIMITS.free;
  const maxMonthly = limits.maxMonthlyProjects;

  // Unlimited
  if (maxMonthly === -1) {
    return {
      allowed: true,
      reason: 'Unlimited projects with Enterprise plan',
      tier,
      monthlyCount: monthlyProjectCount,
      monthlyLimit: -1,
      remaining: -1,
      isUnlimited: true,
      upgradeRequired: false,
    };
  }

  // Check limit
  if (monthlyProjectCount < maxMonthly) {
    const remaining = maxMonthly - monthlyProjectCount;
    return {
      allowed: true,
      reason: `${remaining} project${remaining === 1 ? '' : 's'} remaining this month`,
      tier,
      monthlyCount: monthlyProjectCount,
      monthlyLimit: maxMonthly,
      remaining,
      isUnlimited: false,
      upgradeRequired: false,
    };
  }

  // At limit
  return {
    allowed: false,
    reason: `Starter plan allows up to ${maxMonthly} new projects per month. Upgrade to Enterprise for unlimited projects.`,
    tier,
    monthlyCount: monthlyProjectCount,
    monthlyLimit: maxMonthly,
    remaining: 0,
    isUnlimited: false,
    upgradeRequired: true,
  };
}

/**
 * Check if user can add a team member to a project based on their subscription tier
 */
export function checkTeamMemberLimit(
  tier: SubscriptionTier,
  currentTeamCount: number
): TeamMemberLimitCheck {
  const limits = PLAN_LIMITS[tier] || PLAN_LIMITS.free;
  const maxMembers = limits.maxTeamMembersPerProject;

  // Unlimited
  if (maxMembers === -1) {
    return {
      allowed: true,
      reason: 'Unlimited team members with Enterprise plan',
      currentCount: currentTeamCount,
      maxMembers: -1,
      remaining: -1,
      isUnlimited: true,
      upgradeRequired: false,
    };
  }

  // Check limit
  if (currentTeamCount < maxMembers) {
    const remaining = maxMembers - currentTeamCount;
    return {
      allowed: true,
      reason: `${remaining} team member slot${remaining === 1 ? '' : 's'} available`,
      currentCount: currentTeamCount,
      maxMembers,
      remaining,
      isUnlimited: false,
      upgradeRequired: false,
    };
  }

  // At limit
  return {
    allowed: false,
    reason: `Starter plan allows up to ${maxMembers} internal users per project. Upgrade to Enterprise for unlimited team members.`,
    currentCount: currentTeamCount,
    maxMembers,
    remaining: 0,
    isUnlimited: false,
    upgradeRequired: true,
  };
}

/**
 * Get the current month as a Date object (first day of month)
 */
export function getCurrentMonth(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

/**
 * Check if a date is in the current month
 */
export function isCurrentMonth(date: Date | string): boolean {
  const checkDate = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  return (
    checkDate.getFullYear() === now.getFullYear() &&
    checkDate.getMonth() === now.getMonth()
  );
}

/**
 * Format the monthly limit display text
 */
export function formatMonthlyLimitText(
  monthlyCount: number,
  monthlyLimit: number
): string {
  if (monthlyLimit === -1) {
    return 'Unlimited projects';
  }
  return `${monthlyCount}/${monthlyLimit} projects this month`;
}

/**
 * Format the team member limit display text
 */
export function formatTeamLimitText(
  currentCount: number,
  maxMembers: number
): string {
  if (maxMembers === -1) {
    return 'Unlimited team members';
  }
  return `${currentCount}/${maxMembers} team members`;
}

/**
 * Get upgrade message based on what limit was hit
 */
export function getUpgradeMessage(limitType: 'project' | 'team'): string {
  if (limitType === 'project') {
    return 'Upgrade to Enterprise for unlimited projects and unlock advanced features like client approval workflows, dispute resolution tools, and multi-country collaboration.';
  }
  return 'Upgrade to Enterprise for unlimited team members per project, plus external contractor management and advanced collaboration features.';
}



/**
 * Calculate savings for yearly billing
 */
export function calculateYearlySavings(tier: SubscriptionTier): number {
  const limits = PLAN_LIMITS[tier];
  if (!limits || limits.price === 0) return 0;
  
  const monthlyTotal = limits.price * 12;
  return monthlyTotal - limits.yearlyPrice;
}

/**
 * Get feature comparison for upgrade modal
 */
export function getFeatureComparison() {
  return {
    starter: {
      name: 'Starter',
      price: '$29/mo',
      highlights: [
        '3 new projects per month',
        '5 team members per project',
        '25GB storage',
        'GPS verification',
        'Weather logging',
        'Branded PDF reports',
        'Client portal access',
      ],
    },
    enterprise: {
      name: 'Enterprise',
      price: '$199/mo',
      highlights: [
        'Unlimited projects',
        'Unlimited team members',
        '100GB storage',
        'Everything in Starter',
        'Client approval workflows',
        'Dispute resolution tools',
        'Advanced analytics',
        'API access (1,000 calls/mo)',
        'External contractor management',
        'Multi-country collaboration',
        'Priority phone support',
      ],
    },
  };
}

/**
 * Calculate time remaining until the next billing cycle reset
 */
export function calculateTimeUntilReset(resetDate: string | null): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  formattedDate: string;
} {
  let targetDate: Date;
  
  if (!resetDate) {
    // Default to next month start
    const now = new Date();
    targetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  } else {
    targetDate = new Date(resetDate);
  }

  const now = new Date();
  const diff = Math.max(0, targetDate.getTime() - now.getTime());

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
    totalMs: diff,
    formattedDate: targetDate.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    })
  };
}

/**
 * Format the countdown display
 */
export function formatCountdown(timeRemaining: {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}): string {
  const parts: string[] = [];
  
  if (timeRemaining.days > 0) {
    parts.push(`${timeRemaining.days}d`);
  }
  if (timeRemaining.hours > 0 || parts.length > 0) {
    parts.push(`${timeRemaining.hours}h`);
  }
  if (timeRemaining.minutes > 0 || parts.length > 0) {
    parts.push(`${timeRemaining.minutes}m`);
  }
  parts.push(`${timeRemaining.seconds}s`);
  
  return parts.join(' ');
}
