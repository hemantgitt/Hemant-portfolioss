// Writes one static HTML file per public route into the build output, after
// "vite build". Each file is the built index.html with its own <title>,
// description, canonical URL and a real text summary inside #root, so crawlers
// that don't run JavaScript see the actual content. The React app still mounts
// over #root on load, so visitors see the same page as before.
// Vercel serves files in the output folder before applying the /projects/:id rewrite.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SERVICES } from '../shared/services.js';
import { SITE_URL } from '../shared/constants.js';
import { OUT_DIR } from './paths.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function fail(message) {
  console.error(`\ngenerate-seo-pages: ${message}`);
  process.exit(1);
}

const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const distDir = resolve(ROOT, OUT_DIR);
const shellPath = resolve(distDir, 'index.html');
if (!existsSync(shellPath)) {
  fail(`${OUT_DIR}/index.html not found. Run "vite build" first (npm run build does both steps).`);
}
const shell = readFileSync(shellPath, 'utf8');
const projects = JSON.parse(readFileSync(resolve(ROOT, 'src/data/projects.json'), 'utf8')).items;
const site = JSON.parse(readFileSync(resolve(ROOT, 'src/data/site.json'), 'utf8'));
const hero = JSON.parse(readFileSync(resolve(ROOT, 'src/data/hero.json'), 'utf8'));

const pages = [
  {
    path: '/',
    file: 'index.html',
    title: 'Hemant Jha | Senior Full-Stack Developer for Web Apps',
    description: site.description,
    h1: site.name,
    lead: hero.headline,
    body: [hero.summary],
    links: [
      ['#services', 'Products'],
      ['#projects', 'Projects'],
      ['#experience', 'Experience'],
      ['#contact', 'Contact'],
    ],
  },
  {
    path: '/services',
    file: 'services/index.html',
    title: `Freelance Full Stack Web Development Services | ${site.name}`,
    description: 'Full stack web development with testing and deployment, React, Node.js, PostgreSQL and AWS, plus AI chat widgets by Hemant Jha.',
    h1: 'How I can help your business',
    lead: 'Freelance services',
    body: SERVICES.filter((s) => s.visible !== false).map((s) => `${s.title}: ${s.description}`),
    links: [['/#contact', 'Get a quote'], ['/', `${site.name} — Portfolio`]],
  },
  ...projects.map((p) => ({
    path: `/projects/${p.id}`,
    file: `projects/${p.id}/index.html`,
    title: `${p.name} — Case Study | ${site.name}`,
    description: p.description,
    h1: p.name,
    lead: `${p.category} · ${p.role}`,
    body: [p.description],
    list: p.highlights,
    links: [['/', `${site.name} — Portfolio`]],
  })),
];

for (const page of pages) {
  const canonical = `${SITE_URL}${page.path === '/' ? '/' : page.path}`;
  const desc = escapeHtml(page.description);
  const title = escapeHtml(page.title);

  let html = shell
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${desc}" />`)
    .replace(/<link rel="canonical"[^>]*>\s*/g, '')
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${canonical}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${desc}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${title}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${desc}$2`)
    .replace('</head>', `    <link rel="canonical" href="${canonical}" />\n  </head>`);

  const list = page.list
    ? `<ul>${page.list.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
    : '';
  const links = page.links
    .map(([href, label]) => `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`)
    .join(' · ');
  // Invisible for the first 500ms, same trick as the loading fallback in
  // index.html: a normal load replaces this block before it ever paints,
  // so it doesn't flash. Crawlers ignore opacity, so the text still indexes.
  const staticBlock =
    `<main class="seo-static" style="min-height:100vh;background:#0a0a0d;color:#f3f3f6;font-family:system-ui,sans-serif;padding:48px 24px;box-sizing:border-box;opacity:0;animation:fallback-reveal 0.01s linear 500ms forwards;">` +
    `<div style="max-width:720px;margin:0 auto;">` +
    `<h1 style="font-size:2.2rem;margin:0 0 8px;">${escapeHtml(page.h1)}</h1>` +
    `<p style="color:#b9b9c2;margin:0 0 16px;">${escapeHtml(page.lead)}</p>` +
    page.body.map((t) => `<p style="line-height:1.6;">${escapeHtml(t)}</p>`).join('') +
    list +
    `<p style="margin-top:24px;">${links}</p>` +
    `<button type="button" onclick="location.reload()" style="cursor:pointer;border:none;border-radius:10px;padding:10px 20px;margin-top:24px;font-weight:600;font-size:0.85rem;color:#121116;background:#f3f3f6;">Reload</button>` +
    `</div></main>`;
  // Replace the whole #root container (the loading fallback sits inside
  // it) with the static block, so only one thing is ever on screen.
  const rootStart = html.indexOf('<div id="root">');
  const rootEnd = html.indexOf('</body>', rootStart);
  const rootRegion = html.slice(rootStart, rootEnd);
  if (rootStart < 0 || rootRegion.includes('<script')) {
    fail(`unexpected #root layout in ${page.file}`);
  }
  html = html.slice(0, rootStart) + `<div id="root">${staticBlock}</div>\n  ` + html.slice(rootEnd);

  const outPath = resolve(distDir, page.file);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, html);
}

// Files Vite copies from public/ must be in the output too.
for (const file of ['sitemap.xml', 'robots.txt']) {
  if (!existsSync(resolve(distDir, file))) fail(`${OUT_DIR}/${file} is missing. Check that public/${file} exists.`);
}
console.log(`SEO pages written: ${pages.map((p) => p.file).join(', ')}`);
