import { useEffect, useRef, useState } from 'react';
import { validateContact, cleanPhone, NAME_MAX, EMAIL_MAX, MESSAGE_MAX } from '../../shared/contactSchema.js';
import { SERVICE_OPTIONS, BUDGET_OPTIONS } from '../../shared/services.js';
import { SELECT_SERVICE_EVENT } from '../utils/selectService.js';
import { mailtoHref } from '../utils/mailto.js';
import site from '../data/site.json';
import { Toast } from './Toast.jsx';
import { Icon } from './Icon.jsx';

// Underline style: no box, just a bottom rule -- reads lighter than a boxed
// input and lets the field sit directly on the panel's own background
// (this form is always rendered inside ContactSection's own card panel,
// never bare on the page background).
const FIELD_STYLE = {
  width: '100%', padding: '8px 2px 10px', borderRadius: 0,
  border: 'none', borderBottom: '1.5px solid var(--border-strong)', background: 'transparent', color: 'var(--text)',
  fontFamily: 'var(--font-b)', fontSize: '0.95rem', transition: 'border-color 0.15s ease',
};
const FIELD_CLASS = 'contact-form-field';

/** @param {{ id: string, label: string, error?: string, hint?: string, children: (props: object) => React.ReactNode }} props */
function Field({ id, label, error, hint, required, children }) {
  return (
    <div style={{ display: 'grid', gap: 7 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <label htmlFor={id} style={{ fontFamily: 'var(--font-h)', fontWeight: 600, fontSize: '0.78rem', letterSpacing: '0.01em', color: 'var(--muted)' }}>
          {label}
          {required && (
            <span aria-hidden="true" style={{ color: 'var(--danger)' }}>
              {' '}
              *
            </span>
          )}
        </label>
        {hint && <span style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>{hint}</span>}
      </div>
      {children({
        id,
        className: FIELD_CLASS,
        style: FIELD_STYLE,
        'aria-required': required || undefined,
        'aria-invalid': error ? 'true' : undefined,
        'aria-describedby': error ? `${id}-error` : undefined,
      })}
      {error && (
        <p id={`${id}-error`} role="alert" style={{ margin: 0, fontSize: '0.8rem', color: 'var(--danger)' }}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Contact form without its own server: Web3Forms (web3forms.com) emails the
 * message to the address its access key was created with. The key is meant to be
 * public. Until `web3formsKey` is set in site.json, submitting opens the
 * visitor's email app instead. */
// One message per 30 seconds from this browser. A courtesy limit, not protection:
// anyone can post to Web3Forms without this page.
const SEND_GAP_MS = 30_000;
const SENT_KEY = 'contact-last-send';
const msSinceSend = () => {
  try {
    return Date.now() - Number(localStorage.getItem(SENT_KEY) || 0);
  } catch {
    return Infinity;
  }
};
const markSent = () => {
  try {
    localStorage.setItem(SENT_KEY, String(Date.now()));
  } catch {
    /* storage blocked: no limit */
  }
};

const EMPTY = { name: '', email: '', phone: '', service: '', budget: '', message: '', botcheck: '' };

function serviceFromUrl() {
  const id = new URLSearchParams(window.location.search).get('service');
  return SERVICE_OPTIONS.some((o) => o.value === id) ? id : '';
}

export function ContactForm() {
  const [values, setValues] = useState(() => ({ ...EMPTY, service: serviceFromUrl() }));
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false); // blocks a second submit before the button is disabled
  const [toast, setToast] = useState({ type: 'success', message: '' });

  useEffect(() => {
    const onSelect = (e) => setValues((v) => ({ ...v, service: e.detail }));
    window.addEventListener(SELECT_SERVICE_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_SERVICE_EVENT, onSelect);
  }, []);

  const setField = (field) => (e) => {
    const value = field === 'phone' ? cleanPhone(e.target.value) : e.target.value;
    const next = { ...values, [field]: value };
    setValues(next);
    // An error already on screen updates as the visitor types.
    if (errors[field]) setErrors((errs) => ({ ...errs, [field]: validateContact(next).errors[field] }));
  };

  // Check a filled field when the visitor leaves it.
  const checkField = (field) => () => {
    if (values[field]) setErrors((errs) => ({ ...errs, [field]: validateContact(values).errors[field] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sendingRef.current) return;
    const { data, errors: fieldErrors } = validateContact(values);
    setErrors(fieldErrors);
    if (!data) {
      const first = ['name', 'email', 'phone', 'service', 'budget', 'message'].find((field) => fieldErrors[field]);
      document.getElementById(`contact-${first}`)?.focus();
      return;
    }

    const labelFor = (options, value) => options.find((o) => o.value === value)?.label;
    const details = [
      ['Name', data.name],
      ['Email', data.email],
      ['Phone', data.phone],
      ['Service', labelFor(SERVICE_OPTIONS, data.service)],
      ['Budget', labelFor(BUDGET_OPTIONS, data.budget)],
    ];
    const filled = details.filter(([, v]) => v);
    const subject = `Portfolio enquiry from ${data.name}`;

    if (!site.web3formsKey) {
      const lines = filled.map(([k, v]) => `${k}: ${v}`);
      window.location.href = mailtoHref(subject, `${data.message}\n\n${lines.join('\n')}`);
      setToast({ type: 'success', message: 'Your email app should open now. Press Send there to finish.' });
      return;
    }

    const wait = SEND_GAP_MS - msSinceSend();
    if (wait > 0) {
      setToast({ type: 'error', message: `Please wait ${Math.ceil(wait / 1000)} seconds before sending again.` });
      return;
    }
    markSent();
    sendingRef.current = true;
    setSending(true);
    setToast({ type: 'success', message: '' });
    try {
      // FormData (not JSON) keeps this a "simple" request, with no CORS preflight.
      const form = new FormData();
      const fields = {
        access_key: site.web3formsKey,
        subject,
        name: data.name,
        // Web3Forms uses `email` as the reply-to address.
        email: data.email,
        ...Object.fromEntries(filled.filter(([k]) => k !== 'Name' && k !== 'Email')),
        message: data.message,
      };
      Object.entries(fields).forEach(([k, v]) => form.append(k, v));
      if (values.botcheck) form.append('botcheck', values.botcheck);
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: form });
      const result = await res.json();
      if (!result.success) throw new Error(result.message);
      setValues(EMPTY);
      setToast({ type: 'success', message: "Thanks — your message has been sent. I'll reply soon." });
    } catch (err) {
      console.error('Contact form error:', err);
      setToast({ type: 'error', message: `Could not send your message. Please email ${site.email} directly.` });
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="contact-form">
      {/* Honeypot: hidden from people, often filled by bots. */}
      <input className="sr-only" name="botcheck" tabIndex={-1} aria-hidden="true" autoComplete="off" value={values.botcheck} onChange={setField('botcheck')} />

      <div className="contact-form-row">
        <Field id="contact-name" label="Your Name" required error={errors.name}>
          {(props) => <input {...props} type="text" name="name" autoComplete="name" maxLength={NAME_MAX} value={values.name} onChange={setField('name')} onBlur={checkField('name')} required />}
        </Field>
        <Field id="contact-email" label="Your Email" required error={errors.email}>
          {(props) => <input {...props} type="email" name="email" autoComplete="email" maxLength={EMAIL_MAX} value={values.email} onChange={setField('email')} onBlur={checkField('email')} required />}
        </Field>
      </div>
      <Field id="contact-phone" label="Your Phone" hint="Optional" error={errors.phone}>
        {(props) => <input {...props} type="tel" name="phone" autoComplete="tel" inputMode="numeric" pattern="[0-9]*" placeholder="10-digit mobile number" value={values.phone} onChange={setField('phone')} onBlur={checkField('phone')} />}
      </Field>
      <div className="contact-form-row">
        {[
          { field: 'service', label: 'Service', options: SERVICE_OPTIONS },
          { field: 'budget', label: 'Budget range', options: BUDGET_OPTIONS },
        ].map(({ field, label, options }) => (
          <Field key={field} id={`contact-${field}`} label={label} hint="Optional" error={errors[field]}>
            {(props) => (
              <select {...props} name={field} value={values[field]} onChange={setField(field)}>
                <option value="">Select…</option>
                {options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
        ))}
      </div>
      <Field id="contact-message" label="Message" required hint={`${values.message.length}/${MESSAGE_MAX}`} error={errors.message}>
        {(props) => (
          <textarea
            {...props}
            name="message"
            rows={4}
            maxLength={MESSAGE_MAX}
            placeholder="Write your message here"
            style={{ ...props.style, resize: 'vertical' }}
            value={values.message}
            onChange={setField('message')}
            onBlur={checkField('message')}
            required
          />
        )}
      </Field>

      <div style={{ display: 'grid', gap: 10 }}>
        <button type="submit" disabled={sending} className="btn btn-primary" style={{ minHeight: 48, paddingInline: 24, fontSize: '0.9rem', width: 'fit-content' }}>
          <Icon name="mail" size={15} />
          {sending ? 'Sending…' : 'Send message'}
        </button>
      </div>

      <Toast type={toast.type} message={toast.message} onClose={() => setToast((t) => ({ ...t, message: '' }))} />
    </form>
  );
}
