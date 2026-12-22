import { ContactFab } from '../ContactFab.jsx';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon.jsx';
import { Logo } from '../Logo.jsx';
import chatbot from '../../data/chatbot.json';
import site from '../../data/site.json';
import { matchIntent } from '../../utils/matchIntent.js';
import { MapView, MAP_URL } from '../MapView.jsx';
import { Presence } from '../Presence.jsx';

const MAX_CHARS = 200;
const REPLY_DELAY = 500;
const FOCUSABLE = 'button:not([disabled]), a[href], textarea, input, [tabindex]:not([tabindex="-1"])';

const whatsappHref = (question) =>
  `${site.whatsappUrl}?text=${encodeURIComponent(question ? `Hi Hemant, ${question}` : 'Hi Hemant, I want to discuss a project.')}`;

/** Emails a visitor's number to Hemant through the contact form's service. */
async function sendNumber(phone) {
  if (!site.web3formsKey) return false;
  const form = new FormData();
  form.append('access_key', site.web3formsKey);
  form.append('subject', 'Call back request from the website chat');
  form.append('name', 'Website chat visitor');
  form.append('message', `Please call me back on ${phone}.`);
  try {
    const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: form });
    return (await res.json()).success === true;
  } catch {
    return false;
  }
}

// Phone numbers and email addresses never go to the AI.
const PERSONAL = /\d(?:[\s-]?\d){7,}|\S+@\S+\.\S+/;

const SESSION_LIMIT = 15; // AI questions per visit
const readStore = () => {
  try {
    return JSON.parse(sessionStorage.getItem('chat-ai')) ?? {};
  } catch {
    return {};
  }
};

/** Gemini's answer through /api/chat, or null so the fixed answers are used. */
async function askAI(history, content) {
  const { count = 0, answers = {} } = readStore();
  // A repeated question reuses its answer, unless it depends on the chat ("tell me more about it").
  const key = content.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const repeatable = key.split(' ').length > 2 && !/\b(it|that|this|them|those|these|more|one)\b/.test(key);
  if (repeatable && answers[key]) return answers[key];
  if (count >= SESSION_LIMIT) return null;
  const save = (reply) => {
    try {
      sessionStorage.setItem('chat-ai', JSON.stringify({ count: reply ? count + 1 : count, answers: reply && repeatable ? { ...answers, [key]: reply } : answers }));
    } catch {
      // Storage is blocked: the server limits still apply.
    }
    return reply;
  };
  const messages = [...history, { role: 'user', content }]
    .slice(-7)
    // Numbers are masked, not dropped: a missing reply makes the AI answer the old question again.
    .map((m) => ({ role: m.role, content: [m.content, ...(m.points ?? [])].join('\n').replace(new RegExp(PERSONAL, 'g'), '[hidden]').slice(0, 600) }));
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal: AbortSignal.timeout(10000),
    });
    return save(res.ok ? (await res.json()).reply || null : null);
  } catch {
    return save(null);
  }
}

/** Splits "- item" lines of an AI answer into bullet points. */
function toMessage(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const bullet = /^[-•*]\s+/;
  const points = lines.filter((l) => bullet.test(l)).map((l) => l.replace(bullet, '').replace(/\*\*/g, ''));
  const content = lines.filter((l) => !bullet.test(l)).join('\n').replace(/\*\*/g, '');
  return points.length ? { content, points } : { content: text.replace(/\*\*/g, '') };
}

function Message({ role, content, points, map }) {
  const bubble = (
    <div className={`chat-msg${role === 'user' ? ' chat-msg-user' : ''}`}>
      <span className="sr-only">{role === 'user' ? 'You: ' : 'Assistant: '}</span>
      <span style={{ whiteSpace: 'pre-line' }}>{content}</span>
      {points && (
        <ul className="chat-points">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
      {map && (
        <>
          <MapView className="chat-map" />
          <a className="chat-map-link" href={MAP_URL} target="_blank" rel="noopener noreferrer">
            Open in Google Maps
          </a>
        </>
      )}
    </div>
  );
  if (role === 'user') return bubble;
  return (
    <div className="chat-row">
      <img src="/images/hero-photo.jpg?v=2" alt="" width={32} height={32} />
      {bubble}
    </div>
  );
}

/** Floating bottom-right chat bubble and panel (full screen on small screens).
 * Suggested questions get fixed answers from src/data/chatbot.json; typed
 * questions go to Gemini, with the fixed answers as the fallback. */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(true); // until closed with the cross
  const [messages, setMessages] = useState([]); // {role, content, points?, cta?}
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const [askPhone, setAskPhone] = useState(false);
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const replyTimer = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => () => clearTimeout(replyTimer.current), []);

  // A press anywhere outside the panel closes it. The chat button is left out
  // because it toggles the panel itself.
  useEffect(() => {
    if (!open) return undefined;
    const onPress = (e) => {
      if (panelRef.current?.contains(e.target) || triggerRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPress);
    return () => document.removeEventListener('pointerdown', onPress);
  }, [open]);

  useEffect(() => {
    const isPhone = window.matchMedia('(max-width: 640px)').matches;
    // On phones, focusing the input would open the keyboard over the questions.
    if (open) (isPhone ? closeRef : inputRef).current?.focus();
    else if (wasOpen.current) triggerRef.current?.focus();
    wasOpen.current = open;
    // On phones the panel covers the page, so stop the page scrolling under it.
    if (!open || !isPhone) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, typing, open]);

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

  const reply = (message) => {
    setTyping(false);
    setMessages((m) => [...m, { role: 'assistant', ...message }]);
  };

  const shareNumber = async (content) => {
    const phone = content.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    if (!/^[6-9]\d{9}$/.test(phone)) {
      reply({ content: 'That does not look right. Type a 10-digit mobile number.' });
      return;
    }
    setAskPhone(false);
    if (await sendNumber(phone)) reply({ content: `Thank you! Hemant will call you on ${phone}.` });
    else reply({ content: 'I could not send your number. Please message Hemant on WhatsApp.', cta: `my number is ${phone}` });
  };

  const send = async (text) => {
    const content = text.trim().slice(0, MAX_CHARS);
    if (!content || typing) return;
    setMessages((m) => [...m, { role: 'user', content }]);
    setInput('');
    setTyping(true);
    // After "Call back", a message with enough digits is the number.
    if (askPhone && content.replace(/\D/g, '').length >= 6) {
      shareNumber(content);
      return;
    }
    const intent = matchIntent(content, chatbot.intents);
    const { answer, points, map, phone } = intent ?? chatbot.fallback;
    const cta = !intent || intent.lead ? content : null;
    setAskPhone(Boolean(phone));
    const fixed = () => reply({ content: answer, points, map, cta });
    // Greetings and thanks do not need the AI.
    const smallTalk = ['greeting', 'thanks'].includes(intent?.id) && content.split(/\s+/).length <= 3;
    if (phone || map || smallTalk || chatbot.questions.includes(content) || PERSONAL.test(content)) {
      replyTimer.current = setTimeout(fixed, REPLY_DELAY);
      return;
    }
    const ai = await askAI(messages, content);
    if (ai) reply({ ...toMessage(ai), cta });
    else fixed();
  };

  const last = messages.at(-1);
  const announcement = last?.role === 'assistant' ? [last.content, ...(last.points ?? [])].join('. ') : '';
  const asked = new Set(messages.filter((m) => m.role === 'user').map((m) => m.content));
  const questions = chatbot.questions.filter((q) => !asked.has(q));

  return (
    <>
      {!open && <ContactFab />}
      <Presence show={!open && teaser}>
        <div className="chat-teaser">
          <button type="button" className="chat-teaser-text" onClick={() => setOpen(true)}>
            <strong>{chatbot.teaser.title}</strong>
            <span>{chatbot.teaser.text}</span>
          </button>
          <button type="button" className="chat-teaser-close" onClick={() => setTeaser(false)} aria-label="Dismiss message">
            <Icon name="x" size={13} />
          </button>
        </div>
      </Presence>
      <button
        ref={triggerRef}
        type="button"
        className={`fab chat-fab${open ? ' is-open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Hide chat' : 'Open chat assistant'}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <Icon name={open ? 'chevron-down' : 'message-circle'} size={24} />
      </button>
      <Presence show={open}>
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Esc and focus trap for the dialog */}
        <div ref={panelRef} className="chat-panel" role="dialog" aria-modal="true" aria-labelledby="chat-title" onKeyDown={onKeyDown}>
          <div className="chat-header">
            <div className="chat-brand">
              <Logo size={40} />
              <div>
                <p id="chat-title">
                  {site.logoInitials}
                  {site.logoTag}
                </p>
                <p className="chat-subtitle">Instant answers</p>
              </div>
            </div>
            <button ref={closeRef} type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close chat">
              <Icon name="x" size={16} />
            </button>
          </div>
          <div ref={logRef} className="chat-log">
            <Message {...{ role: 'assistant', content: chatbot.greeting }} />
            {messages.map((m, i) => (
              <Message key={i} {...m} />
            ))}
            {typing && (
              <div className="chat-msg chat-typing" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            )}
            {!typing && last?.cta && (
              <a className="chat-whatsapp" href={whatsappHref(last.cta)} target="_blank" rel="noopener noreferrer">
                <Icon name="message-circle" size={15} />
                Chat on WhatsApp
              </a>
            )}
            {!typing && questions.length > 0 && (
              <div className="chat-questions">
                {questions.map((q) => (
                  <button key={q} type="button" onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
          <p className="sr-only" aria-live="polite">{announcement}</p>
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
              inputMode={askPhone ? 'numeric' : 'text'}
              value={input}
              maxLength={MAX_CHARS}
              aria-label="Your message"
              placeholder={askPhone ? '10-digit mobile number' : 'Type here and press enter…'}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <button type="submit" disabled={!input.trim() || typing} aria-label="Send message">
              <Icon name="send" size={16} />
            </button>
          </form>
          <p className="chat-note">
            {askPhone ? 'Your number goes only to Hemant, not to the AI.' : 'AI answers may be wrong. Please don’t share sensitive details.'}
          </p>
        </div>
      </Presence>
    </>
  );
}
