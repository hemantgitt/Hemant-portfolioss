// Single source for services, budget ranges, process steps and FAQ. Used by the
// site, the contact-form validation (client + server) and the chatbot.

/** Set `startingFrom` to e.g. '25,000' to show "Starting from ₹25,000". */
export const SERVICES = [
  {
    id: 'expense',
    image: '/images/services/expense.webp',
    icon: 'receipt',
    // Screenshot of the live app; the card falls back to `image` if the file is missing.
    cardImage: '/projects/paylane-card.webp',
    cardImageAlt: 'Paylane GST invoicing app',
    badge: 'Live demo',
    demo: { label: 'View live demo', url: 'https://paylane-peach.vercel.app/login' },
    title: 'Paylane: GST Invoices & Payments',
    details: {
      intro: 'A web app for small businesses to create GST invoices and track payments.',
      // Hidden in the popup if the file is missing.
      image: { src: '/projects/paylane-details.webp', alt: 'Paylane app screens' },
      features: [
        { icon: 'receipt', title: 'GST invoices', text: 'CGST, SGST or IGST, picked by state.' },
        { icon: 'wallet', title: 'Payment tracking', text: 'Paid, pending and overdue at a glance.' },
        { icon: 'chart-line', title: 'Dashboard', text: 'Revenue and dues in clear charts.' },
        { icon: 'message-circle', title: 'WhatsApp reminders', text: 'Remind clients about pending payments.' },
        { icon: 'users', title: 'Client records', text: 'Save a client once, bill them anytime.' },
        { icon: 'smartphone', title: 'Works on phone', text: 'Manage everything from mobile or computer.' },
      ],
      steps: ['You share your billing format', 'I build and set up your app', 'You start billing online'],
      goodFor: ['Shops', 'Traders', 'Freelancers', 'Agencies', 'Service businesses', 'Small companies'],
    },
    description: 'Create GST invoices and see who has paid, on phone or computer.',
    deliverables: ['GST invoices', 'Payment tracking', 'Dashboard and WhatsApp reminders'],
    startingFrom: '',
  },
  {
    id: 'food',
    image: '/images/services/food.webp',
    cardImage: '/projects/parosa-card.webp',
    cardImageAlt: 'Parosa restaurant ordering app',
    icon: 'utensils',
    badge: 'Live demo',
    demo: { label: 'View live demo', url: 'https://real-time-ordering-system.vercel.app/' },
    title: 'Parosa: QR Menu & Live Orders',
    details: {
      intro: 'A real-time ordering system for restaurants and cafes. Guests scan the table QR and order; staff see it live.',
      image: { src: '/projects/parosa-details.webp', alt: 'Parosa staff login and guest menu' },
      features: [
        { icon: 'smartphone', title: 'QR table menus', text: 'Guests scan the table QR and order from their phone.' },
        { icon: 'zap', title: 'Live orders', text: 'New orders appear on the staff screen instantly.' },
        { icon: 'utensils', title: 'Item options', text: 'Portion, spice level and add-ons for each dish.' },
        { icon: 'receipt', title: 'Tracking and bills', text: 'Guests track their order and print the bill.' },
        { icon: 'layout-panel-left', title: 'Tables and QR cards', text: 'See free and busy tables, print QR table cards.' },
        { icon: 'chart-line', title: 'Sales dashboard', text: 'Sales chart, top items and orders needing attention.' },
      ],
      steps: ['You share your menu', 'I set up the menu and QR codes', 'Place the codes on tables and take orders'],
      goodFor: ['Restaurants', 'Cafes', 'Cloud kitchens', 'Food courts', 'Bakeries'],
    },
    description: 'Guests scan a table QR to order, and staff see every order live.',
    deliverables: ['QR table menus', 'Live orders dashboard', 'Tables, QR cards and bills'],
    startingFrom: '',
  },
  {
    id: 'chatbot',
    image: '/images/services/chatbot.webp',
    icon: 'bot',
    badge: 'Demo in progress',
    title: 'AI Customer Support Widget',
    // Content of the "Details" popup. A service without this has no button.
    details: {
      intro: 'A smart assistant on your website that replies to customers at any hour and passes genuine enquiries to you.',
      features: [
        { icon: 'bot', title: 'Instant answers', text: 'Replies from your own services, prices and FAQs.' },
        { icon: 'users', title: 'Lead capture', text: 'Collects name, number and requirement for you to follow up.' },
        { icon: 'phone', title: 'Human hand-off', text: 'Moves the chat to WhatsApp or a call when needed.' },
        { icon: 'palette', title: 'Your brand', text: 'Your colours, logo and tone, on phone and desktop.' },
      ],
      steps: ['You share your business information', 'I set up and test the assistant', 'It goes live on your website'],
      goodFor: ['Clinics', 'Restaurants', 'Coaching centres', 'Real estate', 'Online stores', 'Local services'],
    },
    description: 'A website assistant that answers customer questions and collects enquiries.',
    deliverables: ['Chat widget matching your brand', 'Answers based on your own content', 'Lead capture to your inbox'],
    startingFrom: '',
  },
  {
    id: 'frontend',
    icon: 'code-xml',
    title: 'Frontend development',
    details: {
      intro: 'The part your customers see and use: fast, clean and comfortable on every screen.',
      features: [
        { icon: 'smartphone', title: 'Responsive design', text: 'Works on phone, tablet and desktop.' },
        { icon: 'code-xml', title: 'React / Next.js', text: 'Modern, maintainable code.' },
        { icon: 'plug', title: 'API integration', text: 'Connected to your backend and third-party services.' },
        { icon: 'gauge', title: 'Fast and accessible', text: 'Quick loading and usable by everyone.' },
      ],
      steps: ['We agree on the screens', 'I build with regular previews', 'You review and it goes live'],
      goodFor: ['Business websites', 'Web apps', 'Dashboards', 'Online stores'],
    },
    description: 'Fast, responsive React and Next.js interfaces that work well on every screen.',
    deliverables: ['Responsive React / Next.js UI', 'State management and API integration', 'Accessible, search-friendly pages'],
    startingFrom: '',
  },
  {
    id: 'backend',
    icon: 'database',
    title: 'Backend & database',
    details: {
      intro: 'The engine behind your app: it stores your data safely and runs your business rules.',
      features: [
        { icon: 'plug', title: 'APIs', text: 'REST APIs with Node.js and Express.' },
        { icon: 'database', title: 'Database', text: 'PostgreSQL / SQL design that keeps data organised.' },
        { icon: 'shield-check', title: 'Login and roles', text: 'Secure sign-in and the right access for each user.' },
        { icon: 'zap', title: 'Speed with Redis', text: 'Caching so frequent requests stay fast.' },
      ],
      steps: ['We map your data and workflows', 'I build and test the APIs', 'Connected to your app and documented'],
      goodFor: ['Web apps', 'Admin panels', 'Booking systems', 'Billing tools'],
    },
    description: 'Secure APIs with Node.js and Express, backed by PostgreSQL and Redis.',
    deliverables: ['REST APIs with Node.js and Express', 'PostgreSQL / SQL database design', 'Login, roles and Redis caching'],
    startingFrom: '',
  },
  {
    id: 'cloud',
    icon: 'cloud',
    title: 'Deployment & security',
    details: {
      intro: 'I take your app from my computer to a live, secure setup your customers can rely on.',
      features: [
        { icon: 'cloud', title: 'AWS setup', text: 'Hosting on AWS, set up for your app.' },
        { icon: 'flask-conical', title: 'Testing', text: 'Key flows checked before every release.' },
        { icon: 'shield-check', title: 'Security', text: 'Protected logins, data and APIs.' },
        { icon: 'refresh-cw', title: 'Release and handover', text: 'A repeatable deploy process and clear notes.' },
      ],
      steps: ['I review your app and needs', 'Set up, test and secure it', 'Go live with handover'],
      goodFor: ['New launches', 'Moving to AWS', 'Growing apps'],
    },
    description: 'Your app tested, secured and running on AWS, ready for real users.',
    deliverables: ['AWS setup and deployment', 'Testing before every release', 'Security hardening and handover'],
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
  { title: 'Discovery call', get: 'A written estimate', text: 'Your goals, users, scope and timeline.' },
  { title: 'Design', get: 'Screens to approve', text: 'Screens and technical plan you approve before the build.' },
  { title: 'Build', get: 'Live preview links', text: 'Regular previews so you can give feedback early.' },
  { title: 'Launch', get: 'Your site, online', text: 'Testing, deployment and handover.' },
  { title: 'Support', get: 'Fixes after go-live', text: 'Bug fixes and small changes after go-live.' },
];

export const FAQS = [
  { q: 'How long does a project take?', a: 'It depends on scope. After the discovery call you get a written estimate with milestones before any work starts.' },
  { q: 'How many revisions are included?', a: 'The number of revision rounds is agreed in the quote. Changes beyond the agreed scope are estimated separately before I start them.' },
  { q: 'Do you provide hosting?', a: 'I can set up and deploy to Vercel or your existing host. Hosting and domain costs are paid by you, in your own account.' },
  { q: 'What support do I get after launch?', a: 'The quote states a support window for bug fixes. Ongoing maintenance can be arranged after that.' },
];
