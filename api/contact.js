// Vercel serverless function: POST /api/contact
// Runs server-side only, so RESEND_API_KEY / CONTACT_TO_EMAIL never reach the
// browser bundle -- only referenced via process.env.
import { validateContact } from '../shared/contactSchema.js';
import { SERVICE_OPTIONS, BUDGET_OPTIONS } from '../shared/services.js';
import { clientIp, isRateLimited } from './_lib/rateLimit.js';
import { sendOwnerMail } from './_lib/mail.js';

// 3MB raw bytes -- kept in sync with the client's own copy in ContactForm.jsx.
// Sized to stay under Vercel's ~4.5MB request-body cap once base64-inflated.
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const ACCEPTED_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/svg+xml',
  'image/webp',
  'image/jpeg',
]);

function attachmentError(attachment) {
  if (attachment == null) return null;
  const { filename, contentType, data } = attachment;
  if (typeof filename !== 'string' || !filename.trim() || filename.length > 150) return 'Invalid attachment name.';
  if (!ACCEPTED_TYPES.has(contentType)) return 'Unsupported attachment type.';
  if (typeof data !== 'string' || !data) return 'Invalid attachment data.';
  // Base64 encodes 3 bytes as 4 chars, so decoded size ≈ length * 3/4.
  if ((data.length * 3) / 4 > MAX_FILE_BYTES) return 'Attachment is too large. Max 3MB.';
  return null;
}

const labelFor = (options, value) => options.find((o) => o.value === value)?.label || '';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  // Honeypot: a real visitor never fills this off-screen field. Respond as if
  // it worked so the bot doesn't learn to try something else.
  if (req.body?.company) return res.status(200).json({ ok: true });

  if (isRateLimited(`contact:${clientIp(req)}`, 5, 10 * 60 * 1000)) {
    return res.status(429).json({ error: 'Too many messages. Please wait a few minutes or email me directly.' });
  }

  const { data, errors } = validateContact(req.body);
  const error = Object.values(errors)[0] || attachmentError(req.body?.attachment);
  if (error) return res.status(400).json({ error });

  const attachment = req.body.attachment || null;
  try {
    await sendOwnerMail({
      subject: `New message from ${data.name}`,
      heading: 'New message from your portfolio',
      rows: [
        ['Name', data.name],
        ['Email', data.email],
        ['Phone', data.phone],
        ['Service', labelFor(SERVICE_OPTIONS, data.service)],
        ['Budget', labelFor(BUDGET_OPTIONS, data.budget)],
        ['Attachment', attachment?.filename || ''],
      ],
      message: data.message,
      replyTo: data.email,
      attachment,
    });
  } catch (err) {
    console.error('Resend error:', err);
    return res.status(502).json({ error: 'Could not send your message right now. Please try again or email directly.' });
  }

  return res.status(200).json({ ok: true });
}
