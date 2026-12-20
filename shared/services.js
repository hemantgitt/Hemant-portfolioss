// Single source for services, budget ranges, process steps and FAQ. Used by the
// site, the contact-form validation (client + server) and the chatbot.

/** Set `startingFrom` to e.g. '25,000' to show "Starting from ₹25,000". */
export const SERVICES = [
  {
    id: 'expense',
    icon: 'receipt',
    badge: 'Demo in progress',
    title: 'Expense tracker & invoicing',
    description: 'Track business spending and raise invoices from one place, with an admin panel.',
    deliverables: ['Expense entry and categories', 'Admin panel', 'Invoice creation'],
    startingFrom: '',
  },
  {
    id: 'food',
    icon: 'utensils',
    badge: 'Demo in progress',
    title: 'Food ordering system',
    description: 'An online menu and ordering flow for restaurants, cafes and cloud kitchens.',
    deliverables: ['Digital menu', 'Cart and order placement', 'Admin panel for menu and orders'],
    startingFrom: '',
  },
  {
    id: 'chatbot',
    icon: 'bot',
    badge: 'Demo in progress',
    title: 'Chat widget & AI chatbot',
    description: 'A website assistant that answers customer questions and collects enquiries.',
    deliverables: ['Chat widget matching your brand', 'Answers based on your own content', 'Lead capture to your inbox'],
    startingFrom: '',
  },
  {
    id: 'frontend',
    icon: 'code-xml',
    title: 'Frontend development',
    description: 'Fast, maintainable React and Next.js web apps, from a new product to new features on an existing one.',
    deliverables: ['Responsive React / Next.js UI', 'API integration and state management', 'Clean, documented, tested code'],
    startingFrom: '',
  },
  {
    id: 'performance',
    icon: 'gauge',
    title: 'Performance optimisation',
    description: 'Make a slow site load quickly and pass Core Web Vitals.',
    deliverables: ['Before-and-after speed audit', 'Core Web Vitals fixes (LCP, INP, CLS)', 'Bundle, image and loading optimisation'],
    startingFrom: '',
  },
  {
    id: 'accessibility',
    icon: 'accessibility',
    title: 'Accessibility audit & fixes',
    description: 'Find and fix the barriers that stop people from using your site, against WCAG 2.1 AA.',
    deliverables: ['WCAG 2.1 AA audit report', 'Keyboard and screen reader fixes', 'Re-test and handover notes'],
    startingFrom: '',
  },
  {
    id: 'dashboards',
    icon: 'layout-panel-left',
    title: 'Dashboards & admin panels',
    description: 'Clear internal tools to manage your data, users and day-to-day operations.',
    deliverables: ['Tables, filters and charts', 'Role-based screens', 'Integration with your APIs'],
    startingFrom: '',
  },
];

export const SERVICE_OPTIONS = [
  ...SERVICES.map((s) => ({ value: s.id, label: s.title })),
  { value: 'job', label: 'Job opportunity' },
  { value: 'other', label: 'Something else' },
];

export const BUDGET_OPTIONS = [
  { value: 'under-25k', label: 'Under ₹25,000' },
  { value: '25k-75k', label: '₹25,000 – ₹75,000' },
  { value: '75k-2l', label: '₹75,000 – ₹2,00,000' },
  { value: 'above-2l', label: 'Above ₹2,00,000' },
  { value: 'unsure', label: 'Not sure yet' },
];

export const PROCESS_STEPS = [
  { title: 'Discovery call', text: 'Your goals, users, scope and timeline.' },
  { title: 'Design', text: 'Screens and technical plan you approve before the build.' },
  { title: 'Build', text: 'Regular previews so you can give feedback early.' },
  { title: 'Launch', text: 'Testing, deployment and handover.' },
  { title: 'Support', text: 'Bug fixes and small changes after go-live.' },
];

export const FAQS = [
  { q: 'How long does a project take?', a: 'It depends on scope. After the discovery call you get a written estimate with milestones before any work starts.' },
  { q: 'How many revisions are included?', a: 'The number of revision rounds is agreed in the quote. Changes beyond the agreed scope are estimated separately before I start them.' },
  { q: 'Do you provide hosting?', a: 'I can set up and deploy to Vercel or your existing host. Hosting and domain costs are paid by you, in your own account.' },
  { q: 'What support do I get after launch?', a: 'The quote states a support window for bug fixes. Ongoing maintenance can be arranged after that.' },
];
