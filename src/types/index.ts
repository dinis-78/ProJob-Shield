export interface User {
  id: string;
  email: string;
  full_name: string;
  user_type: 'contractor' | 'homeowner' | 'project_owner' | 'architect' | 'designer' | 'developer';
  company_name?: string;
  phone?: string;
  license_number?: string;
  professional_license?: string;
  specializations?: string[];
  portfolio_url?: string;
  subscription_tier: 'free' | 'pro' | 'enterprise';
  subscription_status: string;
  email_verified?: boolean;
  email_verified_at?: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// JOB WORKFLOW TYPES
// ============================================

export type JobWorkflowStep = 
  | 'created'
  | 'contractor_assigned'
  | 'proof_defined'
  | 'in_progress'
  | 'proof_submitted'
  | 'under_review'
  | 'approved'
  | 'completed'
  | 'disputed';

export interface Job {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  client_name: string;
  client_email?: string;
  client_phone?: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zip_code?: string;
  status: 'active' | 'completed' | 'disputed' | 'cancelled';
  start_date?: string;
  end_date?: string;
  contract_amount?: number;
  created_at: string;
  updated_at: string;
  proof_entries?: ProofEntry[];
  milestones?: Milestone[];
  // New workflow fields
  workflow_step?: JobWorkflowStep;
  contractor_id?: string;
  contractor_accepted_at?: string;
  proof_submitted_at?: string;
  client_approved_at?: string;
  template_id?: string;
  proof_requirements?: ProofRequirement[];
}

// ============================================
// PROOF REQUIREMENTS TYPES
// ============================================

export type ProofRequirementType = 'photo' | 'video' | 'document' | 'signature' | 'checklist' | 'gps_location';

export interface ProofRequirement {
  id: string;
  job_id: string;
  requirement_type: ProofRequirementType;
  title: string;
  description?: string;
  min_count: number;
  is_required: boolean;
  require_gps: boolean;
  require_timestamp: boolean;
  checklist_items?: ChecklistItem[];
  is_satisfied: boolean;
  satisfied_at?: string;
  satisfied_by?: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ChecklistItem {
  id: string;
  item: string;
  completed: boolean;
  completed_at?: string;
}

// ============================================
// JOB CERTIFICATE TYPES
// ============================================

export interface JobCertificate {
  id: string;
  job_id: string;
  certificate_number: string;
  certificate_hash: string;
  job_title: string;
  job_description?: string;
  client_name?: string;
  client_email?: string;
  contractor_name?: string;
  contractor_email?: string;
  job_address?: string;
  job_city?: string;
  job_state?: string;
  job_country?: string;
  job_start_date?: string;
  job_completion_date?: string;
  contract_amount?: number;
  proof_count: number;
  gps_verified_count: number;
  proof_summary: ProofSummaryItem[];
  client_signature_url?: string;
  client_signed_at?: string;
  contractor_signature_url?: string;
  contractor_signed_at?: string;
  public_url_token?: string;
  is_public: boolean;
  status: 'draft' | 'issued' | 'revoked';
  issued_at?: string;
  revoked_at?: string;
  revoked_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface ProofSummaryItem {
  type: string;
  title: string;
  count: number;
  gps_verified: number;
  timestamps: string[];
}

// ============================================
// USER REPUTATION TYPES
// ============================================

export interface UserReputation {
  id: string;
  user_id: string;
  total_jobs: number;
  completed_jobs: number;
  disputed_jobs: number;
  cancelled_jobs: number;
  total_proofs_submitted: number;
  proofs_accepted: number;
  proofs_rejected: number;
  on_time_completions: number;
  late_completions: number;
  avg_completion_days?: number;
  completion_rate: number;
  proof_acceptance_rate: number;
  on_time_rate: number;
  badges: ReputationBadge[];
  is_verified_contractor: boolean;
  verified_at?: string;
  trust_score: number;
  last_calculated_at: string;
  created_at: string;
  updated_at: string;
}

export interface ReputationBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned_at: string;
}

// ============================================
// JOB TEMPLATE TYPES
// ============================================

export type JobTemplateIndustry = 
  | 'construction'
  | 'cleaning'
  | 'freelance'
  | 'property_maintenance'
  | 'landscaping'
  | 'plumbing'
  | 'electrical'
  | 'hvac'
  | 'other';

export interface JobTemplate {
  id: string;
  name: string;
  description?: string;
  industry: JobTemplateIndustry;
  default_proof_requirements: TemplateProofRequirement[];
  default_deadline_days?: number;
  default_checklist: TemplateChecklistItem[];
  is_system_template: boolean;
  created_by?: string;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

export interface TemplateProofRequirement {
  type: ProofRequirementType;
  title: string;
  min_count: number;
  require_gps?: boolean;
}

export interface TemplateChecklistItem {
  item: string;
}

// ============================================
// SUBSCRIPTION LIMITS
// Updated: Starter ($29) and Enterprise ($199)
// ============================================

export interface SubscriptionLimits {
  tier: 'free' | 'starter' | 'pro' | 'enterprise';
  displayName: string;
  price: number;
  maxMonthlyProjects: number; // -1 for unlimited
  maxTeamMembersPerProject: number; // -1 for unlimited
  max_storage_gb: number;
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
    prioritySupport: boolean;
  };
}

export const SUBSCRIPTION_LIMITS: Record<string, SubscriptionLimits> = {
  free: {
    tier: 'free',
    displayName: 'Free Trial',
    price: 0,
    maxMonthlyProjects: 3, // 3 total during trial
    maxTeamMembersPerProject: 1,
    max_storage_gb: 0.5, // 500MB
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
      prioritySupport: false,
    },
  },
  starter: {
    tier: 'starter',
    displayName: 'Starter',
    price: 29,
    maxMonthlyProjects: 3, // 3 new projects per month
    maxTeamMembersPerProject: 5, // 5 internal users per project
    max_storage_gb: 25, // 25GB storage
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
      prioritySupport: false,
    },
  },
  pro: {
    // Pro is now same as Starter for backwards compatibility
    tier: 'pro',
    displayName: 'Starter',
    price: 29,
    maxMonthlyProjects: 3,
    maxTeamMembersPerProject: 5,
    max_storage_gb: 25,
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
      prioritySupport: false,
    },
  },
  enterprise: {
    tier: 'enterprise',
    displayName: 'Enterprise',
    price: 199,
    maxMonthlyProjects: -1, // unlimited
    maxTeamMembersPerProject: -1, // unlimited
    max_storage_gb: 100, // 100GB storage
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
      prioritySupport: true,
    },
  },
};






// ============================================
// EXISTING TYPES (unchanged)
// ============================================

export interface ProofEntry {
  id: string;
  job_id: string;
  user_id: string;
  entry_type: 'photo' | 'video' | 'document' | 'note' | 'signature';
  title: string;
  description?: string;
  file_url?: string;
  file_name?: string;
  file_size?: number;
  gps_latitude?: number;
  gps_longitude?: number;
  weather_conditions?: string;
  timestamp: string;
  blockchain_hash?: string;
  created_at: string;
  // New fields for proof requirements
  requirement_id?: string;
  status?: 'pending' | 'accepted' | 'rejected';
  rejection_reason?: string;
}

export interface Milestone {
  id: string;
  job_id: string;
  title: string;
  description?: string;
  due_date?: string;
  completed_date?: string;
  status: 'pending' | 'in_progress' | 'completed';
  amount?: number;
  created_at: string;
}

export interface PDFReport {
  id: string;
  job_id: string;
  user_id: string;
  report_type: 'progress' | 'completion' | 'dispute' | 'invoice';
  file_url?: string;
  generated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'proof_added' | 'job_status' | 'client_view' | 'report_generated' | 'milestone_completed' | 'system' | 'team_invite' | 'team_assignment' | 'proof_rejected' | 'proof_accepted' | 'job_deadline' | 'missing_proof';
  title: string;
  message: string;
  job_id?: string;
  read: boolean;
  created_at: string;
}

export interface ClientAccess {
  id: string;
  job_id: string;
  access_token: string;
  client_email?: string;
  client_name?: string;
  expires_at?: string;
  view_count: number;
  last_viewed_at?: string;
  created_at: string;
}

export interface TeamMember {
  id: string;
  owner_id: string;
  email: string;
  full_name?: string;
  role: 'admin' | 'member' | 'viewer';
  permissions: TeamPermissions;
  status: 'pending' | 'active' | 'inactive';
  invited_at: string;
  accepted_at?: string;
  created_at: string;
  updated_at: string;
  assigned_jobs?: TeamJobAssignment[];
}

export interface TeamPermissions {
  view_jobs: boolean;
  add_proof: boolean;
  manage_jobs: boolean;
}

export interface TeamJobAssignment {
  id: string;
  team_member_id: string;
  job_id: string;
  assigned_at: string;
  assigned_by: string;
  job?: Job;
}

export interface TeamInvitation {
  id: string;
  team_member_id: string;
  invitation_token: string;
  email_sent?: boolean;
  email_sent_at?: string;
  expires_at: string;
  used_at?: string;
  created_at: string;
}

// Activity Log Types
export interface ActivityLogEntry {
  id: string;
  user_id: string;
  action_type: string;
  entity_type: string;
  entity_id?: string;
  description: string;
  metadata?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

// User Settings Types
export interface UserSettings {
  id: string;
  user_id: string;
  notification_preferences: {
    email_notifications: boolean;
    push_notifications: boolean;
    job_updates: boolean;
    team_updates: boolean;
    marketing: boolean;
  };
  display_preferences: {
    theme: 'light' | 'dark' | 'system';
    compact_view: boolean;
    default_view: string;
  };
  security_settings: {
    two_factor_enabled: boolean;
    session_timeout: number;
  };
  integration_settings: {
    webhooks: string[];
    api_enabled: boolean;
  };
  created_at: string;
  updated_at: string;
}


export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  period: string;
  features: string[];
  popular?: boolean;
  priceId?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company?: string;
  image: string;
  content: string;
  rating: number;
}

export interface OfflineQueueItem {
  id?: number;

  type: 'proof_upload' | 'job_update' | 'milestone_update';
  data: any;
  timestamp: number;
  url: string;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount?: number;
  fileData?: {
    name: string;
    type: string;
    base64: string;
  };
}

export interface PWAInstallPrompt {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// Dispute Resolution Types
export interface Dispute {
  id: string;
  job_id: string;
  user_id: string;
  status: 'open' | 'under_review' | 'resolved' | 'escalated' | 'closed';
  dispute_type: 'payment' | 'quality' | 'timeline' | 'scope' | 'damage' | 'other';
  title: string;
  description: string;
  client_claim?: string;
  contractor_response?: string;
  resolution_notes?: string;
  amount_disputed?: number;
  opened_at: string;
  resolved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface DisputeNote {
  id: string;
  dispute_id: string;
  user_id: string;
  note_type: 'note' | 'evidence_added' | 'status_change' | 'communication' | 'legal';
  content: string;
  attachments?: string[];
  is_internal: boolean;
  created_at: string;
}

export interface DisputeEvidence {
  id: string;
  dispute_id: string;
  proof_entry_id?: string;
  evidence_type: 'photo' | 'video' | 'document' | 'contract' | 'communication' | 'invoice' | 'other';
  title: string;
  description?: string;
  file_url?: string;
  is_gps_verified: boolean;
  timestamp: string;
  added_at: string;
}

export interface DisputeReport {
  id: string;
  dispute_id: string;
  job_id: string;
  report_type: 'summary' | 'full' | 'legal';
  file_url: string;
  generated_at: string;
  includes_evidence: boolean;
  includes_timeline: boolean;
  includes_gps_data: boolean;
}


// Subscription Types
export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  stripe_price_id?: string;
  plan_id: string;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'incomplete_expired';
  current_period_start?: string;
  current_period_end?: string;
  cancel_at_period_end: boolean;
  canceled_at?: string;
  trial_start?: string;
  trial_end?: string;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  user_id: string;
  subscription_id?: string;
  stripe_invoice_id?: string;
  stripe_payment_intent_id?: string;
  amount_due: number;
  amount_paid: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible' | 'failed';
  invoice_pdf?: string;
  hosted_invoice_url?: string;
  period_start?: string;
  period_end?: string;
  due_date?: string;
  paid_at?: string;
  created_at: string;
}

export interface PaymentMethod {
  id: string;
  user_id: string;
  stripe_payment_method_id?: string;
  type: string;
  card_brand?: string;
  card_last4?: string;
  card_exp_month?: number;
  card_exp_year?: number;
  is_default: boolean;
  created_at: string;
}


// Enhanced Chat Message Types
export interface MessageReaction {
  emoji: string;
  users: { id: string; name: string }[];
  count: number;
}

export interface LinkPreview {
  url: string;
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
}

export interface ChatMessage {
  id: string;
  job_id: string;
  sender_id: string;
  sender_name: string;
  sender_type: 'contractor' | 'client' | 'team_member';
  sender_avatar?: string;
  content?: string;
  message_type: 'text' | 'image' | 'document' | 'proof_reference' | 'system' | 'voice' | 'forwarded';
  attachment_url?: string;
  attachment_name?: string;
  attachment_size?: number;
  proof_reference_id?: string;
  proof_reference_title?: string;
  read_by: string[];
  delivered_to: string[];
  
  // Threading
  reply_to_id?: string;
  reply_to_preview?: string;
  
  // Reactions
  reactions: Record<string, MessageReaction>;
  
  // Pinning
  is_pinned: boolean;
  pinned_at?: string;
  pinned_by?: string;
  
  // Deletion
  is_deleted: boolean;
  deleted_at?: string;
  deleted_by?: string;
  
  // Forwarding
  forwarded_from_job_id?: string;
  forwarded_from_message_id?: string;
  
  // Mentions
  mentions: string[];
  
  // Link Preview
  link_preview?: LinkPreview;
  
  // Voice Message
  voice_duration?: number;
  
  // Editing
  edited_at?: string;
  
  created_at: string;
  updated_at: string;
}

export interface ChatParticipant {
  id: string;
  name: string;
  type: 'contractor' | 'client' | 'team_member';
  avatar?: string;
  online?: boolean;
  last_seen?: string;
}

export interface UnreadMessageCount {
  job_id: string;
  count: number;
}

// Message Draft
export interface MessageDraft {
  id: string;
  job_id: string;
  user_id: string;
  content?: string;
  attachment_url?: string;
  attachment_name?: string;
  reply_to_id?: string;
  updated_at: string;
}

// Chat Notification Preferences
export interface ChatNotificationPreferences {
  id: string;
  user_id: string;
  job_id: string;
  muted: boolean;
  muted_until?: string;
  priority: 'low' | 'normal' | 'high';
  email_notifications: boolean;
  push_notifications: boolean;
  created_at: string;
  updated_at: string;
}

// Message Reaction Record
export interface MessageReactionRecord {
  id: string;
  message_id: string;
  user_id: string;
  user_name: string;
  emoji: string;
  created_at: string;
}



// Material Types
export interface Material {
  id: string;
  name: string;
  brand: string;
  category: MaterialCategory;
  description?: string;
  unit: string;
  unit_price: number;
  currency: string;
  supplier?: string;
  supplier_url?: string;
  sku?: string;
  specifications?: Record<string, string>;
  data_sheet_url?: string;
  image_url?: string;
  is_sustainable?: boolean;
  warranty_info?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export type MaterialCategory = 
  | 'lumber'
  | 'concrete'
  | 'electrical'
  | 'plumbing'
  | 'hvac'
  | 'roofing'
  | 'flooring'
  | 'paint'
  | 'hardware'
  | 'insulation'
  | 'windows_doors'
  | 'fixtures'
  | 'drywall'
  | 'siding'
  | 'landscaping'
  | 'other';

export interface ProjectMaterial {
  id: string;
  job_id: string;
  material_id: string;
  material?: Material;
  quantity: number;
  unit_cost_override?: number;
  total_cost: number;
  status: 'planned' | 'ordered' | 'delivered' | 'installed' | 'returned';
  notes?: string;
  location_in_project?: string;
  installed_date?: string;
  warranty_expires?: string;
  added_by: string;
  created_at: string;
  updated_at: string;
}

export interface MaterialShare {
  id: string;
  material_id: string;
  material?: Material;
  shared_by: string;
  shared_by_name?: string;
  shared_with_email: string;
  shared_with_user_id?: string;
  permissions: 'view' | 'edit' | 'full';
  message?: string;
  accepted: boolean;
  accepted_at?: string;
  created_at: string;
}

export interface MaterialComment {
  id: string;
  material_id: string;
  user_id: string;
  user_name: string;
  content: string;
  rating?: number;
  project_context?: string;
  created_at: string;
}

export const MATERIAL_CATEGORIES: { value: MaterialCategory; label: string; icon: string }[] = [
  { value: 'lumber', label: 'Lumber & Wood', icon: '🪵' },
  { value: 'concrete', label: 'Concrete & Masonry', icon: '🧱' },
  { value: 'electrical', label: 'Electrical', icon: '⚡' },
  { value: 'plumbing', label: 'Plumbing', icon: '🔧' },
  { value: 'hvac', label: 'HVAC', icon: '❄️' },
  { value: 'roofing', label: 'Roofing', icon: '🏠' },
  { value: 'flooring', label: 'Flooring', icon: '🪵' },
  { value: 'paint', label: 'Paint & Finishes', icon: '🎨' },
  { value: 'hardware', label: 'Hardware', icon: '🔩' },
  { value: 'insulation', label: 'Insulation', icon: '🧤' },
  { value: 'windows_doors', label: 'Windows & Doors', icon: '🚪' },
  { value: 'fixtures', label: 'Fixtures', icon: '💡' },
  { value: 'drywall', label: 'Drywall', icon: '📋' },
  { value: 'siding', label: 'Siding', icon: '🏗️' },
  { value: 'landscaping', label: 'Landscaping', icon: '🌳' },
  { value: 'other', label: 'Other', icon: '📦' },
];



// ============================================
// ARCHITECT, DESIGNER & DEVELOPER TYPES
// ============================================

// Design Document Types
export type DocumentType = 
  | 'floor_plan'
  | 'elevation'
  | 'section'
  | 'detail'
  | 'site_plan'
  | 'landscape'
  | 'electrical'
  | 'plumbing'
  | 'hvac'
  | 'structural'
  | 'rendering'
  | 'specification'
  | 'schedule'
  | 'other';

export interface DesignDocument {
  id: string;
  job_id: string;
  user_id: string;
  title: string;
  document_type: DocumentType;
  description?: string;
  file_url: string;
  file_name: string;
  file_size: number;
  file_type: string;
  version: number;
  revision_code?: string;
  scale?: string;
  sheet_number?: string;
  status: 'draft' | 'in_review' | 'approved' | 'superseded' | 'archived';
  approved_by?: string;
  approved_at?: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface DocumentRevision {
  id: string;
  document_id: string;
  version: number;
  revision_code: string;
  file_url: string;
  changes_summary: string;
  revised_by: string;
  revised_by_name?: string;
  created_at: string;
}

// RFI (Request for Information) Types
export type RFIStatus = 'draft' | 'submitted' | 'under_review' | 'answered' | 'closed' | 'void';
export type RFIPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface RFI {
  id: string;
  job_id: string;
  user_id: string;
  rfi_number: string;
  title: string;
  question: string;
  response?: string;
  status: RFIStatus;
  priority: RFIPriority;
  category: string;
  submitted_by: string;
  submitted_by_name?: string;
  assigned_to?: string;
  assigned_to_name?: string;
  due_date?: string;
  responded_at?: string;
  responded_by?: string;
  cost_impact?: number;
  schedule_impact_days?: number;
  related_documents?: string[];
  attachments?: string[];
  created_at: string;
  updated_at: string;
}

export interface RFIComment {
  id: string;
  rfi_id: string;
  user_id: string;
  user_name: string;
  content: string;
  attachments?: string[];
  is_official_response: boolean;
  created_at: string;
}

// Submittal Types
export type SubmittalStatus = 'pending' | 'submitted' | 'under_review' | 'approved' | 'approved_as_noted' | 'revise_resubmit' | 'rejected';

export interface Submittal {
  id: string;
  job_id: string;
  user_id: string;
  submittal_number: string;
  title: string;
  description?: string;
  spec_section?: string;
  category: string;
  status: SubmittalStatus;
  priority: RFIPriority;
  submitted_by: string;
  submitted_by_name?: string;
  reviewer?: string;
  reviewer_name?: string;
  due_date?: string;
  reviewed_at?: string;
  review_comments?: string;
  manufacturer?: string;
  product_name?: string;
  attachments: string[];
  related_materials?: string[];
  created_at: string;
  updated_at: string;
}

// Punch List Types
export type PunchItemStatus = 'open' | 'in_progress' | 'completed' | 'verified' | 'disputed';
export type PunchItemPriority = 'low' | 'medium' | 'high' | 'critical';

export interface PunchList {
  id: string;
  job_id: string;
  user_id: string;
  title: string;
  description?: string;
  area?: string;
  phase?: string;
  status: 'active' | 'completed' | 'archived';
  total_items: number;
  completed_items: number;
  created_at: string;
  updated_at: string;
}

export interface PunchItem {
  id: string;
  punch_list_id: string;
  job_id: string;
  item_number: number;
  title: string;
  description: string;
  location: string;
  room?: string;
  floor?: string;
  category: string;
  status: PunchItemStatus;
  priority: PunchItemPriority;
  assigned_to?: string;
  assigned_to_name?: string;
  due_date?: string;
  completed_at?: string;
  verified_at?: string;
  verified_by?: string;
  photos_before?: string[];
  photos_after?: string[];
  notes?: string;
  cost_to_fix?: number;
  created_at: string;
  updated_at: string;
}

// Consultant Types
export type ConsultantType = 
  | 'structural'
  | 'mep'
  | 'electrical'
  | 'mechanical'
  | 'plumbing'
  | 'civil'
  | 'landscape'
  | 'interior'
  | 'lighting'
  | 'acoustic'
  | 'sustainability'
  | 'code_compliance'
  | 'other';

export interface Consultant {
  id: string;
  user_id: string;
  company_name: string;
  contact_name: string;
  consultant_type: ConsultantType;
  email: string;
  phone?: string;
  address?: string;
  license_number?: string;
  specializations?: string[];
  hourly_rate?: number;
  contract_value?: number;
  status: 'active' | 'inactive' | 'pending';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ConsultantAssignment {
  id: string;
  consultant_id: string;
  job_id: string;
  role: string;
  scope_of_work?: string;
  contract_amount?: number;
  start_date?: string;
  end_date?: string;
  status: 'pending' | 'active' | 'completed' | 'terminated';
  created_at: string;
}

// Permit Types
export type PermitType = 
  | 'building'
  | 'electrical'
  | 'plumbing'
  | 'mechanical'
  | 'demolition'
  | 'grading'
  | 'fire'
  | 'zoning'
  | 'environmental'
  | 'other';

export type PermitStatus = 'not_applied' | 'applied' | 'under_review' | 'approved' | 'denied' | 'expired' | 'closed';

export interface Permit {
  id: string;
  job_id: string;
  user_id: string;
  permit_type: PermitType;
  permit_number?: string;
  title: string;
  description?: string;
  jurisdiction: string;
  status: PermitStatus;
  applied_date?: string;
  approved_date?: string;
  expiration_date?: string;
  fee_amount?: number;
  fee_paid: boolean;
  inspector_name?: string;
  inspector_phone?: string;
  inspection_dates?: string[];
  documents?: string[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface PermitInspection {
  id: string;
  permit_id: string;
  inspection_type: string;
  scheduled_date: string;
  completed_date?: string;
  inspector_name?: string;
  result: 'pending' | 'passed' | 'failed' | 'partial';
  notes?: string;
  corrections_required?: string[];
  created_at: string;
}

// Project Phase Types
export type PhaseStatus = 'not_started' | 'in_progress' | 'completed' | 'on_hold' | 'cancelled';

export interface ProjectPhase {
  id: string;
  job_id: string;
  name: string;
  description?: string;
  phase_number: number;
  status: PhaseStatus;
  start_date?: string;
  end_date?: string;
  actual_start_date?: string;
  actual_end_date?: string;
  budget?: number;
  actual_cost?: number;
  completion_percentage: number;
  dependencies?: string[];
  deliverables?: string[];
  created_at: string;
  updated_at: string;
}

// Budget & Cost Tracking Types
export interface BudgetCategory {
  id: string;
  job_id: string;
  name: string;
  description?: string;
  budgeted_amount: number;
  committed_amount: number;
  spent_amount: number;
  remaining_amount: number;
  parent_category_id?: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CostEntry {
  id: string;
  job_id: string;
  category_id: string;
  description: string;
  vendor?: string;
  amount: number;
  entry_type: 'estimate' | 'committed' | 'actual';
  invoice_number?: string;
  invoice_date?: string;
  paid_date?: string;
  status: 'pending' | 'approved' | 'paid' | 'disputed';
  attachments?: string[];
  notes?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ChangeOrder {
  id: string;
  job_id: string;
  change_order_number: string;
  title: string;
  description: string;
  reason: string;
  requested_by: string;
  requested_by_name?: string;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'void';
  cost_impact: number;
  schedule_impact_days: number;
  approved_by?: string;
  approved_at?: string;
  attachments?: string[];
  created_at: string;
  updated_at: string;
}

// FF&E (Furniture, Fixtures & Equipment) Types - For Designers
export type FFECategory = 
  | 'furniture'
  | 'lighting'
  | 'window_treatments'
  | 'rugs_carpets'
  | 'artwork'
  | 'accessories'
  | 'appliances'
  | 'plumbing_fixtures'
  | 'hardware'
  | 'textiles'
  | 'outdoor'
  | 'other';

export interface FFEItem {
  id: string;
  job_id: string;
  user_id: string;
  name: string;
  category: FFECategory;
  description?: string;
  manufacturer?: string;
  model_number?: string;
  finish?: string;
  dimensions?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  lead_time_weeks?: number;
  vendor?: string;
  vendor_contact?: string;
  room_location?: string;
  status: 'specified' | 'ordered' | 'in_transit' | 'delivered' | 'installed' | 'returned';
  image_url?: string;
  spec_sheet_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Mood Board / Design Presentation Types - For Designers
export interface MoodBoard {
  id: string;
  job_id: string;
  user_id: string;
  title: string;
  description?: string;
  room_type?: string;
  style?: string;
  color_palette?: string[];
  status: 'draft' | 'presented' | 'approved' | 'revised' | 'archived';
  client_feedback?: string;
  presented_at?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface MoodBoardItem {
  id: string;
  mood_board_id: string;
  item_type: 'image' | 'color' | 'material' | 'ffe_item' | 'text' | 'link';
  title?: string;
  description?: string;
  image_url?: string;
  color_hex?: string;
  material_id?: string;
  ffe_item_id?: string;
  link_url?: string;
  position_x: number;
  position_y: number;
  width: number;
  height: number;
  sort_order: number;
  created_at: string;
}

// Client Approval Types
export interface ClientApproval {
  id: string;
  job_id: string;
  user_id: string;
  approval_type: 'design' | 'material' | 'ffe' | 'budget' | 'change_order' | 'phase' | 'final';
  title: string;
  description?: string;
  reference_id?: string;
  reference_type?: string;
  status: 'pending' | 'approved' | 'rejected' | 'revision_requested';
  client_name?: string;
  client_email?: string;
  requested_at: string;
  responded_at?: string;
  client_comments?: string;
  approval_token?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

// Portfolio Types - For Developers
export interface PortfolioProject {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  project_type: string;
  location: string;
  total_units?: number;
  total_sqft?: number;
  total_investment?: number;
  total_revenue?: number;
  roi_percentage?: number;
  status: 'planning' | 'in_development' | 'completed' | 'sold';
  start_date?: string;
  completion_date?: string;
  images?: string[];
  featured_image?: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

// Constants for Architect/Designer/Developer features
export const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: 'floor_plan', label: 'Floor Plan' },
  { value: 'elevation', label: 'Elevation' },
  { value: 'section', label: 'Section' },
  { value: 'detail', label: 'Detail' },
  { value: 'site_plan', label: 'Site Plan' },
  { value: 'landscape', label: 'Landscape' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'structural', label: 'Structural' },
  { value: 'rendering', label: 'Rendering' },
  { value: 'specification', label: 'Specification' },
  { value: 'schedule', label: 'Schedule' },
  { value: 'other', label: 'Other' },
];

export const RFI_CATEGORIES = [
  'Design Clarification',
  'Material Substitution',
  'Code Compliance',
  'Coordination',
  'Field Condition',
  'Owner Request',
  'Contractor Request',
  'Other',
];

export const SUBMITTAL_CATEGORIES = [
  'Shop Drawings',
  'Product Data',
  'Samples',
  'Mock-ups',
  'Certifications',
  'Test Reports',
  'Warranties',
  'O&M Manuals',
  'Other',
];

export const PUNCH_CATEGORIES = [
  'Finish',
  'Paint',
  'Hardware',
  'Electrical',
  'Plumbing',
  'HVAC',
  'Doors & Windows',
  'Flooring',
  'Ceiling',
  'Millwork',
  'Cleanup',
  'Safety',
  'Other',
];

export const FFE_CATEGORIES: { value: FFECategory; label: string }[] = [
  { value: 'furniture', label: 'Furniture' },
  { value: 'lighting', label: 'Lighting' },
  { value: 'window_treatments', label: 'Window Treatments' },
  { value: 'rugs_carpets', label: 'Rugs & Carpets' },
  { value: 'artwork', label: 'Artwork' },
  { value: 'accessories', label: 'Accessories' },
  { value: 'appliances', label: 'Appliances' },
  { value: 'plumbing_fixtures', label: 'Plumbing Fixtures' },
  { value: 'hardware', label: 'Hardware' },
  { value: 'textiles', label: 'Textiles' },
  { value: 'outdoor', label: 'Outdoor' },
  { value: 'other', label: 'Other' },
];

export const CONSULTANT_TYPES: { value: ConsultantType; label: string }[] = [
  { value: 'structural', label: 'Structural Engineer' },
  { value: 'mep', label: 'MEP Engineer' },
  { value: 'electrical', label: 'Electrical Engineer' },
  { value: 'mechanical', label: 'Mechanical Engineer' },
  { value: 'plumbing', label: 'Plumbing Engineer' },
  { value: 'civil', label: 'Civil Engineer' },
  { value: 'landscape', label: 'Landscape Architect' },
  { value: 'interior', label: 'Interior Designer' },
  { value: 'lighting', label: 'Lighting Designer' },
  { value: 'acoustic', label: 'Acoustic Consultant' },
  { value: 'sustainability', label: 'Sustainability Consultant' },
  { value: 'code_compliance', label: 'Code Consultant' },
  { value: 'other', label: 'Other' },
];

export const PERMIT_TYPES: { value: PermitType; label: string }[] = [
  { value: 'building', label: 'Building Permit' },
  { value: 'electrical', label: 'Electrical Permit' },
  { value: 'plumbing', label: 'Plumbing Permit' },
  { value: 'mechanical', label: 'Mechanical Permit' },
  { value: 'demolition', label: 'Demolition Permit' },
  { value: 'grading', label: 'Grading Permit' },
  { value: 'fire', label: 'Fire Permit' },
  { value: 'zoning', label: 'Zoning Approval' },
  { value: 'environmental', label: 'Environmental Permit' },
  { value: 'other', label: 'Other' },
];

// ============================================
// JOB TEMPLATE INDUSTRY CONSTANTS
// ============================================

export const JOB_TEMPLATE_INDUSTRIES: { value: JobTemplateIndustry; label: string; icon: string }[] = [
  { value: 'construction', label: 'Construction', icon: '🏗️' },
  { value: 'cleaning', label: 'Cleaning', icon: '🧹' },
  { value: 'freelance', label: 'Freelance', icon: '💼' },
  { value: 'property_maintenance', label: 'Property Maintenance', icon: '🔧' },
  { value: 'landscaping', label: 'Landscaping', icon: '🌳' },
  { value: 'plumbing', label: 'Plumbing', icon: '🚿' },
  { value: 'electrical', label: 'Electrical', icon: '⚡' },
  { value: 'hvac', label: 'HVAC', icon: '❄️' },
  { value: 'other', label: 'Other', icon: '📦' },
];

export const PROOF_REQUIREMENT_TYPES: { value: ProofRequirementType; label: string; icon: string }[] = [
  { value: 'photo', label: 'Photos', icon: '📷' },
  { value: 'video', label: 'Videos', icon: '🎥' },
  { value: 'document', label: 'Documents', icon: '📄' },
  { value: 'signature', label: 'Signature', icon: '✍️' },
  { value: 'checklist', label: 'Checklist', icon: '✅' },
  { value: 'gps_location', label: 'GPS Location', icon: '📍' },
];

// ============================================
// QUOTE TYPES
// ============================================
// QUOTE TYPES
// ============================================

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';

export interface Quote {
  id: string;
  user_id: string;
  client_id?: string;
  client_name: string;
  client_email?: string;
  client_phone?: string;
  quote_number: string;
  title: string;
  description?: string;
  status: QuoteStatus;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  notes?: string;
  terms?: string;
  valid_until?: string;
  sent_at?: string;
  accepted_at?: string;
  rejected_at?: string;
  converted_to_job_id?: string;
  // Email tracking fields
  access_token?: string;
  email_sent_at?: string;
  email_opened_at?: string;
  email_open_count?: number;
  client_viewed_at?: string;
  client_view_count?: number;
  client_ip_address?: string;
  client_user_agent?: string;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
  items?: QuoteItem[];
}

export interface QuoteItem {
  id: string;
  quote_id: string;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
  line_total: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface QuoteEmailEvent {
  id: string;
  quote_id: string;
  event_type: 'sent' | 'opened' | 'viewed' | 'accepted' | 'rejected' | 'clicked';
  ip_address?: string;
  user_agent?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

// Quote subscription limits
export const QUOTE_LIMITS = {
  free: 0,      // No quotes on free plan
  pro: 10,      // 10 quotes per month
  enterprise: -1, // Unlimited (premium)
};
