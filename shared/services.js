// Single source for services, budget ranges, process steps and FAQ. Used by the
// site, the contact-form validation (client + server) and the chatbot.

/** Set `startingFrom` to e.g. '25,000' to show "Starting from ₹25,000". */
export const SERVICES = [
  {
    id: 'expense',
    image: '/images/services/expense.webp',
    icon: 'receipt',
    // Screenshot of the live app; the card falls back to `image` if the file is missing.
    cardImage: '/projects/paylane-details.webp',
    cardImageAlt: 'Paylane invoices on a laptop and the dashboard on a phone',
    category: 'SaaS · Finance',
    tech: ['Next.js', 'Supabase', 'PWA'],
    result: 'Create GST invoices and see who has paid, on phone or computer.',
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
    description: 'A web app for small businesses to create GST invoices and track payments.',
    deliverables: ['GST invoices', 'Payment tracking', 'Dashboard and WhatsApp reminders'],
    startingFrom: '',
  },
  {
    id: 'food',
    image: '/images/services/food.webp',
    cardImage: '/projects/parosa-details.webp',
    cardImageAlt: 'Parosa staff login on a laptop and the guest menu on a phone',
    icon: 'utensils',
    category: 'SaaS · Restaurant',
    tech: ['Next.js', 'Tailwind', 'Supabase'],
    result: 'Order from phone, see it live on the laptop.',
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
    id: 'clinic',
    inactive: true, // planned, not built: the card is stamped and does not open
    image: '/projects/clinic-planned.svg',
    icon: 'users',
    category: 'SaaS · Clinic',
    badge: 'Not built yet (planned)', // what the chat assistant is told
    tech: ['Next.js', 'Supabase'],
    title: 'Clinic Queue & Tokens',
    description: 'Planned: patients book a token online and reception sees the queue live.',
    deliverables: ['Token booking', 'Live queue for reception'],
    startingFrom: '',
  },
  {
    id: 'chatbot',
    visible: false, // not shown as a card until the demo is ready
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
];

export const SERVICE_OPTIONS = [
  ...SERVICES.map((s) => ({ value: s.id, label: s.title })),
  { value: 'frontend', label: 'Frontend development' },
  { value: 'backend', label: 'Backend & database' },
  { value: 'cloud', label: 'Deployment & security' },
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
