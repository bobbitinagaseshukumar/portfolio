export type EmailCategory =
  | 'visitor_activity'
  | 'contact'
  | 'project_inquiry'
  | 'recruitment'
  | 'collaboration'
  | 'feedback'
  | 'newsletter'
  | 'project_updates'
  | 'documents'
  | 'security'
  | 'admin_alerts'
  | 'automated';

export type EmailDeliveryStatus =
  | 'queued'
  | 'processing'
  | 'sent'
  | 'delivered'
  | 'failed'
  | 'retrying'
  | 'cancelled';

export interface EmailTemplateRecord {
  id: string;
  templateId: string;
  category: EmailCategory;
  name: string;
  subject: string;
  previewText?: string;
  htmlBody: string;
  plainBody: string;
  variablesSchema: {
    key: string;
    description: string;
    required: boolean;
    sampleValue: string;
  }[];
  triggerEvent: string;
  isEnabled: boolean;
  requiresAdminApproval: boolean;
  totalSent: number;
  lastSentAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmailLogRecord {
  id: string;
  templateId?: string;
  recipient: string;
  subject: string;
  status: EmailDeliveryStatus;
  provider: string;
  messageId?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
  retryCount: number;
  sentAt?: string | null;
  createdAt: string;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  fullName?: string;
  status: 'pending' | 'confirmed' | 'unsubscribed' | 'cleaned';
  confirmationToken?: string;
  confirmedAt?: string | null;
  preferences: {
    projects: boolean;
    newsletter: boolean;
    articles: boolean;
  };
  source: string;
  consentTimestamp: string;
  unsubscribeToken: string;
  unsubscribedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InquiryRecord {
  id: string;
  inquiryType: 'contact' | 'project' | 'recruitment' | 'collaboration' | 'feedback';
  name: string;
  email: string;
  subject?: string;
  message: string;
  organization?: string;
  budget?: string;
  timeline?: string;
  rating?: number;
  metadata?: Record<string, any>;
  status: 'new' | 'under_review' | 'in_discussion' | 'accepted' | 'declined' | 'archived';
  followUpScheduledFor?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EmailSettingsRecord {
  id?: string;
  senderName: string;
  senderEmail: string;
  replyTo: string;
  adminNotificationEmail: string;
  dailySummaryEnabled: boolean;
  weeklyReportEnabled: boolean;
  notifyOnContact: boolean;
  notifyOnProjectInquiry: boolean;
  notifyOnRecruitment: boolean;
  notifyOnCollaboration: boolean;
  notifyOnFeedback: boolean;
  notifyOnSubscriber: boolean;
  notifyOnResumeDownload: boolean;
  timezone: string;
  rateLimitPerHour: number;
  updatedAt?: string;
}
