import { Resend } from 'resend';

const escapeHtml = (str) =>
  String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Sends one notification email to the site owner.
 * @param {{ subject: string, heading: string, rows: [string, string][], message: string, replyTo?: string, attachment?: { filename: string, data: string } | null }} mail
 */
export async function sendOwnerMail({ subject, heading, rows, message, replyTo, attachment }) {
  const to = process.env.CONTACT_TO_EMAIL || process.env.MY_EMAIL;
  if (!process.env.RESEND_API_KEY || !to) throw new Error('RESEND_API_KEY or CONTACT_TO_EMAIL is not set');

  const filled = rows.filter(([, value]) => value);
  const htmlRows = filled
    .map(
      ([label, value]) =>
        `<tr><td style="padding:10px 0;border-top:1px solid #232330;color:#98989f;font-size:13px;width:90px;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:10px 0;border-top:1px solid #232330;color:#f3f3f6;font-size:14px;">${escapeHtml(value)}</td></tr>`
    )
    .join('');

  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: 'Hemant Jha Portfolio <onboarding@resend.dev>',
    to,
    replyTo: replyTo || undefined,
    subject: subject.replace(/[\r\n]+/g, ' '),
    html: `<div style="background:#0a0a0d;padding:32px 16px;font-family:-apple-system,Segoe UI,Roboto,sans-serif;"><div style="max-width:480px;margin:0 auto;background:#131317;border:1px solid #232330;border-radius:14px;overflow:hidden;"><div style="background:#6e5bf0;padding:18px 24px;"><p style="margin:0;color:#fff;font-weight:700;font-size:15px;">${escapeHtml(heading)}</p></div><div style="padding:20px 24px;"><table role="presentation" style="width:100%;border-collapse:collapse;">${htmlRows}</table><p style="margin:18px 0 6px;color:#98989f;font-size:13px;">Message</p><p style="margin:0;color:#f3f3f6;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(message)}</p></div></div></div>`,
    text: `${filled.map(([label, value]) => `${label}: ${value}`).join('\n')}\n\n${message}`,
    attachments: attachment ? [{ filename: attachment.filename, content: attachment.data }] : undefined,
  });
  if (error) throw new Error(error.message || 'Resend failed');
}
