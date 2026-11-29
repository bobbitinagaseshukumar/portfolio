import { EmailTemplateRecord } from './types';
import { wrapInMasterLayout, htmlToPlainText } from './emailTemplateRenderer';

export const SEED_TEMPLATES: Omit<EmailTemplateRecord, 'id' | 'totalSent' | 'lastSentAt' | 'createdAt' | 'updatedAt'>[] = [
  // ==========================================
  // Category A: Visitor & Website Activity
  // ==========================================
  {
    templateId: 'visitor_activity_alert',
    category: 'visitor_activity',
    name: 'High Visitor Surge Alert',
    subject: 'High Visitor Surge Detected — {{visitor_count}} Active Sessions',
    previewText: 'A high volume of concurrent visitors was detected across your portfolio.',
    triggerEvent: 'analytics.visitor_surge',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'visitor_count', description: 'Number of active visitors', required: true, sampleValue: '48' },
      { key: 'top_page', description: 'Most visited page or section', required: true, sampleValue: 'Projects / AI Architect' },
      { key: 'traffic_source', description: 'Top referring traffic source', required: true, sampleValue: 'LinkedIn / GitHub' },
      { key: 'timestamp', description: 'Detection timestamp', required: true, sampleValue: 'Today at 02:45 PM IST' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Traffic Alert',
      title: 'High Visitor Traffic Detected',
      preheader: 'Active visitor surge alert on your portfolio',
      bodyContent: `
        <p>Your portfolio is currently experiencing a notable spike in visitor activity.</p>
        <p>Multiple sessions are actively exploring your projects, resume, and experience sections. Below are real-time telemetry metrics:</p>
      `,
      detailsTable: [
        { label: 'Active Sessions', value: '{{visitor_count}} concurrent visitors' },
        { label: 'Primary Destination', value: '{{top_page}}' },
        { label: 'Primary Referral Source', value: '{{traffic_source}}' },
        { label: 'Alert Triggered At', value: '{{timestamp}}' },
      ],
      ctaButton: {
        label: 'View Live Analytics Dashboard',
        url: 'https://portfolio-3v5j.onrender.com/admin/analytics',
      },
    }),
    plainBody: htmlToPlainText(`
      High Visitor Traffic Detected.
      Your portfolio is currently experiencing a notable spike in visitor activity:
      - Active Sessions: {{visitor_count}}
      - Primary Destination: {{top_page}}
      - Primary Referral Source: {{traffic_source}}
      - Alert Triggered At: {{timestamp}}
      View live analytics at: https://portfolio-3v5j.onrender.com/admin/analytics
    `),
  },
  {
    templateId: 'daily_visitor_summary',
    category: 'visitor_activity',
    name: 'Daily Portfolio Activity Digest',
    subject: 'Daily Portfolio Activity Summary — {{date}}',
    previewText: 'Your daily portfolio performance, visitor count, and interactions overview.',
    triggerEvent: 'cron.daily_digest',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'date', description: 'Digest date', required: true, sampleValue: 'November 29, 2026' },
      { key: 'total_visitors', description: 'Total unique visitors', required: true, sampleValue: '142' },
      { key: 'page_views', description: 'Total page views', required: true, sampleValue: '418' },
      { key: 'top_project', description: 'Most viewed project', required: true, sampleValue: 'Multi-Agent AI Studio' },
      { key: 'inquiries_received', description: 'Total inquiries submitted', required: true, sampleValue: '4' },
      { key: 'resume_downloads', description: 'Resume downloads', required: true, sampleValue: '7' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Daily Digest',
      title: 'Daily Portfolio Activity Summary',
      preheader: 'Summary of visitors, views, and engagements for {{date}}',
      bodyContent: `
        <p>Good morning Naga Seshu Kumar,</p>
        <p>Here is your daily portfolio executive brief for <strong>{{date}}</strong>. All engagement metrics are aggregated from real visitor telemetry.</p>
      `,
      detailsTable: [
        { label: 'Unique Visitors', value: '{{total_visitors}}' },
        { label: 'Total Page Views', value: '{{page_views}}' },
        { label: 'Top Project Highlight', value: '{{top_project}}' },
        { label: 'New Inquiries', value: '{{inquiries_received}}' },
        { label: 'Resume Downloads', value: '{{resume_downloads}}' },
      ],
      ctaButton: {
        label: 'Open Analytics Center',
        url: 'https://portfolio-3v5j.onrender.com/admin/analytics',
      },
    }),
    plainBody: htmlToPlainText(`
      Daily Portfolio Activity Summary — {{date}}
      - Unique Visitors: {{total_visitors}}
      - Total Page Views: {{page_views}}
      - Top Project: {{top_project}}
      - Inquiries: {{inquiries_received}}
      - Resume Downloads: {{resume_downloads}}
    `),
  },
  {
    templateId: 'weekly_performance_report',
    category: 'visitor_activity',
    name: 'Weekly Performance & Growth Report',
    subject: 'Weekly Portfolio Insights & Growth Report — {{week_range}}',
    previewText: 'Comprehensive 7-day performance metrics, engagement rates, and top inquiries.',
    triggerEvent: 'cron.weekly_report',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'week_range', description: 'Date span for the week', required: true, sampleValue: 'Nov 23 – Nov 29, 2026' },
      { key: 'total_visitors', description: 'Weekly visitors', required: true, sampleValue: '890' },
      { key: 'weekly_views', description: 'Weekly views', required: true, sampleValue: '2,840' },
      { key: 'conversion_rate', description: 'Interaction rate', required: true, sampleValue: '6.4%' },
      { key: 'top_referrers', description: 'Top 3 referral domains', required: true, sampleValue: 'linkedin.com, github.com, google.com' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Weekly Report',
      title: 'Weekly Performance & Visitor Insights',
      preheader: 'Portfolio growth summary for {{week_range}}',
      bodyContent: `
        <p>Here is your high-level executive performance summary for the week of <strong>{{week_range}}</strong>.</p>
        <p>Your portfolio continues to attract attention from tech recruiters, engineering leaders, and potential collaborators.</p>
      `,
      detailsTable: [
        { label: 'Weekly Visitors', value: '{{total_visitors}}' },
        { label: 'Weekly Page Views', value: '{{weekly_views}}' },
        { label: 'Engagement Rate', value: '{{conversion_rate}}' },
        { label: 'Top Traffic Drivers', value: '{{top_referrers}}' },
      ],
      ctaButton: {
        label: 'Review Full Analytics',
        url: 'https://portfolio-3v5j.onrender.com/admin/analytics',
      },
    }),
    plainBody: htmlToPlainText(`
      Weekly Portfolio Insights & Growth Report — {{week_range}}
      - Weekly Visitors: {{total_visitors}}
      - Weekly Page Views: {{weekly_views}}
      - Engagement Rate: {{conversion_rate}}
      - Top Traffic Drivers: {{top_referrers}}
    `),
  },

  // ==========================================
  // Category B: Contact Form
  // ==========================================
  {
    templateId: 'contact_visitor_confirmation',
    category: 'contact',
    name: 'Contact Acknowledgment to Visitor',
    subject: 'Thank You for Reaching Out, {{visitor_name}}',
    previewText: 'I have received your message and will review it promptly.',
    triggerEvent: 'contact.submitted',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'visitor_name', description: 'Name of the sender', required: true, sampleValue: 'Alex Morgan' },
      { key: 'message_excerpt', description: 'Summary snippet of their message', required: true, sampleValue: 'Discussing cloud architecture optimization' },
      { key: 'received_at', description: 'Time received', required: true, sampleValue: 'Nov 29, 2026 8:15 PM' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Message Received',
      title: 'Thank You for Getting in Touch',
      preheader: 'Your message has reached Naga Seshu Kumar',
      bodyContent: `
        <p>Dear {{visitor_name}},</p>
        <p>Thank you for reaching out through my developer portfolio. I have received your message and appreciate your time.</p>
        <p>I personally review every inquiry and typically reply within <strong>24 business hours</strong>.</p>
      `,
      detailsTable: [
        { label: 'Sender', value: '{{visitor_name}}' },
        { label: 'Subject/Excerpt', value: '{{message_excerpt}}' },
        { label: 'Timestamp', value: '{{received_at}}' },
      ],
      ctaButton: {
        label: 'View Portfolio Projects',
        url: 'https://portfolio-3v5j.onrender.com/#projects',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{visitor_name}},
      Thank you for reaching out through my developer portfolio. I have received your message: "{{message_excerpt}}".
      I personally review every inquiry and will respond within 24 business hours.
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'contact_admin_alert',
    category: 'contact',
    name: 'Admin Alert: New Contact Submission',
    subject: 'New Contact Message Received — {{visitor_name}}',
    previewText: 'New contact form submission from {{visitor_name}} ({{visitor_email}}).',
    triggerEvent: 'contact.submitted',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'visitor_name', description: 'Sender full name', required: true, sampleValue: 'Sarah Jenkins' },
      { key: 'visitor_email', description: 'Sender email address', required: true, sampleValue: 'sarah.jenkins@techcorp.com' },
      { key: 'subject', description: 'Message subject line', required: true, sampleValue: 'Consulting Opportunity' },
      { key: 'message', description: 'Full message text', required: true, sampleValue: 'We are looking for a Senior Architect to lead our AI system rollout.' },
      { key: 'submitted_at', description: 'Submission timestamp', required: true, sampleValue: 'Nov 29, 2026, 8:20 PM' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Immediate Alert',
      title: 'New Contact Message Received',
      preheader: 'New message from {{visitor_name}} via portfolio',
      bodyContent: `
        <p>A new message was submitted through your portfolio contact form:</p>
        <div style="background-color: #F9FAFB; border-left: 3px solid #315EFB; padding: 14px 18px; margin: 16px 0; font-style: italic; color: #1F2937;">
          "{{message}}"
        </div>
      `,
      detailsTable: [
        { label: 'Sender Name', value: '{{visitor_name}}' },
        { label: 'Email Address', value: '{{visitor_email}}' },
        { label: 'Subject', value: '{{subject}}' },
        { label: 'Submitted At', value: '{{submitted_at}}' },
      ],
      ctaButton: {
        label: 'Reply Directly via Email',
        url: 'mailto:{{visitor_email}}?subject=Re: {{subject}}',
      },
    }),
    plainBody: htmlToPlainText(`
      New Contact Message Received — {{visitor_name}}
      Email: {{visitor_email}}
      Subject: {{subject}}
      Message: {{message}}
      Submitted: {{submitted_at}}
    `),
  },
  {
    templateId: 'contact_followup_reminder',
    category: 'contact',
    name: 'Admin Reminder: Contact Follow-Up',
    subject: 'Reminder: Follow Up with {{visitor_name}} (Received 48h Ago)',
    previewText: 'Pending response reminder for contact inquiry from {{visitor_name}}.',
    triggerEvent: 'cron.contact_followup',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'visitor_name', description: 'Sender name', required: true, sampleValue: 'David Ross' },
      { key: 'visitor_email', description: 'Sender email', required: true, sampleValue: 'david@enterprise.io' },
      { key: 'inquiry_summary', description: 'Brief excerpt', required: true, sampleValue: 'Request for architectural review' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Action Needed',
      title: 'Contact Follow-Up Reminder',
      preheader: 'Pending response reminder for {{visitor_name}}',
      bodyContent: `
        <p>This is a gentle reminder that an inquiry received from <strong>{{visitor_name}}</strong> has not been marked as resolved or responded to in 48 hours.</p>
        <p>Prompt follow-ups ensure optimal professional impressions with potential clients and recruiters.</p>
      `,
      detailsTable: [
        { label: 'Contact', value: '{{visitor_name}} ({{visitor_email}})' },
        { label: 'Summary', value: '{{inquiry_summary}}' },
      ],
      ctaButton: {
        label: 'Compose Response to {{visitor_name}}',
        url: 'mailto:{{visitor_email}}',
      },
    }),
    plainBody: htmlToPlainText(`
      Reminder: Follow up with {{visitor_name}} ({{visitor_email}}).
      Inquiry: {{inquiry_summary}}
    `),
  },

  // ==========================================
  // Category C: Project Inquiries
  // ==========================================
  {
    templateId: 'project_inquiry_confirmation',
    category: 'project_inquiry',
    name: 'Project Inquiry Client Confirmation',
    subject: 'Thank You for Your Project Inquiry, {{client_name}}',
    previewText: 'I have received your project proposal and will review feasibility and timeline.',
    triggerEvent: 'inquiry.project_submitted',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'client_name', description: 'Client name', required: true, sampleValue: 'Jordan Lee' },
      { key: 'project_name', description: 'Title or concept', required: true, sampleValue: 'Next-Gen Financial Dashboard' },
      { key: 'estimated_timeline', description: 'Proposed timeline', required: true, sampleValue: 'Q1 2027 (8 weeks)' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Project Proposal',
      title: 'Your Project Inquiry Has Been Received',
      preheader: 'Feasibility review started for {{project_name}}',
      bodyContent: `
        <p>Dear {{client_name}},</p>
        <p>Thank you for considering my engineering and architecture services for <strong>{{project_name}}</strong>.</p>
        <p>I am evaluating your project scope, architecture requirements, and timeline constraints. I will follow up shortly with preliminary observations and next steps.</p>
      `,
      detailsTable: [
        { label: 'Project Name', value: '{{project_name}}' },
        { label: 'Estimated Timeline', value: '{{estimated_timeline}}' },
      ],
      ctaButton: {
        label: 'Explore Past Case Studies',
        url: 'https://portfolio-3v5j.onrender.com/#projects',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{client_name}},
      Thank you for your project inquiry regarding {{project_name}}.
      I will review the requirements and reach back with feasibility observations shortly.
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'project_inquiry_admin_alert',
    category: 'project_inquiry',
    name: 'Admin Alert: New Project Opportunity',
    subject: 'New Project Opportunity — {{project_name}} ({{budget_range}})',
    previewText: 'High-value project proposal submitted by {{client_name}}.',
    triggerEvent: 'inquiry.project_submitted',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'client_name', description: 'Client name', required: true, sampleValue: 'Marcus Sterling' },
      { key: 'client_email', description: 'Client email', required: true, sampleValue: 'm.sterling@fintech.co' },
      { key: 'project_name', description: 'Project name', required: true, sampleValue: 'Algorithmic Trading UI' },
      { key: 'budget_range', description: 'Budget tier', required: true, sampleValue: '$5,000 – $10,000' },
      { key: 'project_details', description: 'Scope summary', required: true, sampleValue: 'Requires high-throughput WebSockets and real-time canvas charting.' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'High Priority',
      title: 'New Project Opportunity Submitted',
      preheader: 'New project lead: {{project_name}}',
      bodyContent: `
        <p>A new paid project proposal has been received:</p>
        <div style="background-color: #F9FAFB; border-left: 3px solid #10B981; padding: 14px 18px; margin: 16px 0; color: #1F2937;">
          <strong>Scope:</strong> {{project_details}}
        </div>
      `,
      detailsTable: [
        { label: 'Client', value: '{{client_name}} ({{client_email}})' },
        { label: 'Project', value: '{{project_name}}' },
        { label: 'Budget Tier', value: '{{budget_range}}' },
      ],
      ctaButton: {
        label: 'Open Inquiry Details in Admin',
        url: 'https://portfolio-3v5j.onrender.com/admin/inquiries',
      },
    }),
    plainBody: htmlToPlainText(`
      New Project Opportunity: {{project_name}}
      Client: {{client_name}} ({{client_email}})
      Budget: {{budget_range}}
      Details: {{project_details}}
    `),
  },
  {
    templateId: 'project_inquiry_accepted',
    category: 'project_inquiry',
    name: 'Client Acceptance: Let\'s Discuss Your Project',
    subject: 'Let\'s Discuss Your Project — {{project_name}}',
    previewText: 'I would be delighted to collaborate on your project.',
    triggerEvent: 'inquiry.accepted',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'client_name', description: 'Client name', required: true, sampleValue: 'Evelyn Wright' },
      { key: 'project_name', description: 'Project title', required: true, sampleValue: 'Healthcare Telemetry Platform' },
      { key: 'proposed_time_slots', description: 'Discussion availability', required: true, sampleValue: 'Thursday 10:00 AM or Friday 3:00 PM IST' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Discussion Invited',
      title: 'Excited to Discuss {{project_name}}',
      preheader: 'Project inquiry accepted for discussion',
      bodyContent: `
        <p>Dear {{client_name}},</p>
        <p>Thank you for submitting your project brief for <strong>{{project_name}}</strong>. After reviewing the technical scope, I believe my background in high-performance web systems and full-stack engineering is a strong match for your objectives.</p>
        <p>I would like to invite you to an introductory technical alignment call to discuss architecture, timeline, and deliverables.</p>
      `,
      detailsTable: [
        { label: 'Project', value: '{{project_name}}' },
        { label: 'Proposed Times', value: '{{proposed_time_slots}}' },
      ],
      ctaButton: {
        label: 'Confirm Preferred Time Slot',
        url: 'mailto:nagaseshukumarbobbiti@gmail.com?subject=Call Alignment: {{project_name}}',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{client_name}},
      Thank you for submitting your project brief for {{project_name}}.
      I would like to schedule an introductory alignment call.
      Proposed availability: {{proposed_time_slots}}
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'project_inquiry_declined',
    category: 'project_inquiry',
    name: 'Client Courtesy Notice: Inquiry Declined',
    subject: 'Update Regarding Your Project Inquiry — {{project_name}}',
    previewText: 'A respectful update regarding availability and project fit.',
    triggerEvent: 'inquiry.declined',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'client_name', description: 'Client name', required: true, sampleValue: 'Arthur Pendelton' },
      { key: 'project_name', description: 'Project title', required: true, sampleValue: 'Legacy PHP Migration' },
      { key: 'reason_explanation', description: 'Polite reasoning', required: true, sampleValue: 'Current bandwidth commitments and alignment with current focus areas' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Project Update',
      title: 'Update Regarding Your Project Inquiry',
      preheader: 'Status update on {{project_name}}',
      bodyContent: `
        <p>Dear {{client_name}},</p>
        <p>Thank you very much for considering my services for <strong>{{project_name}}</strong>.</p>
        <p>Due to {{reason_explanation}}, I am unable to take on new projects in this specific domain at this time.</p>
        <p>I truly appreciate your interest and wish you every success in bringing this project to fruition.</p>
      `,
      detailsTable: [
        { label: 'Project', value: '{{project_name}}' },
        { label: 'Status', value: 'Capacity Constrained' },
      ],
      ctaButton: {
        label: 'Stay Connected via LinkedIn',
        url: 'https://linkedin.com/in/seshu-kumar',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{client_name}},
      Thank you for considering my services for {{project_name}}.
      Due to {{reason_explanation}}, I am unable to commit to this engagement at present.
      I wish you the best with your project launch.
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'project_inquiry_followup',
    category: 'project_inquiry',
    name: 'Client Discussion Follow-Up',
    subject: 'Following Up: {{project_name}} Discussion & Next Steps',
    previewText: 'Action items, proposed roadmap, and technical milestones.',
    triggerEvent: 'inquiry.followup',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'client_name', description: 'Client name', required: true, sampleValue: 'Samantha Reed' },
      { key: 'project_name', description: 'Project name', required: true, sampleValue: 'Customer Portal 2.0' },
      { key: 'action_items', description: 'Agreed action items', required: true, sampleValue: 'Technical RFC draft, API specification review' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Discussion Follow-up',
      title: 'Next Steps for {{project_name}}',
      preheader: 'Follow-up regarding our discussion for {{project_name}}',
      bodyContent: `
        <p>Dear {{client_name}},</p>
        <p>Thank you for our productive conversation regarding <strong>{{project_name}}</strong>.</p>
        <p>As discussed, here are the key deliverables and next steps we aligned upon:</p>
        <p><strong>Agreed Action Items:</strong> {{action_items}}</p>
      `,
      ctaButton: {
        label: 'Review Architecture Proposal',
        url: 'https://portfolio-3v5j.onrender.com',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{client_name}},
      Thank you for our discussion regarding {{project_name}}.
      Action Items: {{action_items}}
      Best regards,
      Naga Seshu Kumar
    `),
  },

  // ==========================================
  // Category D: Recruitment
  // ==========================================
  {
    templateId: 'recruitment_confirmation',
    category: 'recruitment',
    name: 'Recruiter Submission Confirmation',
    subject: 'Thank You for Considering Me, {{recruiter_name}} — {{company_name}}',
    previewText: 'Your career opportunity inquiry has been received.',
    triggerEvent: 'inquiry.recruiter_submitted',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'recruiter_name', description: 'Recruiter name', required: true, sampleValue: 'Jessica Taylor' },
      { key: 'company_name', description: 'Hiring company', required: true, sampleValue: 'Stripe' },
      { key: 'role_title', description: 'Target job title', required: true, sampleValue: 'Staff Software Engineer' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Career Inquiry',
      title: 'Thank You for Reaching Out',
      preheader: 'Career inquiry acknowledgment for {{role_title}}',
      bodyContent: `
        <p>Dear {{recruiter_name}},</p>
        <p>Thank you for reaching out regarding the <strong>{{role_title}}</strong> opportunity at <strong>{{company_name}}</strong>.</p>
        <p>I have received your note and job details. I will review the team mission and technical challenges, and will respond promptly with my availability and updated resume.</p>
      `,
      detailsTable: [
        { label: 'Role', value: '{{role_title}}' },
        { label: 'Company', value: '{{company_name}}' },
      ],
      ctaButton: {
        label: 'Download Complete CV / Resume',
        url: 'https://portfolio-3v5j.onrender.com/#resume',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{recruiter_name}},
      Thank you for reaching out regarding the {{role_title}} position at {{company_name}}.
      I will review the details and respond shortly.
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'recruitment_admin_alert',
    category: 'recruitment',
    name: 'Admin Alert: New Recruiter Inquiry',
    subject: 'New Career Opportunity — {{company_name}} ({{role_title}})',
    previewText: 'A recruiter from {{company_name}} reached out with an engineering role.',
    triggerEvent: 'inquiry.recruiter_submitted',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'recruiter_name', description: 'Recruiter name', required: true, sampleValue: 'Michael Chang' },
      { key: 'company_name', description: 'Company', required: true, sampleValue: 'Datadog' },
      { key: 'role_title', description: 'Role', required: true, sampleValue: 'Senior Backend Engineer' },
      { key: 'work_mode', description: 'Remote / Hybrid', required: true, sampleValue: 'Remote (Global)' },
      { key: 'comp_range', description: 'Compensation range', required: true, sampleValue: '$160,000 – $190,000 + Equity' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Hiring Alert',
      title: 'New Recruiter Inquiry Received',
      preheader: 'New job lead from {{company_name}}',
      bodyContent: `
        <p>A recruiter has reached out regarding an engineering role at <strong>{{company_name}}</strong>:</p>
      `,
      detailsTable: [
        { label: 'Recruiter', value: '{{recruiter_name}}' },
        { label: 'Company', value: '{{company_name}}' },
        { label: 'Role', value: '{{role_title}}' },
        { label: 'Location/Mode', value: '{{work_mode}}' },
        { label: 'Compensation', value: '{{comp_range}}' },
      ],
      ctaButton: {
        label: 'Review Recruiter Details in Admin',
        url: 'https://portfolio-3v5j.onrender.com/admin/inquiries',
      },
    }),
    plainBody: htmlToPlainText(`
      New Career Opportunity from {{company_name}}
      Role: {{role_title}}
      Recruiter: {{recruiter_name}}
      Work Mode: {{work_mode}}
      Compensation: {{comp_range}}
    `),
  },
  {
    templateId: 'recruitment_interview_invite',
    category: 'recruitment',
    name: 'Recruiter: Interview Availability & Confirmation',
    subject: 'Interview Availability — Naga Seshu Kumar ({{role_title}})',
    previewText: 'Thank you for the invitation to discuss the role at {{company_name}}.',
    triggerEvent: 'recruitment.interview_invite',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'recruiter_name', description: 'Recruiter name', required: true, sampleValue: 'Rachel Adams' },
      { key: 'company_name', description: 'Company name', required: true, sampleValue: 'GitHub' },
      { key: 'role_title', description: 'Role title', required: true, sampleValue: 'Senior Software Engineer' },
      { key: 'availability_slots', description: 'Calendar slots', required: true, sampleValue: 'Tuesdays & Thursdays, 2:00 PM – 6:00 PM IST' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Interview Response',
      title: 'Interview Availability & Scheduling',
      preheader: 'Scheduling availability for {{company_name}}',
      bodyContent: `
        <p>Dear {{recruiter_name}},</p>
        <p>Thank you for inviting me to speak with the engineering team regarding the <strong>{{role_title}}</strong> opportunity at <strong>{{company_name}}</strong>.</p>
        <p>I would be delighted to connect. Below are my available windows over the coming days:</p>
        <p style="background-color: #F9FAFB; padding: 12px 16px; border: 1px solid #E5E7EB; border-radius: 6px; font-weight: 500;">
          {{availability_slots}}
        </p>
      `,
      ctaButton: {
        label: 'Send Calendar Invite',
        url: 'mailto:nagaseshukumarbobbiti@gmail.com?subject=Interview Invite Confirmation',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{recruiter_name}},
      Thank you for the invitation for {{role_title}} at {{company_name}}.
      My availability is: {{availability_slots}}
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'recruitment_interview_reminder',
    category: 'recruitment',
    name: 'Upcoming Interview Reminder',
    subject: 'Reminder: Interview Scheduled for {{interview_date}} ({{company_name}})',
    previewText: 'Quick reminder for our upcoming technical conversation.',
    triggerEvent: 'recruitment.interview_reminder',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'interviewer_name', description: 'Interviewer name', required: true, sampleValue: 'Alex Chen' },
      { key: 'company_name', description: 'Company name', required: true, sampleValue: 'Vercel' },
      { key: 'interview_date', description: 'Date and time', required: true, sampleValue: 'Tomorrow, Dec 1 at 3:00 PM IST' },
      { key: 'meeting_link', description: 'Video link', required: true, sampleValue: 'https://meet.google.com/abc-defg-hij' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Interview Reminder',
      title: 'Upcoming Technical Discussion',
      preheader: 'Interview reminder for {{interview_date}}',
      bodyContent: `
        <p>Hello {{interviewer_name}},</p>
        <p>I am looking forward to our scheduled interview discussion with the <strong>{{company_name}}</strong> team.</p>
        <p>Please find the meeting details below for quick reference:</p>
      `,
      detailsTable: [
        { label: 'Time', value: '{{interview_date}}' },
        { label: 'Company', value: '{{company_name}}' },
        { label: 'Video Call Link', value: '{{meeting_link}}' },
      ],
      ctaButton: {
        label: 'Open Video Meeting',
        url: '{{meeting_link}}',
      },
    }),
    plainBody: htmlToPlainText(`
      Interview Reminder:
      Company: {{company_name}}
      Time: {{interview_date}}
      Meeting Link: {{meeting_link}}
    `),
  },
  {
    templateId: 'recruitment_interview_followup',
    category: 'recruitment',
    name: 'Post-Interview Thank You & Follow-Up',
    subject: 'Thank You for the Interview Discussion — {{role_title}} ({{company_name}})',
    previewText: 'A sincere thank you for our conversation today.',
    triggerEvent: 'recruitment.interview_followup',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'interviewer_name', description: 'Interviewer name', required: true, sampleValue: 'Liam Cooper' },
      { key: 'company_name', description: 'Company name', required: true, sampleValue: 'Cloudflare' },
      { key: 'role_title', description: 'Target role', required: true, sampleValue: 'Systems Engineer' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Thank You',
      title: 'Thank You for the Discussion',
      preheader: 'Post-interview follow up for {{role_title}}',
      bodyContent: `
        <p>Dear {{interviewer_name}},</p>
        <p>Thank you for taking the time to speak with me today regarding the <strong>{{role_title}}</strong> opportunity at <strong>{{company_name}}</strong>.</p>
        <p>I thoroughly enjoyed learning about the team's challenges around distributed cache coherency and latency optimization. Our conversation further reinforced my enthusiasm for joining the team.</p>
        <p>Please let me know if there are any additional code samples or references I can provide.</p>
      `,
      ctaButton: {
        label: 'Review GitHub Repositories',
        url: 'https://github.com/SeshuKumar2029',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{interviewer_name}},
      Thank you for speaking with me today regarding {{role_title}} at {{company_name}}.
      I enjoyed our discussion and look forward to the next steps.
      Best regards,
      Naga Seshu Kumar
    `),
  },

  // ==========================================
  // Category E: Collaboration
  // ==========================================
  {
    templateId: 'collaboration_confirmation',
    category: 'collaboration',
    name: 'Collaboration Proposal Acknowledgment',
    subject: 'Thank You for Your Collaboration Proposal, {{collaborator_name}}',
    previewText: 'I have received your open-source / research collaboration proposal.',
    triggerEvent: 'inquiry.collaboration_submitted',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'collaborator_name', description: 'Collaborator name', required: true, sampleValue: 'Elena Rostova' },
      { key: 'project_idea', description: 'Concept or repo', required: true, sampleValue: 'Decentralized Vector Indexing' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Collaboration',
      title: 'Collaboration Proposal Received',
      preheader: 'Acknowledgment for {{project_idea}}',
      bodyContent: `
        <p>Dear {{collaborator_name}},</p>
        <p>Thank you for reaching out regarding a potential collaboration on <strong>{{project_idea}}</strong>.</p>
        <p>I am passionate about open-source architecture, cutting-edge AI pipelines, and collaborative software innovation. I will inspect your proposal and reply within a few days.</p>
      `,
      detailsTable: [
        { label: 'Initiative', value: '{{project_idea}}' },
      ],
      ctaButton: {
        label: 'Explore My Open Source Works',
        url: 'https://github.com/SeshuKumar2029',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{collaborator_name}},
      Thank you for your collaboration proposal on {{project_idea}}.
      I will review the details and get back to you shortly.
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'collaboration_admin_alert',
    category: 'collaboration',
    name: 'Admin Alert: New Collaboration Request',
    subject: 'New Collaboration Request — {{collaborator_name}} ({{project_idea}})',
    previewText: 'New open-source or tech partnership inquiry received.',
    triggerEvent: 'inquiry.collaboration_submitted',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'collaborator_name', description: 'Sender name', required: true, sampleValue: 'Kavita Patel' },
      { key: 'collaborator_email', description: 'Sender email', required: true, sampleValue: 'kavita@ai-research.org' },
      { key: 'project_idea', description: 'Idea title', required: true, sampleValue: 'Autonomous Agent Framework' },
      { key: 'proposal_details', description: 'Brief pitch', required: true, sampleValue: 'Joint paper & open source implementation for autonomous code review.' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Collaboration Lead',
      title: 'New Collaboration Proposal',
      preheader: 'Proposal from {{collaborator_name}}',
      bodyContent: `
        <p>A new collaboration inquiry was submitted:</p>
        <div style="background-color: #F9FAFB; padding: 12px 16px; border: 1px solid #E5E7EB; border-radius: 6px; color: #111827;">
          {{proposal_details}}
        </div>
      `,
      detailsTable: [
        { label: 'Collaborator', value: '{{collaborator_name}} ({{collaborator_email}})' },
        { label: 'Initiative', value: '{{project_idea}}' },
      ],
      ctaButton: {
        label: 'View Proposal in Admin Dashboard',
        url: 'https://portfolio-3v5j.onrender.com/admin/inquiries',
      },
    }),
    plainBody: htmlToPlainText(`
      New Collaboration Request from {{collaborator_name}} ({{collaborator_email}})
      Topic: {{project_idea}}
      Details: {{proposal_details}}
    `),
  },
  {
    templateId: 'collaboration_accepted',
    category: 'collaboration',
    name: 'Collaboration Proposal Accepted',
    subject: 'Excited to Collaborate on {{project_idea}}',
    previewText: 'I would love to partner with you on this initiative.',
    triggerEvent: 'collaboration.accepted',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'collaborator_name', description: 'Name', required: true, sampleValue: 'Liam Patel' },
      { key: 'project_idea', description: 'Project title', required: true, sampleValue: 'Fast Inference Engine' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Collaboration Accepted',
      title: 'Let\'s Build Together',
      preheader: 'Acceptance notice for {{project_idea}}',
      bodyContent: `
        <p>Dear {{collaborator_name}},</p>
        <p>I reviewed your proposal for <strong>{{project_idea}}</strong> and would love to collaborate on it!</p>
        <p>Let's set up a GitHub repository and a quick sync to outline the initial architecture and divide milestones.</p>
      `,
      ctaButton: {
        label: 'Connect on GitHub',
        url: 'https://github.com/SeshuKumar2029',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{collaborator_name}},
      I reviewed {{project_idea}} and would love to collaborate.
      Let's coordinate on GitHub and establish our milestones.
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'collaboration_declined',
    category: 'collaboration',
    name: 'Collaboration Proposal Declined',
    subject: 'Update Regarding Your Collaboration Proposal — {{project_idea}}',
    previewText: 'A polite update regarding current bandwidth constraints.',
    triggerEvent: 'collaboration.declined',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'collaborator_name', description: 'Name', required: true, sampleValue: 'Nils Lindqvist' },
      { key: 'project_idea', description: 'Project title', required: true, sampleValue: 'WebAssembly Video Encoder' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Status Update',
      title: 'Update on Your Collaboration Proposal',
      preheader: 'Status update for {{project_idea}}',
      bodyContent: `
        <p>Dear {{collaborator_name}},</p>
        <p>Thank you for considering me as a collaborator on <strong>{{project_idea}}</strong>.</p>
        <p>Due to active project commitments and focus constraints, I am unfortunately unable to join new open-source initiatives at this moment.</p>
        <p>I wish you the greatest success with the project!</p>
      `,
      ctaButton: {
        label: 'Stay Connected',
        url: 'https://portfolio-3v5j.onrender.com',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{collaborator_name}},
      Thank you for considering me for {{project_idea}}.
      Due to bandwidth constraints, I cannot take on new projects at this time.
      Best regards,
      Naga Seshu Kumar
    `),
  },

  // ==========================================
  // Category F: Feedback & Reviews
  // ==========================================
  {
    templateId: 'feedback_confirmation',
    category: 'feedback',
    name: 'Feedback Submission Acknowledgment',
    subject: 'Thank You for Your Feedback, {{reviewer_name}}',
    previewText: 'Your thoughts and suggestions on my portfolio are greatly appreciated.',
    triggerEvent: 'inquiry.feedback_submitted',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'reviewer_name', description: 'Reviewer name', required: true, sampleValue: 'Priya Sharma' },
      { key: 'rating_stars', description: 'Star rating', required: true, sampleValue: '5 / 5 Stars' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Review Received',
      title: 'Thank You for Your Valuable Feedback',
      preheader: 'Feedback received from {{reviewer_name}}',
      bodyContent: `
        <p>Dear {{reviewer_name}},</p>
        <p>Thank you for taking the time to share your feedback on my developer portfolio.</p>
        <p>Constructive reviews help me continually refine my design system, technical documentation, and user experience.</p>
      `,
      detailsTable: [
        { label: 'Rating', value: '{{rating_stars}}' },
      ],
      ctaButton: {
        label: 'Return to Homepage',
        url: 'https://portfolio-3v5j.onrender.com',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{reviewer_name}},
      Thank you for taking the time to share your feedback on my portfolio.
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'feedback_admin_alert',
    category: 'feedback',
    name: 'Admin Alert: New Portfolio Feedback',
    subject: 'New Portfolio Review & Feedback Received ({{rating}}/5)',
    previewText: 'A visitor shared a review of your website UI and content.',
    triggerEvent: 'inquiry.feedback_submitted',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'reviewer_name', description: 'Reviewer', required: true, sampleValue: 'Vikram Joshi' },
      { key: 'rating', description: 'Rating number', required: true, sampleValue: '5' },
      { key: 'comments', description: 'Comments', required: true, sampleValue: 'Ultra clean pure white UI! Loved the architecture diagrams.' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Portfolio Review',
      title: 'New Feedback Received',
      preheader: 'New review: {{rating}}/5 rating',
      bodyContent: `
        <p>A new rating and review was submitted for your portfolio:</p>
        <div style="background-color: #F9FAFB; padding: 14px 18px; border-left: 3px solid #315EFB; color: #111827; margin: 16px 0;">
          "{{comments}}"
        </div>
      `,
      detailsTable: [
        { label: 'Reviewer', value: '{{reviewer_name}}' },
        { label: 'Rating Given', value: '{{rating}} out of 5 stars' },
      ],
      ctaButton: {
        label: 'View All Feedback in Admin',
        url: 'https://portfolio-3v5j.onrender.com/admin/inquiries',
      },
    }),
    plainBody: htmlToPlainText(`
      New Portfolio Feedback Received
      Reviewer: {{reviewer_name}}
      Rating: {{rating}}/5
      Comments: {{comments}}
    `),
  },
  {
    templateId: 'feedback_followup',
    category: 'feedback',
    name: 'Feedback Resolution Follow-Up',
    subject: 'Thank You: Update on Your Portfolio Suggestion',
    previewText: 'We implemented improvements based on your suggestion.',
    triggerEvent: 'feedback.followup',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'reviewer_name', description: 'Reviewer', required: true, sampleValue: 'Deepak Rao' },
      { key: 'update_summary', description: 'What changed', required: true, sampleValue: 'Added responsive mobile tab switches and higher contrast badges.' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Improvement Made',
      title: 'We Acted on Your Feedback!',
      preheader: 'Portfolio improvement update',
      bodyContent: `
        <p>Dear {{reviewer_name}},</p>
        <p>A short while ago you kindly gave me feedback regarding my portfolio.</p>
        <p>I wanted to let you know that I have pushed an update addressing your thoughts:</p>
        <p style="background-color: #F9FAFB; padding: 12px 16px; border: 1px solid #E5E7EB; border-radius: 6px; font-weight: 500;">
          {{update_summary}}
        </p>
      `,
      ctaButton: {
        label: 'View the Live Update',
        url: 'https://portfolio-3v5j.onrender.com',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{reviewer_name}},
      Thank you for your suggestion. We implemented the following update: {{update_summary}}.
      Best regards,
      Naga Seshu Kumar
    `),
  },

  // ==========================================
  // Category G: Newsletter & Subscriptions
  // ==========================================
  {
    templateId: 'newsletter_double_opt_in',
    category: 'newsletter',
    name: 'Double Opt-In Subscription Confirmation',
    subject: 'Please Confirm Your Subscription to Portfolio Updates',
    previewText: 'Click the button below to confirm your subscription.',
    triggerEvent: 'newsletter.opt_in_requested',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'confirmation_url', description: 'Verification link', required: true, sampleValue: 'https://portfolio-3v5j.onrender.com/api/v1/newsletter/confirm?token=xyz123' },
      { key: 'subscriber_email', description: 'Recipient email', required: true, sampleValue: 'user@example.com' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Double Opt-in',
      title: 'Confirm Your Subscription',
      preheader: 'Please confirm your subscription to Naga Seshu Kumar\'s updates',
      bodyContent: `
        <p>Hello,</p>
        <p>Thank you for requesting to receive tech writeups, engineering updates, and new project case studies from my portfolio.</p>
        <p>To ensure this was requested by you and to protect against spam, please confirm your subscription by clicking the secure button below:</p>
      `,
      ctaButton: {
        label: 'Confirm My Subscription',
        url: '{{confirmation_url}}',
      },
    }),
    plainBody: htmlToPlainText(`
      Please confirm your subscription to Naga Seshu Kumar's engineering updates:
      Click here to confirm: {{confirmation_url}}
    `),
  },
  {
    templateId: 'newsletter_welcome',
    category: 'newsletter',
    name: 'Subscription Confirmed Welcome',
    subject: 'Welcome! You Are Now Subscribed to Portfolio Insights',
    previewText: 'Your subscription is active. Here is what to expect.',
    triggerEvent: 'newsletter.confirmed',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'unsubscribe_url', description: 'One-click unsubscribe link', required: true, sampleValue: 'https://portfolio-3v5j.onrender.com/api/v1/newsletter/unsubscribe?token=abc' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Subscribed',
      title: 'Welcome to Engineering Insights',
      preheader: 'Your subscription is now active',
      showUnsubscribe: true,
      unsubscribeUrl: '{{unsubscribe_url}}',
      bodyContent: `
        <p>You are officially subscribed!</p>
        <p>Whenever I publish a significant open-source project, write deep-dive architectural case studies, or release major milestones, you will receive a clean, readable email directly in your inbox.</p>
        <p>No spam, no fluff — only pure engineering lessons, benchmarks, and clean architecture.</p>
      `,
      ctaButton: {
        label: 'Read Latest Case Studies',
        url: 'https://portfolio-3v5j.onrender.com/#projects',
      },
    }),
    plainBody: htmlToPlainText(`
      Welcome to Engineering Insights!
      Your subscription is now active.
      To unsubscribe at any time, visit: {{unsubscribe_url}}
    `),
  },
  {
    templateId: 'newsletter_update',
    category: 'newsletter',
    name: 'Standard Newsletter Edition',
    subject: 'New Portfolio Update & Tech Insights: {{issue_title}}',
    previewText: 'A new article and technical breakdown has been published.',
    triggerEvent: 'newsletter.broadcast',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'issue_title', description: 'Headline', required: true, sampleValue: 'Building Distributed Agent Swarms' },
      { key: 'excerpt', description: 'Brief overview', required: true, sampleValue: 'How we achieved sub-50ms coordination across concurrent LLM workers.' },
      { key: 'article_url', description: 'Link to article', required: true, sampleValue: 'https://portfolio-3v5j.onrender.com/articles/agent-swarms' },
      { key: 'unsubscribe_url', description: 'Unsubscribe link', required: true, sampleValue: 'https://portfolio-3v5j.onrender.com/api/v1/newsletter/unsubscribe?token=xyz' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Tech Dispatch',
      title: '{{issue_title}}',
      preheader: 'New technical article published',
      showUnsubscribe: true,
      unsubscribeUrl: '{{unsubscribe_url}}',
      bodyContent: `
        <p>{{excerpt}}</p>
        <p>In this edition, we dissect real-world production architectures, benchmark latency overheads, and share key takeaways for high-scale applications.</p>
      `,
      ctaButton: {
        label: 'Read Full Technical Breakdown',
        url: '{{article_url}}',
      },
    }),
    plainBody: htmlToPlainText(`
      {{issue_title}}
      {{excerpt}}
      Read full post: {{article_url}}
      Unsubscribe: {{unsubscribe_url}}
    `),
  },
  {
    templateId: 'newsletter_unsubscribed',
    category: 'newsletter',
    name: 'Unsubscription Confirmation',
    subject: 'You Have Been Unsubscribed from Portfolio Updates',
    previewText: 'Your email address has been safely removed from our mailing list.',
    triggerEvent: 'newsletter.unsubscribed',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'resubscribe_url', description: 'Link to re-opt-in', required: true, sampleValue: 'https://portfolio-3v5j.onrender.com/#newsletter' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Unsubscribed',
      title: 'Unsubscription Confirmed',
      preheader: 'You have been removed from the mailing list',
      bodyContent: `
        <p>As requested, your email address has been completely unsubscribed from all portfolio newsletters and updates.</p>
        <p>You will no longer receive broadcast emails from this list.</p>
        <p>If this was done in error, you can easily resubscribe at any time on the portfolio homepage.</p>
      `,
      ctaButton: {
        label: 'Resubscribe If Done in Error',
        url: '{{resubscribe_url}}',
      },
    }),
    plainBody: htmlToPlainText(`
      You have been unsubscribed from portfolio updates.
      If this was in error, resubscribe at: {{resubscribe_url}}
    `),
  },
  {
    templateId: 'newsletter_preferences_updated',
    category: 'newsletter',
    name: 'Newsletter Preferences Updated',
    subject: 'Your Newsletter Preferences Have Been Updated',
    previewText: 'Your notification frequencies and topic preferences are saved.',
    triggerEvent: 'newsletter.preferences_updated',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'summary_of_preferences', description: 'Updated prefs', required: true, sampleValue: 'Case Studies: Enabled, Weekly Digest: Disabled' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Preferences Saved',
      title: 'Preferences Updated Successfully',
      preheader: 'Your communication preferences were saved',
      bodyContent: `
        <p>Your newsletter preferences have been updated according to your selections:</p>
        <p style="background-color: #F9FAFB; padding: 12px 16px; border: 1px solid #E5E7EB; border-radius: 6px;">
          {{summary_of_preferences}}
        </p>
      `,
      ctaButton: {
        label: 'Visit Portfolio',
        url: 'https://portfolio-3v5j.onrender.com',
      },
    }),
    plainBody: htmlToPlainText(`
      Your newsletter preferences have been updated: {{summary_of_preferences}}
    `),
  },

  // ==========================================
  // Category H: Project Showcase & Updates
  // ==========================================
  {
    templateId: 'project_showcase_new',
    category: 'project_updates',
    name: 'New Project Showcase Announcement',
    subject: 'New Case Study Published: {{project_title}}',
    previewText: 'Explore my new full-stack project case study and live demo.',
    triggerEvent: 'project.published',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'project_title', description: 'Project title', required: true, sampleValue: 'Autonomous Cloud Deployer' },
      { key: 'tech_stack', description: 'Tech tags', required: true, sampleValue: 'React, Go, Docker, Kubernetes, Neon' },
      { key: 'project_url', description: 'Demo URL', required: true, sampleValue: 'https://portfolio-3v5j.onrender.com/projects/cloud-deployer' },
      { key: 'summary', description: 'Project overview', required: true, sampleValue: 'Zero-configuration cloud orchestrator with self-healing deployments.' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'New Showcase',
      title: 'Case Study: {{project_title}}',
      preheader: 'New project published: {{project_title}}',
      bodyContent: `
        <p>I am thrilled to announce the completion of a major project showcase: <strong>{{project_title}}</strong>.</p>
        <p>{{summary}}</p>
      `,
      detailsTable: [
        { label: 'Technology Stack', value: '{{tech_stack}}' },
        { label: 'Architecture', value: 'Production Cloud Native' },
      ],
      ctaButton: {
        label: 'Explore Live Demo & Case Study',
        url: '{{project_url}}',
      },
    }),
    plainBody: htmlToPlainText(`
      New Case Study: {{project_title}}
      Tech Stack: {{tech_stack}}
      Summary: {{summary}}
      Explore: {{project_url}}
    `),
  },
  {
    templateId: 'project_showcase_update',
    category: 'project_updates',
    name: 'Major Project Update Release',
    subject: 'Major Update Released: {{project_title}} v{{version}}',
    previewText: 'Key features, performance improvements, and benchmarks.',
    triggerEvent: 'project.updated',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'project_title', description: 'Project title', required: true, sampleValue: 'Neon Analytics Pipeline' },
      { key: 'version', description: 'Version number', required: true, sampleValue: '2.4.0' },
      { key: 'improvements', description: 'Key bullet points', required: true, sampleValue: '3x throughput increase, zero cold-start caching, sub-5ms query times' },
      { key: 'project_url', description: 'URL', required: true, sampleValue: 'https://portfolio-3v5j.onrender.com' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Release v{{version}}',
      title: '{{project_title}} Update',
      preheader: 'Version {{version}} released',
      bodyContent: `
        <p>A major feature and performance release is now live for <strong>{{project_title}}</strong>.</p>
        <p><strong>Key Highlights:</strong> {{improvements}}</p>
      `,
      ctaButton: {
        label: 'Inspect Updated Project',
        url: '{{project_url}}',
      },
    }),
    plainBody: htmlToPlainText(`
      {{project_title}} v{{version}} Released!
      Highlights: {{improvements}}
      URL: {{project_url}}
    `),
  },
  {
    templateId: 'project_showcase_launch',
    category: 'project_updates',
    name: 'Open Source Project Launch',
    subject: 'Introducing {{project_title}} — Now Open Source & Live',
    previewText: 'Full source code, documentation, and live sandbox are available.',
    triggerEvent: 'project.launch',
    isEnabled: true,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'project_title', description: 'Project title', required: true, sampleValue: 'Micro-Kube Sandbox' },
      { key: 'github_url', description: 'GitHub repo', required: true, sampleValue: 'https://github.com/SeshuKumar2029/micro-kube' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Open Source',
      title: 'Introducing {{project_title}}',
      preheader: 'Now open source on GitHub',
      bodyContent: `
        <p>I have open-sourced a major new project: <strong>{{project_title}}</strong>!</p>
        <p>Designed for engineers who demand ultra-lightweight execution with modern developer ergonomics. Star, fork, and test the sandbox today.</p>
      `,
      ctaButton: {
        label: 'View Repository on GitHub',
        url: '{{github_url}}',
      },
    }),
    plainBody: htmlToPlainText(`
      Introducing {{project_title}} — Now Open Source!
      Repository: {{github_url}}
    `),
  },

  // ==========================================
  // Category I: Resume & Documents
  // ==========================================
  {
    templateId: 'document_resume_request_confirmation',
    category: 'documents',
    name: 'Resume Request Confirmation',
    subject: 'Your Resume Request Has Been Received — Naga Seshu Kumar',
    previewText: 'A direct link to download the latest official curriculum vitae.',
    triggerEvent: 'resume.requested',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'visitor_email', description: 'Requester email', required: true, sampleValue: 'recruiter@faang.com' },
      { key: 'resume_download_url', description: 'Secure download link', required: true, sampleValue: 'https://portfolio-3v5j.onrender.com/api/v1/resume/download' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Official CV',
      title: 'Curriculum Vitae Access',
      preheader: 'Your resume download link is ready',
      bodyContent: `
        <p>Hello,</p>
        <p>Thank you for requesting my official curriculum vitae and portfolio documentation.</p>
        <p>You can download the verified, up-to-date PDF version containing full work history, engineering achievements, and technical stack details using the button below:</p>
      `,
      ctaButton: {
        label: 'Download Resume (PDF)',
        url: '{{resume_download_url}}',
      },
    }),
    plainBody: htmlToPlainText(`
      Here is your requested official resume download:
      Link: {{resume_download_url}}
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'document_resume_delivery',
    category: 'documents',
    name: 'Direct Verified Resume Delivery',
    subject: 'Naga Seshu Kumar — Official Resume Download & Links',
    previewText: 'Verified PDF resume, GitHub links, and contact channels.',
    triggerEvent: 'resume.delivery',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'recipient_name', description: 'Name', required: true, sampleValue: 'Hiring Manager' },
      { key: 'resume_download_url', description: 'Download link', required: true, sampleValue: 'https://portfolio-3v5j.onrender.com/resume.pdf' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Official Document',
      title: 'Naga Seshu Kumar &bull; Resume',
      preheader: 'Official developer resume delivery',
      bodyContent: `
        <p>Dear {{recipient_name}},</p>
        <p>Please find attached my official software engineering and system architecture resume.</p>
        <p>Key competencies: Full-Stack React/Node, High-Concurrency Distributed Systems, PostgreSQL/Neon, AI Orchestration, and Cloud Native Infrastructure.</p>
      `,
      ctaButton: {
        label: 'Open Resume PDF',
        url: '{{resume_download_url}}',
      },
    }),
    plainBody: htmlToPlainText(`
      Dear {{recipient_name}},
      Please find the link to download my official resume:
      {{resume_download_url}}
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'document_download_admin_alert',
    category: 'documents',
    name: 'Admin Alert: Resume Downloaded',
    subject: 'Resume Downloaded by {{visitor_identifier}}',
    previewText: 'A portfolio visitor downloaded your resume PDF.',
    triggerEvent: 'resume.downloaded',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'visitor_identifier', description: 'Location or email', required: true, sampleValue: 'Visitor from Bengaluru, India' },
      { key: 'device_info', description: 'Device/browser', required: true, sampleValue: 'Chrome on macOS' },
      { key: 'timestamp', description: 'Time downloaded', required: true, sampleValue: 'Today at 08:32 PM' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Document Alert',
      title: 'Resume Download Event',
      preheader: 'Resume downloaded by {{visitor_identifier}}',
      bodyContent: `
        <p>A visitor has downloaded your official resume PDF:</p>
      `,
      detailsTable: [
        { label: 'Visitor Details', value: '{{visitor_identifier}}' },
        { label: 'Client Device', value: '{{device_info}}' },
        { label: 'Downloaded At', value: '{{timestamp}}' },
      ],
      ctaButton: {
        label: 'Inspect Visitor Session in Analytics',
        url: 'https://portfolio-3v5j.onrender.com/admin/analytics',
      },
    }),
    plainBody: htmlToPlainText(`
      Resume Downloaded
      Visitor: {{visitor_identifier}}
      Device: {{device_info}}
      Time: {{timestamp}}
    `),
  },
  {
    templateId: 'document_request_received',
    category: 'documents',
    name: 'Document Request Received',
    subject: 'Your Document Request Has Been Received',
    previewText: 'We are processing your request for portfolio verification documents.',
    triggerEvent: 'document.requested',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'document_name', description: 'Requested document', required: true, sampleValue: 'Degree Transcript & Certificates' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Document Processing',
      title: 'Document Request Received',
      preheader: 'Processing request for {{document_name}}',
      bodyContent: `
        <p>Your request for <strong>{{document_name}}</strong> has been received and logged in our system.</p>
        <p>If authorized, an encrypted direct download link will be dispatched to your email address shortly.</p>
      `,
      ctaButton: {
        label: 'Return to Portfolio',
        url: 'https://portfolio-3v5j.onrender.com',
      },
    }),
    plainBody: htmlToPlainText(`
      Your request for {{document_name}} has been received.
      Best regards,
      Naga Seshu Kumar
    `),
  },

  // ==========================================
  // Category J: Security & System
  // ==========================================
  {
    templateId: 'security_suspicious_activity',
    category: 'security',
    name: 'Security Alert: Suspicious Activity',
    subject: 'Security Alert: Suspicious Form Activity Detected',
    previewText: 'Potential automated bot or malicious submission blocked.',
    triggerEvent: 'security.suspicious_activity',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'attack_type', description: 'Attack signature', required: true, sampleValue: 'Automated Honeypot Trigger / Script Injection' },
      { key: 'ip_address', description: 'Client IP', required: true, sampleValue: '198.51.100.42' },
      { key: 'user_agent', description: 'User Agent', required: true, sampleValue: 'curl/7.88.1' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Security Warning',
      title: 'Suspicious Activity Intercepted',
      preheader: 'Automated threat intercepted by portfolio firewall',
      bodyContent: `
        <p>The security shield has flagged and neutralized a suspicious request:</p>
      `,
      detailsTable: [
        { label: 'Threat Signature', value: '{{attack_type}}' },
        { label: 'Origin IP', value: '{{ip_address}}' },
        { label: 'Client User-Agent', value: '{{user_agent}}' },
      ],
      ctaButton: {
        label: 'Open Security Audit Logs',
        url: 'https://portfolio-3v5j.onrender.com/admin/security',
      },
    }),
    plainBody: htmlToPlainText(`
      Security Alert: Suspicious Activity
      Type: {{attack_type}}
      IP: {{ip_address}}
      Agent: {{user_agent}}
    `),
  },
  {
    templateId: 'security_rate_limit_alert',
    category: 'security',
    name: 'Security Alert: Rate-Limit Abuse',
    subject: 'Security Alert: Rate-Limit Threshold Exceeded',
    previewText: 'High frequency submission limit triggered by IP {{ip_address}}.',
    triggerEvent: 'security.rate_limit_exceeded',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'ip_address', description: 'Violating IP', required: true, sampleValue: '203.0.113.19' },
      { key: 'endpoint', description: 'Target endpoint', required: true, sampleValue: '/api/v1/inquiries' },
      { key: 'request_count', description: 'Requests made', required: true, sampleValue: '45 requests in 60s' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Rate Limit',
      title: 'Rate-Limit Shield Triggered',
      preheader: 'Rate limit tripped on {{endpoint}}',
      bodyContent: `
        <p>A client has exceeded the allowable request threshold and was temporarily blacklisted:</p>
      `,
      detailsTable: [
        { label: 'Offending IP', value: '{{ip_address}}' },
        { label: 'Target Route', value: '{{endpoint}}' },
        { label: 'Velocity', value: '{{request_count}}' },
      ],
      ctaButton: {
        label: 'Review Firewall Rules',
        url: 'https://portfolio-3v5j.onrender.com/admin/security',
      },
    }),
    plainBody: htmlToPlainText(`
      Rate Limit Tripped:
      IP: {{ip_address}}
      Endpoint: {{endpoint}}
      Velocity: {{request_count}}
    `),
  },
  {
    templateId: 'security_delivery_failure',
    category: 'security',
    name: 'Email Delivery Failure Notification',
    subject: 'Notification: Email Delivery Failure Detected ({{recipient}})',
    previewText: 'An outbound email failed to deliver via provider.',
    triggerEvent: 'email.delivery_failed',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'recipient', description: 'Failed email', required: true, sampleValue: 'bounced@invalid-domain.xyz' },
      { key: 'error_details', description: 'Provider error', required: true, sampleValue: '550 5.1.1 User unknown / DNS MX lookup failure' },
      { key: 'template_id', description: 'Template ID', required: true, sampleValue: 'contact_visitor_confirmation' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Delivery Error',
      title: 'Outbound Delivery Failed',
      preheader: 'Email bounce detected for {{recipient}}',
      bodyContent: `
        <p>An outbound transactional email could not be delivered to the specified recipient:</p>
      `,
      detailsTable: [
        { label: 'Recipient', value: '{{recipient}}' },
        { label: 'Template', value: '{{template_id}}' },
        { label: 'Provider Error', value: '{{error_details}}' },
      ],
      ctaButton: {
        label: 'Check Email Dispatch Logs',
        url: 'https://portfolio-3v5j.onrender.com/admin/emails',
      },
    }),
    plainBody: htmlToPlainText(`
      Email Delivery Failed:
      Recipient: {{recipient}}
      Template: {{template_id}}
      Error: {{error_details}}
    `),
  },
  {
    templateId: 'security_health_alert',
    category: 'security',
    name: 'Service Health Warning',
    subject: 'Alert: Portfolio Service Degraded or Recovered — {{service_status}}',
    previewText: 'Health check probe detected a service state change.',
    triggerEvent: 'system.health_change',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'service_status', description: 'Status text', required: true, sampleValue: 'PostgreSQL Database Reconnected' },
      { key: 'latency_ms', description: 'Response latency', required: true, sampleValue: '42ms' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'System Health',
      title: 'Service Health Status Update',
      preheader: 'System state: {{service_status}}',
      bodyContent: `
        <p>The automated health check monitoring system has recorded a status update:</p>
      `,
      detailsTable: [
        { label: 'System State', value: '{{service_status}}' },
        { label: 'Latency', value: '{{latency_ms}}' },
      ],
      ctaButton: {
        label: 'Inspect Server Health',
        url: 'https://portfolio-3v5j.onrender.com/api/v1/health',
      },
    }),
    plainBody: htmlToPlainText(`
      Service Health Status: {{service_status}} ({{latency_ms}})
    `),
  },

  // ==========================================
  // Category K: Admin Alerts & Reminders
  // ==========================================
  {
    templateId: 'admin_alert_contact',
    category: 'admin_alerts',
    name: 'Direct Admin Contact Alert',
    subject: 'Immediate Alert: New Contact Form Submission',
    previewText: 'You received a new message from {{sender_name}}.',
    triggerEvent: 'admin.alert_contact',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'sender_name', description: 'Name', required: true, sampleValue: 'Siddharth V' },
      { key: 'sender_email', description: 'Email', required: true, sampleValue: 'sid@startup.io' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Direct Message',
      title: 'New Contact Submission',
      preheader: 'Message received from {{sender_name}}',
      bodyContent: `
        <p><strong>{{sender_name}}</strong> has submitted a message via your portfolio contact form.</p>
      `,
      ctaButton: {
        label: 'Open Admin Communications Center',
        url: 'https://portfolio-3v5j.onrender.com/admin/inquiries',
      },
    }),
    plainBody: htmlToPlainText(`
      New Contact Submission from {{sender_name}} ({{sender_email}}).
    `),
  },
  {
    templateId: 'admin_alert_project',
    category: 'admin_alerts',
    name: 'Direct Admin Project Inquiry Alert',
    subject: 'Immediate Alert: New High-Priority Project Inquiry',
    previewText: 'New project consultation request received.',
    triggerEvent: 'admin.alert_project',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'project_title', description: 'Title', required: true, sampleValue: 'Healthcare AI SaaS' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'High Value',
      title: 'New Project Proposal',
      preheader: 'Project inquiry: {{project_title}}',
      bodyContent: `
        <p>A new potential client submitted an inquiry for <strong>{{project_title}}</strong>.</p>
      `,
      ctaButton: {
        label: 'Review Project Inquiry',
        url: 'https://portfolio-3v5j.onrender.com/admin/inquiries',
      },
    }),
    plainBody: htmlToPlainText(`
      New High-Priority Project Inquiry: {{project_title}}
    `),
  },
  {
    templateId: 'admin_alert_recruiter',
    category: 'admin_alerts',
    name: 'Direct Admin Recruiter Alert',
    subject: 'Immediate Alert: Recruiter Inquiry from {{company_name}}',
    previewText: 'A technical recruiter reached out regarding an engineering position.',
    triggerEvent: 'admin.alert_recruiter',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'company_name', description: 'Company', required: true, sampleValue: 'Google Cloud' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Recruiter Lead',
      title: 'Recruiter Outreach Received',
      preheader: 'Inquiry from {{company_name}}',
      bodyContent: `
        <p>A technical recruiter from <strong>{{company_name}}</strong> has submitted a career inquiry.</p>
      `,
      ctaButton: {
        label: 'View Recruiter Message',
        url: 'https://portfolio-3v5j.onrender.com/admin/inquiries',
      },
    }),
    plainBody: htmlToPlainText(`
      Recruiter outreach from {{company_name}}.
    `),
  },
  {
    templateId: 'admin_alert_collaboration',
    category: 'admin_alerts',
    name: 'Direct Admin Collaboration Alert',
    subject: 'Immediate Alert: Collaboration Proposal Received',
    previewText: 'New collaboration proposal awaiting your review.',
    triggerEvent: 'admin.alert_collaboration',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'collaborator_name', description: 'Name', required: true, sampleValue: 'Ananya Sen' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Open Source',
      title: 'Collaboration Proposal',
      preheader: 'Proposal from {{collaborator_name}}',
      bodyContent: `
        <p><strong>{{collaborator_name}}</strong> wants to collaborate on an open-source initiative with you.</p>
      `,
      ctaButton: {
        label: 'Review Proposal in Admin',
        url: 'https://portfolio-3v5j.onrender.com/admin/inquiries',
      },
    }),
    plainBody: htmlToPlainText(`
      Collaboration Proposal from {{collaborator_name}}.
    `),
  },
  {
    templateId: 'admin_alert_feedback',
    category: 'admin_alerts',
    name: 'Direct Admin Feedback Alert',
    subject: 'Immediate Alert: Feedback Received with Rating {{rating}}/5',
    previewText: 'A portfolio visitor submitted review feedback.',
    triggerEvent: 'admin.alert_feedback',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'rating', description: 'Score', required: true, sampleValue: '5' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Feedback Score',
      title: 'New Feedback Submitted',
      preheader: 'Portfolio review: {{rating}}/5 rating',
      bodyContent: `
        <p>A portfolio visitor submitted review feedback with a rating of <strong>{{rating}} out of 5 stars</strong>.</p>
      `,
      ctaButton: {
        label: 'Open Feedback List',
        url: 'https://portfolio-3v5j.onrender.com/admin/inquiries',
      },
    }),
    plainBody: htmlToPlainText(`
      Feedback received with rating: {{rating}}/5.
    `),
  },
  {
    templateId: 'admin_alert_subscriber',
    category: 'admin_alerts',
    name: 'Direct Admin New Subscriber Alert',
    subject: 'New Subscriber Confirmed: {{subscriber_email}}',
    previewText: 'A new user verified their subscription to your updates.',
    triggerEvent: 'admin.alert_subscriber',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'subscriber_email', description: 'Email', required: true, sampleValue: 'dev@company.com' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Audience Growth',
      title: 'New Subscriber Confirmed',
      preheader: 'New subscriber: {{subscriber_email}}',
      bodyContent: `
        <p><strong>{{subscriber_email}}</strong> has completed double opt-in confirmation and is now subscribed to your newsletter updates.</p>
      `,
      ctaButton: {
        label: 'Manage Subscribers',
        url: 'https://portfolio-3v5j.onrender.com/admin/emails',
      },
    }),
    plainBody: htmlToPlainText(`
      New confirmed subscriber: {{subscriber_email}}.
    `),
  },
  {
    templateId: 'admin_reminder_scheduled',
    category: 'admin_alerts',
    name: 'Scheduled Action Item Reminder',
    subject: 'Reminder: Action Required for {{action_item}}',
    previewText: 'A scheduled task or client reminder has triggered.',
    triggerEvent: 'admin.scheduled_reminder',
    isEnabled: true,
    requiresAdminApproval: false,
    variablesSchema: [
      { key: 'action_item', description: 'Item name', required: true, sampleValue: 'Publish Monthly AI System Architecture Post' },
      { key: 'deadline', description: 'Deadline', required: true, sampleValue: 'Today by 6:00 PM' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Task Reminder',
      title: 'Scheduled Action Reminder',
      preheader: 'Action required: {{action_item}}',
      bodyContent: `
        <p>This is your automated reminder for scheduled task:</p>
        <p style="font-weight: 600; font-size: 16px; color: #111827; background-color: #F9FAFB; padding: 12px 16px; border: 1px solid #E5E7EB; border-radius: 6px;">
          {{action_item}}
        </p>
      `,
      detailsTable: [
        { label: 'Target Deadline', value: '{{deadline}}' },
      ],
      ctaButton: {
        label: 'Open Admin Task Manager',
        url: 'https://portfolio-3v5j.onrender.com/admin/dashboard',
      },
    }),
    plainBody: htmlToPlainText(`
      Scheduled Reminder: {{action_item}} (Due: {{deadline}}).
    `),
  },

  // ==========================================
  // Category L: Optional Automated
  // ==========================================
  {
    templateId: 'automated_thank_you',
    category: 'automated',
    name: 'Automated Thank You for Visiting',
    subject: 'Thank You for Visiting My Portfolio Website',
    previewText: 'Thank you for exploring my engineering journey and case studies.',
    triggerEvent: 'automated.thank_you',
    isEnabled: false,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'visitor_name', description: 'Name', required: true, sampleValue: 'Friend' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Appreciation',
      title: 'Thank You for Visiting',
      preheader: 'A note of appreciation from Naga Seshu Kumar',
      bodyContent: `
        <p>Hello {{visitor_name}},</p>
        <p>Thank you for stopping by my portfolio website. I hope you found the case studies, architectural breakdown, and project showcases insightful.</p>
        <p>Feel free to connect on GitHub or LinkedIn if you ever want to discuss high-performance engineering or AI architectures.</p>
      `,
      ctaButton: {
        label: 'Connect on LinkedIn',
        url: 'https://linkedin.com/in/seshu-kumar',
      },
    }),
    plainBody: htmlToPlainText(`
      Hello {{visitor_name}},
      Thank you for visiting my portfolio website!
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'automated_project_interest',
    category: 'automated',
    name: 'Automated Project Interest Follow-Up',
    subject: 'Following Up on Your Interest in {{project_name}}',
    previewText: 'Would you like to discuss the architecture or implementation details?',
    triggerEvent: 'automated.project_interest',
    isEnabled: false,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'project_name', description: 'Project name', required: true, sampleValue: 'Multi-Agent LLM Orchestrator' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Project Inquiry',
      title: 'Interested in {{project_name}}?',
      preheader: 'Follow-up regarding {{project_name}}',
      bodyContent: `
        <p>Hello,</p>
        <p>I noticed your interest in <strong>{{project_name}}</strong>. If you are exploring implementing a similar architecture or need guidance on production deployment, I would be happy to share notes.</p>
      `,
      ctaButton: {
        label: 'Schedule a Consultation',
        url: 'https://portfolio-3v5j.onrender.com/#contact',
      },
    }),
    plainBody: htmlToPlainText(`
      Following up on your interest in {{project_name}}.
      Best regards,
      Naga Seshu Kumar
    `),
  },
  {
    templateId: 'automated_special_announcement',
    category: 'automated',
    name: 'Special Portfolio Announcement',
    subject: 'Special Announcement from Naga Seshu Kumar',
    previewText: 'A key career milestone and technical announcement.',
    triggerEvent: 'automated.special_announcement',
    isEnabled: false,
    requiresAdminApproval: true,
    variablesSchema: [
      { key: 'announcement_title', description: 'Title', required: true, sampleValue: 'New Open Source Release' },
      { key: 'announcement_body', description: 'Body text', required: true, sampleValue: 'I am excited to share a major milestone in my engineering journey...' },
    ],
    htmlBody: wrapInMasterLayout({
      badge: 'Announcement',
      title: '{{announcement_title}}',
      preheader: 'Special announcement from Naga Seshu Kumar',
      bodyContent: `
        <p>{{announcement_body}}</p>
      `,
      ctaButton: {
        label: 'Read Full Announcement',
        url: 'https://portfolio-3v5j.onrender.com',
      },
    }),
    plainBody: htmlToPlainText(`
      {{announcement_title}}
      {{announcement_body}}
      Best regards,
      Naga Seshu Kumar
    `),
  },
];
