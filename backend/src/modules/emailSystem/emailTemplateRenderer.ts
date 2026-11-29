/**
 * Email Template Renderer:
 * Pure White Design System for Professional Developer Portfolio.
 * Produces rock-solid table-based HTML compatible with Gmail, Outlook, Apple Mail, and mobile.
 */

export interface RenderOptions {
  preheader?: string;
  badge?: string;
  title: string;
  bodyContent: string;
  ctaButton?: {
    label: string;
    url: string;
  };
  detailsTable?: Array<{ label: string; value: string }>;
  showUnsubscribe?: boolean;
  unsubscribeUrl?: string;
  recipientEmail?: string;
}

/**
 * Escapes HTML characters to prevent XSS in email bodies.
 */
export function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Replaces {{placeholder}} tokens with dynamic data safely.
 */
export function interpolateVariables(template: string, data: Record<string, any>): string {
  if (!template) return '';
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
    const val = data[key];
    if (val === undefined || val === null) {
      return '';
    }
    return String(val);
  });
}

/**
 * Wraps content in the master Pure White email shell.
 */
export function wrapInMasterLayout(options: RenderOptions): string {
  const {
    preheader = '',
    badge,
    title,
    bodyContent,
    ctaButton,
    detailsTable,
    showUnsubscribe = false,
    unsubscribeUrl = '#',
    recipientEmail = '',
  } = options;

  const currentYear = new Date().getFullYear();

  let detailsTableHtml = '';
  if (detailsTable && detailsTable.length > 0) {
    const rows = detailsTable
      .map(
        (row) => `
        <tr>
          <td style="padding: 10px 14px; font-size: 13px; font-weight: 600; color: #4B5563; background-color: #F9FAFB; border-bottom: 1px solid #E5E7EB; width: 35%;">${escapeHtml(row.label)}</td>
          <td style="padding: 10px 14px; font-size: 13px; color: #111827; background-color: #FFFFFF; border-bottom: 1px solid #E5E7EB;">${escapeHtml(row.value)}</td>
        </tr>`
      )
      .join('');

    detailsTableHtml = `
      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="margin: 20px 0; border: 1px solid #E5E7EB; border-radius: 8px; border-collapse: separate; border-spacing: 0; overflow: hidden;">
        ${rows}
      </table>
    `;
  }

  let buttonHtml = '';
  if (ctaButton && ctaButton.url && ctaButton.label) {
    buttonHtml = `
      <table cellpadding="0" cellspacing="0" border="0" style="margin: 28px 0 20px 0;">
        <tr>
          <td align="left" style="border-radius: 6px; background-color: #111827;">
            <a href="${escapeHtml(ctaButton.url)}" target="_blank" style="display: inline-block; padding: 13px 26px; font-size: 14px; font-weight: 600; color: #FFFFFF; text-decoration: none; border-radius: 6px; background-color: #111827; letter-spacing: -0.01em;">
              ${escapeHtml(ctaButton.label)} &rarr;
            </a>
          </td>
        </tr>
      </table>
    `;
  }

  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>${escapeHtml(title)}</title>
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
    body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #F9FAFB; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; font-size: inherit !important; font-family: inherit !important; font-weight: inherit !important; line-height: inherit !important; }
    @media only screen and (max-width: 620px) {
      .container-table { width: 100% !important; max-width: 100% !important; border-radius: 0 !important; border-left: none !important; border-right: none !important; }
      .mobile-padding { padding-left: 20px !important; padding-right: 20px !important; }
      .mobile-h1 { font-size: 20px !important; line-height: 28px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F9FAFB; color: #111827;">
  <!-- Preheader text for inbox preview snippet -->
  <div style="display: none; font-size: 1px; color: #F9FAFB; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
    ${escapeHtml(preheader)} &zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;
  </div>

  <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #F9FAFB; padding: 32px 12px;">
    <tr>
      <td align="center">
        <!-- Main Email Container -->
        <table class="container-table" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width: 600px; background-color: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.04); overflow: hidden;">
          <!-- Header Bar -->
          <tr>
            <td style="padding: 28px 36px 20px 36px; border-bottom: 1px solid #F3F4F6;" class="mobile-padding">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="left">
                    <span style="font-size: 15px; font-weight: 700; letter-spacing: -0.02em; color: #111827; text-transform: uppercase;">
                      Naga Seshu Kumar
                    </span>
                    <span style="display: block; font-size: 12px; color: #6B7280; font-weight: 400; margin-top: 2px;">
                      Full-Stack &amp; AI Systems Architect
                    </span>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; padding: 3px 9px; font-size: 11px; font-weight: 600; color: #315EFB; background-color: #EFF6FF; border: 1px solid #DBEAFE; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.05em;">
                      ${badge ? escapeHtml(badge) : 'Portfolio'}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content Body -->
          <tr>
            <td style="padding: 32px 36px 36px 36px;" class="mobile-padding">
              <h1 class="mobile-h1" style="margin: 0 0 16px 0; font-size: 22px; font-weight: 700; color: #111827; line-height: 30px; letter-spacing: -0.02em;">
                ${escapeHtml(title)}
              </h1>

              <div style="font-size: 14px; line-height: 23px; color: #374151; font-weight: 400;">
                ${bodyContent}
              </div>

              ${detailsTableHtml}

              ${buttonHtml}
            </td>
          </tr>

          <!-- Footer Area -->
          <tr>
            <td style="padding: 24px 36px 28px 36px; background-color: #FAFAFA; border-top: 1px solid #E5E7EB;" class="mobile-padding">
              <table cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td style="font-size: 12px; line-height: 18px; color: #6B7280;">
                    <p style="margin: 0 0 8px 0; font-weight: 500; color: #374151;">
                      Naga Seshu Kumar Bobbiti &bull; Personal Developer Portfolio
                    </p>
                    <p style="margin: 0 0 8px 0;">
                      Direct: <a href="mailto:nagaseshukumarbobbiti@gmail.com" style="color: #315EFB; text-decoration: none;">nagaseshukumarbobbiti@gmail.com</a>
                      &bull; <a href="https://portfolio-3v5j.onrender.com" target="_blank" style="color: #315EFB; text-decoration: none;">Visit Website</a>
                    </p>
                    ${
                      showUnsubscribe
                        ? `<p style="margin: 8px 0 0 0; font-size: 11px; color: #9CA3AF;">
                            You received this email because you opted in to updates.
                            <a href="${escapeHtml(unsubscribeUrl)}" style="color: #6B7280; text-decoration: underline;">Unsubscribe</a> or manage preferences.
                          </p>`
                        : `<p style="margin: 8px 0 0 0; font-size: 11px; color: #9CA3AF;">
                            This is an automated operational notification regarding portfolio communication.
                          </p>`
                    }
                    <p style="margin: 8px 0 0 0; font-size: 11px; color: #9CA3AF;">
                      &copy; ${currentYear} Naga Seshu Kumar. All rights reserved.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Converts rich HTML content into clean readable plain text.
 */
export function htmlToPlainText(html: string): string {
  if (!html) return '';
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi, '\n\n$1\n' + '='.repeat(30) + '\n')
    .replace(/<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*[\/]?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '\n  * ')
    .replace(/<\/td>\s*<td[^>]*>/gi, ' | ')
    .replace(/<\/tr>/gi, '\n')
    .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '$2 ($1)')
    .replace(/<[^>]+>/gi, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n\s*\n\s*\n/g, '\n\n')
    .trim();
}
