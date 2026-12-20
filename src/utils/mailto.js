import site from '../data/site.json';

/** A link that opens the visitor's email app with a message to Hemant ready to send. */
export function mailtoHref(subject, body = '') {
  return `${site.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
