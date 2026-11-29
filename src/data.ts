export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/sakhr-wahib-ali',
  github: 'https://github.com/SakhrWahib',
  store: 'https://catshoop1.com',
}

export const STATS = [
  { value: '4+', label: 'Years building backends' },
  { value: '3', label: 'Commerce platforms' },
  { value: '1', label: 'Multi-tenant SaaS shipped' },
  { value: '24/7', label: 'Live store in production' },
]

export const MADAR = {
  name: 'Madar',
  arabic: 'مَدار',
  tagline: 'Every business in one orbit.',
  summary:
    'A multi-tenant booking & operations platform for salons, clinics, car washes and pet groomers. Customers book and pay; the business confirms, schedules, invoices and grows — from one core.',
  flow: ['Book', 'Pay', 'Confirm', 'Schedule', 'Invoice', 'Grow'],
  highlights: [
    { title: 'Multi-tenant core', text: 'Per-tenant branding, settings and bank details, isolated data and a shared, upgradeable codebase.' },
    { title: 'Laravel 13 upgrade', text: 'Migrated to Laravel 13 / PHP 8.3 with Carbon 3-safe time rules (e.g. 24h cancellation policy).' },
    { title: 'Security hardening', text: 'Closed a path-traversal leak, removed public Artisan/repair routes and hard-coded keys, cleaned git history.' },
    { title: 'CI on every push', text: 'GitHub Actions installs on MySQL 8, builds Vite assets and smoke-tests every GET route as guest and admin.' },
    { title: 'Auth & API', text: 'OTP sign-in, Sanctum API, coupons and booking rules designed as clean, testable services.' },
    { title: 'Payments-ready', text: 'Bank-transfer flow per tenant today; gateway integration (Moyasar / Tap) designed as the next module.' },
  ],
  stack: ['Laravel 13', 'PHP 8.3', 'MySQL 8', 'Sanctum', 'PHPUnit', 'Vite', 'Tailwind', 'GitHub Actions'],
}

export const COMMERCE = {
  store: 'Cat Shoo',
  url: 'catshoop1.com',
  summary:
    'I run the engineering and operations side of a live pet-supplies store in Riyadh — the storefront, the catalog, shipping and the campaigns that sell it.',
  platforms: ['Shopify', 'Salla', 'Zid'],
  services: [
    { icon: '◆', title: 'Theme engineering', text: 'Custom storefront sections, mobile navigation and conversion-focused product pages in Liquid.' },
    { icon: '▣', title: 'Catalog at scale', text: 'Products, variants, inventory and SEO managed through the Admin GraphQL API — not by hand.' },
    { icon: '➜', title: 'Shipping integrations', text: 'Same-day local couriers in Riyadh and national carriers with tracking for every other city.' },
    { icon: '⌖', title: 'Route optimization', text: 'Courier routes built from order coordinates, geocoding and real road times (OSRM).' },
    { icon: '✦', title: 'Marketing & campaigns', text: 'Discount campaigns, offers and launches measured against real sales data.' },
    { icon: '▶', title: 'AI video ads', text: 'Vertical ads rendered in code with Remotion and Saudi-voiced with ElevenLabs.' },
  ],
}

export const VIDEOS = [
  { src: '/media/litter-jinko-best-friends-ad.mp4', poster: '/media/litter-jinko-best-friends-ad.jpg', title: 'Litter section tour', meta: '31s · real store, phone capture · ElevenLabs voice' },
  { src: '/media/dosti-cat-mix-ad.mp4', poster: '/media/dosti-cat-mix-ad.jpg', title: 'Dosti Cat Mix launch', meta: '30s · POV shopping · ElevenLabs voice' },
]

export const EXPERIENCE = [
  {
    when: 'Now',
    role: 'Backend & E-commerce Engineer',
    org: 'Cat Shoo · Riyadh',
    text: 'Own the store’s engineering and operations: Shopify theme, catalog automation via Admin GraphQL, courier routing, shipping integrations and AI-produced campaigns.',
  },
  {
    when: 'Ongoing',
    role: 'Founder & Lead Developer',
    org: 'Madar — booking SaaS',
    text: 'Designed and built a multi-tenant Laravel platform end-to-end: architecture, security hardening, Laravel 13 upgrade and CI.',
  },
  {
    when: 'Earlier',
    role: 'Backend Developer & System Analyst · Freelance',
    org: 'Companies and individual clients',
    text: 'Delivered web applications and APIs in PHP/Laravel and Node.js with responsive front-ends (Bootstrap, jQuery); analysed requirements and optimised systems for performance.',
  },
]

export const AI = [
  { title: 'Claude Code as a pair engineer', text: 'Plan, implement, review and test with an AI agent — I own the architecture and every line that ships.' },
  { title: 'Commerce automation', text: 'AI-driven workflows on top of the Shopify Admin API for catalog, SEO and order operations.' },
  { title: 'Media pipeline', text: 'Script → voice (ElevenLabs) → word timing (Whisper) → scenes (Remotion / React) → render.' },
]

export const STACK = [
  { group: 'Backend', items: ['PHP', 'Laravel', 'Node.js', 'REST APIs', 'Sanctum', 'PHPUnit'] },
  { group: 'Data', items: ['MySQL', 'PostgreSQL', 'Redis', 'MongoDB'] },
  { group: 'DevOps', items: ['Docker', 'GitHub Actions', 'Nginx', 'Linux', 'Cloudflare'] },
  { group: 'Commerce', items: ['Shopify Liquid', 'Admin GraphQL', 'Salla', 'Zid'] },
  { group: 'Frontend', items: ['React (familiar)', 'TypeScript', 'Tailwind', 'Vite'] },
  { group: 'AI', items: ['Claude Code', 'ElevenLabs', 'Whisper', 'Remotion'] },
]
