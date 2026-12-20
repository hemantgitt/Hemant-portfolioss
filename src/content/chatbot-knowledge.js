// Everything the website chatbot knows. Edit this file to change its answers.
// It is used only by api/chat.js (server side). Don't put anything private here:
// the bot can repeat any of it to a visitor.
import { readFileSync } from 'node:fs';
import { SERVICES, PROCESS_STEPS, FAQS } from '../../shared/services.js';

// Read at runtime so the bot's project list always matches the website's.
const projects = JSON.parse(readFileSync(new URL('../data/projects.json', import.meta.url), 'utf8')).items;

export const PROFILE = `
Name: Hemant Kumar Jha
Role: Senior Software Engineer, Frontend. Based in Delhi, India.
Experience: 6 years building production React.js and Next.js applications, across automotive, healthcare, entertainment and government platforms. Most recent role: Senior Software Engineer (Frontend) at Appinventiv. Has mentored 4 engineers.
Skills: React.js, Next.js, TypeScript, JavaScript, frontend architecture, performance (Core Web Vitals), accessibility (WCAG 2.1 AA), API integration, frontend security, testing (Jest, React Testing Library).
Availability: open to senior frontend roles and freelance projects. For start dates and hours, the visitor should ask directly.
`;

export const CONTACT = `
Contact form: the "Contact" section of this website (/#contact)
Email: hemantjhaa97@gmail.com
Phone / WhatsApp: +91-8700858191
LinkedIn: linkedin.com/in/hemant-jha-senior-frontend-developer
GitHub: github.com/hemantgitt
Resume: the "Resume" button on this website
`;

export const KNOWLEDGE = [
  `## Profile\n${PROFILE.trim()}`,
  `## Projects\n${projects.map((p) => `- ${p.name} (${p.category}), role: ${p.role}. ${p.description} Page: /projects/${p.id}`).join('\n')}`,
  `## Services\n${SERVICES.map((s) => `- ${s.title}: ${s.description} Includes: ${s.deliverables.join('; ')}. Price: ${s.startingFrom ? `starting from ₹${s.startingFrom}` : 'on request'}.`).join('\n')}`,
  `## How a project runs\n${PROCESS_STEPS.map((p, i) => `${i + 1}. ${p.title}: ${p.text}`).join('\n')}`,
  `## FAQ\n${FAQS.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n')}`,
  `## Contact\n${CONTACT.trim()}`,
].join('\n\n');
