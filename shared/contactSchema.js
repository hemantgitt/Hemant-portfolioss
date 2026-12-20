// Contact form validation. It runs in the browser only.
import * as z from 'zod/mini';
import { SERVICE_OPTIONS, BUDGET_OPTIONS } from './services.js';

export const NAME_MAX = 60;
export const EMAIL_MAX = 254;
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 700;
// Letters of any script, plus the punctuation found in names.
const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]*$/u;
// No leading, trailing or doubled dots, and a top-level domain of 2+ letters.
const EMAIL_RE = /^[\w%+-]+(\.[\w%+-]+)*@([a-z\d]([a-z\d-]*[a-z\d])?\.)+[a-z]{2,}$/i;
// Indian mobile number: 10 digits starting with 6-9.
const PHONE_RE = /^[6-9]\d{9}$/;

/** Keeps at most 10 digits, dropping a pasted +91 or leading 0. */
export function cleanPhone(value) {
  let digits = value.replace(/\D/g, '');
  if (digits.length >= 12 && digits.startsWith('91')) digits = digits.slice(2);
  return digits.replace(/^0+/, '').slice(0, 10);
}

const oneOf = (options, message) => z.enum(['', ...options.map((o) => o.value)], message);

export const contactSchema = z.object({
  name: z
    .string('Name is required.')
    .check(
      z.trim(),
      z.minLength(1, 'Name is required.'),
      z.minLength(2, 'Name must be at least 2 characters.'),
      z.maxLength(NAME_MAX, 'Name is too long.'),
      z.regex(NAME_RE, 'Use letters only.')
    ),
  email: z
    .string('Email is required.')
    .check(z.trim(), z.minLength(1, 'Email is required.'), z.maxLength(EMAIL_MAX, 'Email is too long.'), z.regex(EMAIL_RE, 'Enter a valid email address.')),
  phone: z._default(
    z.string('Enter a 10-digit mobile number.').check(z.trim(), z.refine((v) => v === '' || PHONE_RE.test(v), 'Enter a 10-digit mobile number.')),
    ''
  ),
  service: z._default(oneOf(SERVICE_OPTIONS, 'Choose a service from the list.'), ''),
  budget: z._default(oneOf(BUDGET_OPTIONS, 'Choose a budget from the list.'), ''),
  message: z
    .string('Message is required.')
    .check(z.trim(), z.minLength(1, 'Message is required.'), z.minLength(MESSAGE_MIN, `Write at least ${MESSAGE_MIN} characters.`), z.maxLength(MESSAGE_MAX, `Keep it under ${MESSAGE_MAX} characters.`)),
});

/** @returns {{ data?: object, errors: Record<string, string> }} */
export function validateContact(input) {
  const result = contactSchema.safeParse(input ?? {});
  if (result.success) return { data: result.data, errors: {} };
  const errors = {};
  for (const issue of result.error.issues) errors[issue.path[0] ?? 'form'] ??= issue.message;
  return { errors };
}
