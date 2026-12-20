export const SELECT_SERVICE_EVENT = 'select-service';

/**
 * "Get a quote" click. When the contact form is on this page, pre-select the
 * service and scroll to it; otherwise let the link open /?service=id#contact.
 */
export function selectService(e, id) {
  const contact = document.getElementById('contact');
  if (!contact || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  window.dispatchEvent(new CustomEvent(SELECT_SERVICE_EVENT, { detail: id }));
  history.pushState(null, '', '#contact');
  contact.scrollIntoView({ block: 'start' });
  document.getElementById('contact-name')?.focus({ preventScroll: true });
}
