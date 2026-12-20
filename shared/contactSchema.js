// Contact form validation, run in the browser and again in api/contact.js.
import * as z from 'zod/mini';
import { SERVICE_OPTIONS, BUDGET_OPTIONS } from './services.js';

export const MESSAGE_MAX = 700;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RE = /^[\d\s()+-]{7,20}$/;

const oneOf = (options, message) => z.enum(['', ...options.map((o) => o.value)], message);

export const contactSchema = z.object({
  name: z.string('Name is required.').check(z.trim(), z.minLength(1, 'Name is required.'), z.maxLength(120, 'Name is too long.')),
  email: z.string('Email is required.').check(z.trim(), z.maxLength(200, 'Email is too long.'), z.regex(EMAIL_RE, 'Enter a valid email address.')),
  phone: z._default(
    z.string('Enter a valid phone number.').check(z.trim(), z.refine((v) => v === '' || PHONE_RE.test(v), 'Enter a valid phone number.')),
    ''
  ),
  service: z._default(oneOf(SERVICE_OPTIONS, 'Choose a service from the list.'), ''),
  budget: z._default(oneOf(BUDGET_OPTIONS, 'Choose a budget from the list.'), ''),
  message: z
    .string('Message is required.')
    .check(z.trim(), z.minLength(1, 'Message is required.'), z.maxLength(MESSAGE_MAX, `Keep it under ${MESSAGE_MAX} characters.`)),
});

/** @returns {{ data?: object, errors: Record<string, string> }} */
export function validateContact(input) {
  const result = contactSchema.safeParse(input ?? {});
  if (result.success) return { data: result.data, errors: {} };
  const errors = {};
  for (const issue of result.error.issues) errors[issue.path[0] ?? 'form'] ??= issue.message;
  return { errors };
}
