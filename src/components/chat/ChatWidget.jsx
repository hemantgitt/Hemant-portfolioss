import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon.jsx';
import chatbot from '../../data/chatbot.json';
import { matchIntent } from '../../utils/matchIntent.js';
import { mailtoHref } from '../../utils/mailto.js';

const MAX_CHARS = 200;
const FOCUSABLE = 'button:not([disabled]), a[href], textarea, input, [tabindex]:not([tabindex="-1"])';

const botMessage = ({ answer, points }) => ({ role: 'assistant', content: answer, points });

function Message({ role, content, points }) {
  return (
    <div className={`chat-msg${role === 'user' ? ' chat-msg-user' : ''}`}>
      <span className="sr-only">{role === 'user' ? 'You: ' : 'Assistant: '}</span>
      {content}
      {points && (
        <ul className="chat-points">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Floating bottom-right chat bubble and panel (full screen on small screens).
 * Answers come from src/data/chatbot.json; there is no AI or API call. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // {role, content, points?}
  const [input, setInput] = useState('');
  const [askLead, setAskLead] = useState(null); // the question that showed interest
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
  }, [messages, open, askLead]);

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

  const send = (text) => {
    const content = text.trim().slice(0, MAX_CHARS);
    if (!content) return;
    const intent = matchIntent(content, chatbot.intents);
    setMessages((m) => [...m, { role: 'user', content }, botMessage(intent ?? chatbot.fallback)]);
    setInput('');
    if (intent?.lead) setAskLead(content);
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
  const announcement = last?.role === 'assistant' ? [last.content, ...(last.points ?? [])].join('. ') : '';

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
            <Message {...botMessage(chatbot.greeting)} />
            {messages.map((m, i) => (
              <Message key={i} {...m} />
            ))}
            {askLead && (
              <a className="btn btn-primary chat-lead-link" href={mailtoHref('Project enquiry from your website', `Hi Hemant,\n\n${askLead}\n`)}>
                <Icon name="mail" size={15} />
                Email Hemant
              </a>
            )}
          </div>
          <p className="sr-only" aria-live="polite">{announcement}</p>
          <div className="chat-chips">
            {chatbot.chips.map((chip) =>
              chip.href ? (
                <a key={chip.label} href={chip.href} className="tag" onClick={(e) => followLink(e, chip.href)}>
                  {chip.label}
                </a>
              ) : (
                <button key={chip.label} type="button" className="tag" onClick={() => send(chip.label)}>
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
            <button type="submit" className="btn btn-primary" disabled={!input.trim()} aria-label="Send message">
              <Icon name="send" size={16} />
            </button>
          </form>
          <p className="chat-note">Automated answers. For anything else, contact Hemant directly.</p>
        </div>
      )}
    </>
  );
}
