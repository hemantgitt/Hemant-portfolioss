// Vercel serverless function: POST /api/chat
// Streams a plain-text reply from the Claude API. ANTHROPIC_API_KEY is read
// here only and never reaches the browser.
import Anthropic from '@anthropic-ai/sdk';
import * as z from 'zod/mini';
import { KNOWLEDGE } from '../src/content/chatbot-knowledge.js';
import { EMAIL_RE, PHONE_RE } from '../shared/contactSchema.js';
import { clientIp, isRateLimited } from './_lib/rateLimit.js';
import { sendOwnerMail } from './_lib/mail.js';

export const MAX_USER_CHARS = 500;
const MAX_ASSISTANT_CHARS = 4000;
const MAX_MESSAGES = 16;
const MAX_TURNS = 3; // model calls per request (reply, or lead tool + reply)

const MODEL = process.env.CHATBOT_MODEL || 'claude-haiku-5-5';
// Models that support a server-side fallback when a safety classifier declines.
const HAS_FALLBACK = ['claude-opus-5-5', 'claude-sonnet-5-5'].includes(MODEL);

const SYSTEM = `You are the assistant on Hemant Kumar Jha's portfolio website. Visitors are recruiters and potential freelance clients.

Answer only questions about Hemant: skills, experience, projects, services, availability and how to contact them. Use only the information below. If it does not contain the answer, say you don't know and suggest the contact form. Don't invent prices, dates, availability or promises. For anything unrelated to Hemant, say briefly that you can only help with questions about Hemant and their work.

Reply in the visitor's language, in plain text without markdown, in at most 90 words.

Lead capture: when a visitor shows interest in hiring or working with Hemant, ask for their name and an email address or phone number, and tell them it will be passed to Hemant. Call send_lead only after they have given those details themselves. Never make up contact details. After it succeeds, confirm in one sentence.

<information>
${KNOWLEDGE}
</information>`;

const LEAD_TOOL = {
  name: 'send_lead',
  description: "Email a visitor's contact details to Hemant. Call once, after the visitor has given a name and an email or phone number.",
  strict: true,
  input_schema: {
    type: 'object',
    properties: {
      name: { type: 'string', description: "Visitor's name" },
      email: { type: 'string', description: 'Email address, or an empty string if not given' },
      phone: { type: 'string', description: 'Phone number, or an empty string if not given' },
      summary: { type: 'string', description: 'What they are looking for, in one or two sentences' },
    },
    required: ['name', 'email', 'phone', 'summary'],
    additionalProperties: false,
  },
};

const messagesSchema = z
  .array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string().check(z.trim(), z.minLength(1), z.maxLength(MAX_ASSISTANT_CHARS)),
    })
  )
  .check(z.minLength(1), z.maxLength(MAX_MESSAGES * 2));

/** Returns the trimmed history to send to the model, or null if it is invalid. */
export function parseMessages(input) {
  const result = messagesSchema.safeParse(input);
  if (!result.success) return null;
  if (result.data.some((m) => m.role === 'user' && m.content.length > MAX_USER_CHARS)) return null;
  const recent = result.data.slice(-MAX_MESSAGES);
  while (recent.length && recent[0].role !== 'user') recent.shift();
  return recent.at(-1)?.role === 'user' ? recent : null;
}

/** Runs the send_lead tool. The model's input is untrusted, so check it again. */
async function sendLead(input, ip) {
  const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const name = clean(input?.name, 120);
  const email = clean(input?.email, 200);
  const phone = clean(input?.phone, 20);
  const summary = clean(input?.summary, 1000);
  const validEmail = EMAIL_RE.test(email);
  if (!name || (!validEmail && !PHONE_RE.test(phone))) {
    return { ok: false, text: 'Not sent: a name and a valid email or phone number are required.' };
  }
  if (isRateLimited(`lead:${ip}`, 2, 60 * 60 * 1000)) {
    return { ok: false, text: 'Not sent: too many requests. Ask the visitor to use the contact form.' };
  }
  try {
    await sendOwnerMail({
      subject: `Chatbot lead: ${name}`,
      heading: 'New lead from your website chatbot',
      rows: [['Name', name], ['Email', email], ['Phone', phone]],
      message: summary || 'No details given.',
      replyTo: validEmail ? email : undefined,
    });
    return { ok: true, text: 'Sent to Hemant.' };
  } catch (err) {
    console.error('Lead email failed:', err);
    return { ok: false, text: 'Not sent: the email service failed. Ask the visitor to use the contact form.' };
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: 'Chat is not available right now. Please use the contact form.' });
  }

  const ip = clientIp(req);
  if (isRateLimited(`chat:${ip}`, 10, 60 * 1000) || isRateLimited(`chat-day:${ip}`, 60, 24 * 60 * 60 * 1000)) {
    return res.status(429).json({ error: 'You have sent a lot of messages. Please try again later or use the contact form.' });
  }

  const messages = parseMessages(req.body?.messages);
  if (!messages) return res.status(400).json({ error: `Messages must be 1 to ${MAX_USER_CHARS} characters.` });

  const client = new Anthropic();
  let wrote = false;
  const write = (text) => {
    if (!res.headersSent) res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.write(text);
    wrote = true;
  };
  const abort = new AbortController();
  res.on('close', () => abort.abort());

  try {
    for (let turn = 0; turn < MAX_TURNS; turn++) {
      const stream = client.beta.messages.stream(
        {
          model: MODEL,
          max_tokens: 2000,
          output_config: { effort: 'low' },
          cache_control: { type: 'ephemeral' },
          system: SYSTEM,
          tools: [LEAD_TOOL],
          messages,
          ...(HAS_FALLBACK && { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }),
        },
        { signal: abort.signal }
      );
      let separate = wrote;
      stream.on('text', (delta) => {
        write(separate ? `\n\n${delta}` : delta);
        separate = false;
      });
      const message = await stream.finalMessage();

      if (message.stop_reason !== 'tool_use') break;
      messages.push({ role: 'assistant', content: message.content });
      const results = [];
      for (const block of message.content) {
        if (block.type !== 'tool_use') continue;
        const outcome = block.name === LEAD_TOOL.name ? await sendLead(block.input, ip) : { ok: false, text: 'Unknown tool.' };
        results.push({ type: 'tool_result', tool_use_id: block.id, content: outcome.text, is_error: !outcome.ok });
      }
      messages.push({ role: 'user', content: results });
    }
    if (!wrote) write("Sorry, I can't answer that. Please use the contact form.");
  } catch (err) {
    if (abort.signal.aborted) return undefined;
    console.error('Chat error:', err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
    if (!res.headersSent) return res.status(502).json({ error: 'Chat is not available right now. Please use the contact form.' });
    write('\n\nSorry, something went wrong. Please try again or use the contact form.');
  }
  return res.end();
}
