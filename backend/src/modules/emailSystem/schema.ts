import { queryPg } from '../../database/client';
import { SEED_TEMPLATES } from './templatesData';

export async function seedEmailTemplates(): Promise<void> {
  try {
    for (const t of SEED_TEMPLATES) {
      await queryPg(
        `INSERT INTO public.portfolio_email_templates (
          template_id, category, name, subject, preview_text,
          html_body, plain_body, variables_schema, trigger_event,
          is_enabled, requires_admin_approval
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        ON CONFLICT (template_id) DO UPDATE SET
          name = EXCLUDED.name,
          category = EXCLUDED.category,
          subject = EXCLUDED.subject,
          preview_text = EXCLUDED.preview_text,
          html_body = EXCLUDED.html_body,
          plain_body = EXCLUDED.plain_body,
          variables_schema = EXCLUDED.variables_schema,
          trigger_event = EXCLUDED.trigger_event`,
        [
          t.templateId,
          t.category,
          t.name,
          t.subject,
          t.previewText || null,
          t.htmlBody,
          t.plainBody,
          JSON.stringify(t.variablesSchema),
          t.triggerEvent,
          t.isEnabled,
          t.requiresAdminApproval,
        ]
      );
    }
    console.log(`[EmailSystem] Successfully verified and seeded ${SEED_TEMPLATES.length} email templates.`);
  } catch (err: any) {
    console.warn('[EmailSystem Warning] Failed seeding email templates:', err?.message);
  }
}
