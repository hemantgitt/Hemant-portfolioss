import { WhatsAppFab } from '../WhatsAppFab.jsx';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon.jsx';
import chatbot from '../../data/chatbot.json';
import site from '../../data/site.json';
import { matchIntent } from '../../utils/matchIntent.js';
import { MapView, MAP_URL } from '../MapView.jsx';
import { Presence } from '../Presence.jsx';
import { BOT_IMAGE, OPEN_CHAT_EVENT } from './openChat.js';

const MAX_CHARS = 200;
const REPLY_DELAY = 500;
const FOCUSABLE = 'button:not([disabled]), a[href], textarea, input, [tabindex]:not([tabindex="-1"])';

const whatsappHref = (question) =>
  `${site.whatsappUrl}?text=${encodeURIComponent(question ? `Hi Hemant, ${question}` : 'Hi Hemant, I want to discuss a project.')}`;

/** Emails a chat request to Hemant through the contact form's service. */
async function sendRequest(subject, name, message) {
  if (!site.web3formsKey) return false;
  const form = new FormData();
  form.append('access_key', site.web3formsKey);
  form.append('subject', subject);
  form.append('name', name);
  form.append('message', message);
  try {
    const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: form });
    return (await res.json()).success === true;
  } catch {
    return false;
  }
}

const sendNumber = (phone) => sendRequest('Call back request from the website chat', 'Website chat visitor', `Please call me back on ${phone}.`);

const PROJECT_TYPES = ['Web app', 'Business website', 'Redesign', 'Mobile app', 'Automation or chatbot', 'Something else'];
const BUDGETS = ['Under ₹25,000', '₹25,000 – ₹75,000', '₹75,000 – ₹2 lakh', 'Above ₹2 lakh', 'Not sure yet'];
const START = 'Start a project';
const CANCEL = 'Cancel';
const FOLLOW_UPS = new Set(chatbot.intents.flatMap((i) => i.followUps ?? []));

const cleanPhone = (text) => text.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
const validPhone = (phone) => /^[6-9]\d{9}$/.test(phone);

// Phone numbers and email addresses never go to the AI.
const PERSONAL = /\d(?:[\s-]?\d){7,}|\S+@\S+\.\S+/;

const SESSION_LIMIT = 15; // AI questions per visit
const LOG_KEY = 'chat-log';
const loadLog = () => {
  try {
    const log = JSON.parse(sessionStorage.getItem(LOG_KEY));
    return Array.isArray(log) ? log : [];
  } catch {
    return [];
  }
};
/** Phone numbers and emails are masked before the chat is kept for a refresh. */
const saveLog = (messages) => {
  try {
    const safe = messages.map((m) => (m.role === 'user' ? { ...m, content: m.content.replace(new RegExp(PERSONAL, 'g'), '[hidden]') } : m));
    sessionStorage.setItem(LOG_KEY, JSON.stringify(safe.slice(-40)));
  } catch {
    /* storage full or blocked: the chat just will not survive a refresh */
  }
};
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

/** The HJ mark in a round accent chip. */
const BotAvatar = ({ size }) => (
  <img className="chat-avatar" src={BOT_IMAGE} width={size} height={size} alt="" />
);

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
      <BotAvatar size={32} />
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
  const [messages, setMessages] = useState(loadLog); // {role, content, points?, cta?, options?, follow?, flow?}
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const [askPhone, setAskPhone] = useState(() => Boolean(loadLog().at(-1)?.phone));
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(null); // index of the message being edited
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const replyTimer = useRef(null);
  const wasOpen = useRef(false);
  const openerRef = useRef(null); // set when the chat is opened from the hero
  const [docked, setDocked] = useState(false); // the hero's own buttons are on screen

  // Phones show WhatsApp and chat beside the hero photo, so the floating pair
  // stays out of the way until those have scrolled off.
  useEffect(() => {
    const onOpen = (e) => {
      openerRef.current = e.detail;
      setOpen(true);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    const inline = document.querySelector('.hero-contact');
    const observer = inline && new IntersectionObserver(([entry]) => setDocked(entry.isIntersecting));
    observer?.observe(inline);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
      observer?.disconnect();
    };
  }, []);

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
    else if (wasOpen.current) {
      (openerRef.current || triggerRef.current)?.focus();
      openerRef.current = null;
    }
    wasOpen.current = open;
    // On phones the panel covers the page, so stop the page scrolling under it.
    if (!open || !isPhone) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    saveLog(messages);
  }, [messages]);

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
    const phone = cleanPhone(content);
    if (!validPhone(phone)) {
      reply({ content: 'That does not look right. Type a 10-digit mobile number.' });
      return;
    }
    setAskPhone(false);
    if (await sendNumber(phone)) reply({ content: `Thank you! Hemant will call you on ${phone}.` });
    else reply({ content: 'I could not send your number. Please message Hemant on WhatsApp.', cta: `my number is ${phone}` });
  };

  /** One step of the "Start a project" questions. Answers here never go to the AI. */
  const runFlow = async (flow, content) => {
    const { step, data } = flow;
    const cancel = { options: [CANCEL] };
    if (content === CANCEL) {
      reply({ content: 'No problem. Ask me anything else about Hemant’s work.' });
      return;
    }
    if (step === 'type') {
      replyTimer.current = setTimeout(() => reply({ content: 'And roughly what budget do you have in mind?', options: [...BUDGETS, CANCEL], flow: { step: 'budget', data: { ...data, type: content } } }), REPLY_DELAY);
    } else if (step === 'budget') {
      replyTimer.current = setTimeout(() => reply({ content: 'What is your name?', ...cancel, flow: { step: 'name', data: { ...data, budget: content } } }), REPLY_DELAY);
    } else if (step === 'name') {
      const name = content.slice(0, 60);
      replyTimer.current = setTimeout(() => reply({ content: `Thanks ${name}. Type your 10-digit mobile number. It goes only to Hemant, not to the AI.`, ...cancel, flow: { step: 'phone', data: { ...data, name } } }), REPLY_DELAY);
    } else {
      const phone = cleanPhone(content);
      if (!validPhone(phone)) {
        reply({ content: 'That does not look right. Type a 10-digit mobile number.', ...cancel, flow });
        return;
      }
      const ok = await sendRequest(
        'New project enquiry from the website chat',
        data.name,
        `Project: ${data.type}\nBudget: ${data.budget}\nName: ${data.name}\nPhone: ${phone}`,
      );
      if (ok) reply({ content: `Thank you ${data.name}! Hemant will call you on ${phone} about your ${data.type.toLowerCase()}.` });
      else reply({ content: 'I could not send your details. Please message Hemant on WhatsApp.', cta: `I want to discuss: ${data.type}, budget ${data.budget}` });
    }
  };

  const clearChat = () => {
    clearTimeout(replyTimer.current);
    setMessages([]);
    setTyping(false);
    setEditing(null);
    setAskPhone(false);
    setInput('');
  };

  const copyLast = async () => {
    const m = messages.findLast((x) => x.role === 'assistant');
    if (!m) return;
    try {
      const text = [m.content, ...(m.points ?? [])].join('\n');
      // A reply with an email or a phone number copies just that.
      const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0];
      const found = text.match(/\+?\d[\d\s-]{8,}\d/)?.[0];
      const number = found && /^[6-9]\d{9}$/.test(cleanPhone(found)) ? found : null;
      await navigator.clipboard.writeText(email ?? number ?? text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  const startEdit = (index) => {
    setEditing(index);
    setInput(messages[index].content);
    // Go back to the state before this message, so the new text is answered fresh.
    setAskPhone(Boolean(messages[index - 1]?.phone));
    inputRef.current?.focus();
  };

  const cancelEdit = () => {
    setEditing(null);
    setInput('');
    setAskPhone(Boolean(messages.at(-1)?.phone));
  };

  const send = async (text) => {
    const content = text.trim().slice(0, MAX_CHARS);
    if (!content || typing) return;
    // Editing replaces that message and every reply after it, like WhatsApp.
    const history = editing === null ? messages : messages.slice(0, editing);
    setEditing(null);
    setMessages([...history, { role: 'user', content }]);
    setInput('');
    setTyping(true);
    clearTimeout(replyTimer.current);
    const flow = history.at(-1)?.flow;
    if (content === START) {
      setAskPhone(false);
      replyTimer.current = setTimeout(
        () => reply({ content: 'Great! A few quick questions so Hemant can reply properly. What do you want to build?', options: [...PROJECT_TYPES, CANCEL], flow: { step: 'type', data: {} } }),
        REPLY_DELAY,
      );
      return;
    }
    if (flow) {
      setAskPhone(false);
      runFlow(flow, content);
      return;
    }
    // After "Call back", a message with enough digits is the number.
    if (askPhone && content.replace(/\D/g, '').length >= 6) {
      shareNumber(content);
      return;
    }
    const intent = matchIntent(content, chatbot.intents);
    const { answer, points, map, phone } = intent ?? chatbot.fallback;
    const cta = !intent || intent.lead ? content : null;
    setAskPhone(Boolean(phone));
    const fixed = () => reply({ content: answer, points, map, cta, phone: Boolean(phone), follow: intent?.followUps });
    // Greetings and thanks do not need the AI.
    const smallTalk = ['greeting', 'thanks'].includes(intent?.id) && content.split(/\s+/).length <= 3;
    if (phone || map || smallTalk || chatbot.questions.includes(content) || FOLLOW_UPS.has(content) || PERSONAL.test(content)) {
      replyTimer.current = setTimeout(fixed, REPLY_DELAY);
      return;
    }
    const ai = await askAI(history, content);
    if (ai) reply({ ...toMessage(ai), cta, follow: intent?.followUps });
    else fixed();
  };

  const last = messages.at(-1);
  const lastUser = messages.findLastIndex((m) => m.role === 'user');
  const announcement = last?.role === 'assistant' ? [last.content, ...(last.points ?? [])].join('. ') : '';
  const asked = new Set(messages.filter((m) => m.role === 'user').map((m) => m.content));
  const base = last?.role === 'assistant' && last.options ? last.options : last?.follow ?? chatbot.questions;
  const unasked = base.filter((q) => !asked.has(q));
  // Follow-ups already asked: fall back to the usual questions.
  const questions = last?.options ? base : unasked.length ? unasked : chatbot.questions.filter((q) => !asked.has(q));

  return (
    <>
      {!open && <WhatsAppFab className={`fab whatsapp-fab${docked ? ' is-docked' : ''}`} />}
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
        className={`fab chat-fab${open ? ' is-open' : ''}${docked ? ' is-docked' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Hide chat' : 'Open chat assistant'}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        {open ? <Icon name="chevron-down" size={24} /> : <img className="chat-bot" src={BOT_IMAGE} alt="" />}
      </button>
      <Presence show={open}>
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Esc and focus trap for the dialog */}
        <div ref={panelRef} className="chat-panel" role="dialog" aria-modal="true" aria-labelledby="chat-title" onKeyDown={onKeyDown}>
          <div className="chat-header">
            <div className="chat-brand">
              <BotAvatar size={40} />
              <div>
                <p id="chat-title">Sahayak</p>
                <p className="chat-subtitle">Hemant’s AI assistant</p>
              </div>
            </div>
            <div className="chat-header-actions">
              {messages.length > 0 && (
                <button type="button" className="icon-btn" onClick={() => { logRef.current.focus(); clearChat(); }} aria-label="Clear chat and start again" title="Start again">
                  <Icon name="rotate-ccw" size={15} />
                </button>
              )}
              <button ref={closeRef} type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close chat">
                <Icon name="x" size={16} />
              </button>
            </div>
          </div>
          <div ref={logRef} className="chat-log" tabIndex={-1}>
            <Message {...{ role: 'assistant', content: chatbot.greeting }} />
            {messages.map((m, i) => (
              <Fragment key={i}>
                <Message {...m} />
                {i === lastUser && !typing && editing === null && (
                  <button type="button" className="chat-edit" onClick={() => startEdit(i)} aria-label={`Edit your message: ${m.content}`}>
                    <Icon name="pen-line" size={12} />
                    Edit
                  </button>
                )}
              </Fragment>
            ))}
            {typing && (
              <div className="chat-msg chat-typing" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            )}
            {!typing && last?.role === 'assistant' && !last.options && (
              <button type="button" className="chat-edit chat-copy" onClick={copyLast}>
                <Icon name={copied ? 'check' : 'copy'} size={12} />
                {copied ? 'Copied' : 'Copy'}
              </button>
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
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      logRef.current.focus();
                      send(q);
                    }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
          <p className="sr-only" aria-live="polite">{announcement}</p>
          {editing !== null && (
            <p className="chat-editing">
              Editing your message
              <button type="button" onClick={() => { logRef.current.focus(); cancelEdit(); }}>
                Cancel
              </button>
            </p>
          )}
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
