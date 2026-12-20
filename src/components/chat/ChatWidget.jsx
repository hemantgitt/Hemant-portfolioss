import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon.jsx';

const MAX_CHARS = 500; // api/chat.js enforces the same limit
const GREETING = "Hi! Ask me about Hemant's skills, projects, services or availability.";
const CHIPS = [
  { label: 'What services do you offer?' },
  { label: 'See projects', href: '#projects' },
  { label: 'Your availability?' },
  { label: 'Contact Hemant', href: '#contact' },
];
const FOCUSABLE = 'button:not([disabled]), a[href], textarea, input, [tabindex]:not([tabindex="-1"])';

/** Floating bottom-right chat bubble and panel (full screen on small screens). */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // {role, content, error?}
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) triggerRef.current?.focus();
    wasOpen.current = open;
    // On phones the panel covers the page, so stop the page scrolling under it.
    if (!open || !window.matchMedia('(max-width: 640px)').matches) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, open]);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key !== 'Tab') return;
    const items = panelRef.current.querySelectorAll(FOCUSABLE);
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const send = async (text) => {
    const content = text.trim().slice(0, MAX_CHARS);
    if (!content || busy) return;
    const history = [...messages.filter((m) => !m.error), { role: 'user', content }];
    const show = (reply) => setMessages([...history, reply]);
    setInput('');
    setBusy(true);
    show({ role: 'assistant', content: '' });
    let reply = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-16).map(({ role, content: c }) => ({ role, content: c })) }),
      });
      if (!res.ok || !res.headers.get('content-type')?.startsWith('text/plain')) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Chat is not available right now. Please use the contact form.');
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        show({ role: 'assistant', content: reply });
      }
    } catch (err) {
      const offline = err instanceof TypeError;
      show({ role: 'assistant', content: offline ? 'Connection lost. Please try again.' : err.message, error: true });
    } finally {
      setBusy(false);
    }
  };

  const followLink = (e, href) => {
    e.preventDefault();
    setOpen(false);
    const target = document.querySelector(href);
    if (!target) {
      window.location.assign(`/${href}`);
      return;
    }
    // After the panel closes and page scrolling is unlocked.
    setTimeout(() => target.scrollIntoView({ block: 'start' }), 50);
  };

  const last = messages.at(-1);
  const announcement = !busy && last?.role === 'assistant' ? last.content : '';

  return (
    <>
      {!open && (
        <button ref={triggerRef} type="button" className="fab chat-fab" onClick={() => setOpen(true)} aria-label="Open chat assistant" aria-haspopup="dialog" title="Ask about Hemant">
          <Icon name="message-circle" size={22} />
        </button>
      )}
      {open && (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Esc and focus trap for the dialog
        <div ref={panelRef} className="chat-panel" role="dialog" aria-modal="true" aria-labelledby="chat-title" onKeyDown={onKeyDown}>
          <div className="chat-header">
            <p id="chat-title">Ask about Hemant</p>
            <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close chat">
              <Icon name="x" size={16} />
            </button>
          </div>
          <div ref={logRef} className="chat-log">
            <p className="chat-msg">{GREETING}</p>
            {messages.map((m, i) => (
              <p key={i} className={`chat-msg${m.role === 'user' ? ' chat-msg-user' : ''}`}>
                <span className="sr-only">{m.role === 'user' ? 'You: ' : 'Assistant: '}</span>
                {m.content || 'Typing…'}
              </p>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">{announcement}</p>
          <div className="chat-chips">
            {CHIPS.map((chip) =>
              chip.href ? (
                <a key={chip.label} href={chip.href} className="tag" onClick={(e) => followLink(e, chip.href)}>
                  {chip.label}
                </a>
              ) : (
                <button key={chip.label} type="button" className="tag" disabled={busy} onClick={() => send(chip.label)}>
                  {chip.label}
                </button>
              )
            )}
          </div>
          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={MAX_CHARS}
              aria-label="Your message"
              placeholder="Type your question"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <button type="submit" className="btn btn-primary" disabled={busy || !input.trim()} aria-label="Send message">
              <Icon name="send" size={16} />
            </button>
          </form>
          <p className="chat-note">AI answers can be wrong. Details you share here may be emailed to Hemant.</p>
        </div>
      )}
    </>
  );
}
