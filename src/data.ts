export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/sakhr-wahib-ali/',
  github: 'https://github.com/SakhrWahib',
  store: 'https://catshoop1.com',
}

/** ATS-friendly CV, generated in the brain (files/documents/cv) and copied to public/ */
export const CV_FILE = '/Sakhr-Wahib-Ali-Backend-Developer-CV.pdf'

export const CONTACT = [
  { kind: 'call', label: 'Call', value: '+966 55 164 8808', href: 'tel:+966551648808' },
  { kind: 'whatsapp', label: 'WhatsApp', value: '+966 55 867 0062', href: 'https://wa.me/966558670062' },
  { kind: 'email', label: 'Email', value: 'sakhrwahibali@gmail.com', href: 'mailto:sakhrwahibali@gmail.com' },
] as const

export const PROFILE = {
  name: 'Sakhr Wahib',
  title: 'Senior Backend Developer',
  focus: 'E-commerce Systems',
  location: 'Riyadh, Saudi Arabia',
  bioTitle: 'Backend Developer | Laravel & E-commerce Systems',
  summary:
    'Backend Developer with 4 years of experience building Laravel applications, REST APIs, and scalable web systems. Hands-on experience developing, integrating, and managing real e-commerce stores using Shopify, Salla, and Zid. Combining backend engineering expertise with practical e-commerce operations to build reliable technical solutions that support business growth.',
  facts: [
    { k: 'Experience', v: '4+ years' },
    { k: 'Core', v: 'PHP · Laravel · REST APIs' },
    { k: 'Commerce', v: 'Shopify · Salla · Zid' },
    { k: 'Degree', v: 'B.Sc. Computer Information Systems' },
  ],
}

/** The three clear offers — what a company gets when it hires me */
export const OFFERS = [
  {
    id: 'backend',
    tag: 'For software companies',
    title: 'Backend Development',
    lead: 'Laravel systems and APIs that are secure, tested and ready to scale.',
    points: [
      'REST APIs, authentication & roles (Sanctum, multi-auth)',
      'Database design — MySQL, PostgreSQL, Redis',
      'Real-time features — WebSockets, Pusher, Echo',
      'Security hardening, code reviews, CI/CD with GitHub Actions',
      'System analysis: requirements → architecture → delivery',
    ],
  },
  {
    id: 'commerce-dev',
    tag: 'For e-commerce companies & agencies',
    title: 'E-commerce Development',
    lead: 'I build and customise the store itself — not just the products in it.',
    points: [
      'Theme development & customisation (Shopify Liquid, Salla, Zid)',
      'Custom features, landing pages and conversion-focused product pages',
      'Integrations: payment gateways (Paymob, Tabby, Tamara), shipping carriers, apps & APIs',
      'Catalog automation through the Shopify Admin GraphQL API',
      'Multi-vendor marketplaces and booking systems on Laravel',
    ],
  },
  {
    id: 'commerce-ops',
    tag: 'For brands & store owners',
    title: 'Store Management, end-to-end',
    lead: 'I run a live store day to day — from listing a product to the order reaching the customer.',
    points: [
      'Product listing, pricing, inventory, SEO and offers',
      'Order handling, shipping companies and tracking',
      'Courier route planning for same-day delivery in Riyadh',
      'Marketing campaigns, discount codes and results tracking',
      'AI-produced video ads (Remotion + ElevenLabs voice-over)',
    ],
  },
]

export type Work = {
  title: string
  kind: 'Backend' | 'E-commerce' | 'Web'
  role: string
  text: string
  stack: string[]
  img?: string
  live?: string
  code?: string
  soon?: boolean
  featured?: boolean
}

export const WORK: Work[] = [
  {
    title: 'Madar — Booking & Operations SaaS',
    kind: 'Backend',
    role: 'Founder · Lead developer',
    text: 'Multi-tenant platform for salons, clinics, car washes and groomers: online booking, payments, scheduling, invoicing. Upgraded to Laravel 13, security-hardened, CI on every push.',
    stack: ['Laravel 13', 'PHP 8.3', 'MySQL', 'Sanctum', 'GitHub Actions'],
    soon: true,
    featured: true,
  },
  {
    title: 'Cat Shoo — Live pet-supplies store',
    kind: 'E-commerce',
    role: 'Store developer & operations',
    text: 'I run the store on Shopify: theme changes, catalog & SEO via the Admin API, local couriers and national shipping, campaigns and AI video ads.',
    stack: ['Shopify', 'Liquid', 'Admin GraphQL', 'Remotion', 'ElevenLabs'],
    img: '/media/work/catshoo-store.webp',
    live: 'https://catshoop1.com',
    featured: true,
  },
  {
    title: 'Cat Shoop Grooming — Booking system',
    kind: 'Backend',
    role: 'Backend developer',
    text: 'Booking website for a mobile pet-grooming service in Riyadh: services, appointments and customer requests in Arabic.',
    stack: ['Laravel', 'MySQL', 'Booking engine'],
    img: '/media/work/catshoop-grooming.webp',
    live: 'https://www.catshoopgrooming.com/',
    featured: true,
  },
  {
    title: 'Al-Ehsan Store — Multi-vendor marketplace',
    kind: 'E-commerce',
    role: 'Developer',
    text: 'Online marketplace with vendor stores, featured products, offers and checkout in SAR.',
    stack: ['Laravel', 'Marketplace', 'Payments'],
    img: '/media/work/alehsan-store.webp',
    live: 'https://www.alehsanstore.com/',
  },
  {
    title: 'Reach Academy — E-learning platform',
    kind: 'Web',
    role: 'Developer',
    text: 'Course platform with categories, instructors, enrolment and student accounts.',
    stack: ['Laravel', 'LMS'],
    img: '/media/work/reach-academy.webp',
    live: 'https://academy.reach369.com/',
  },
  {
    title: 'Eton Institute — Language institute',
    kind: 'Web',
    role: 'Developer',
    text: 'Bilingual site and course catalog for a language institute: English, Chinese, translation and international licences.',
    stack: ['Laravel', 'Courses', 'Arabic / English'],
    img: '/media/work/eton-institute.webp',
    live: 'https://www.etonyemen.com/',
  },
  {
    title: 'Al-Amjad International Schools',
    kind: 'Web',
    role: 'Developer',
    text: 'School website with news, announcements, activities and media.',
    stack: ['CMS', 'News', 'Media'],
    img: '/media/work/alamjad-schools.webp',
    live: 'https://alamjad.edu.ye/',
  },
  {
    title: 'SmartHR — HR & projects system',
    kind: 'Backend',
    role: 'Developer',
    text: 'Company dashboard: employees, clients, projects, tasks, leads, payroll and revenue reports.',
    stack: ['Laravel', 'Blade', 'MySQL'],
    img: '/media/work/smarthr.webp',
    code: 'https://github.com/SakhrWahib/Laravel-Smarthr',
  },
  {
    title: 'School Management System',
    kind: 'Backend',
    role: 'Developer',
    text: 'Admin, teacher and student dashboards: users, departments, subjects, invoices and statistics.',
    stack: ['Laravel', 'MySQL', 'Roles'],
    img: '/media/work/school-system.webp',
    code: 'https://github.com/SakhrWahib/school_system',
  },
  {
    title: 'DentCare — Clinic appointments',
    kind: 'Web',
    role: 'Developer',
    text: 'Dental clinic website with online appointment booking, in Arabic.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    img: '/media/work/dentcare.webp',
    code: 'https://github.com/SakhrWahib/Appointment_DentCare',
  },
]

/** Same roles and dates as the ATS CV (brain: files/documents/cv/gen-cv.js) — keep LinkedIn in sync */
export const EXPERIENCE = [
  {
    when: 'Aug 2025 – Present',
    role: 'Backend & E-commerce Engineer',
    org: 'Cat Shoo · Riyadh · Full-time',
    current: true,
    points: [
      'Own the full technical side of a live Shopify store processing 140+ orders a day',
      'Automate 5,000+ products and 320+ collections through the Admin GraphQL API',
      'Payments (Paymob, Tabby, Tamara, COD), national carriers and same-day routing for 9 couriers',
      'Ran the brand’s Salla and Zid stores before consolidating on Shopify',
    ],
  },
  {
    when: 'Jul 2026 – Present',
    role: 'Founder & Lead Backend Developer',
    org: 'Madar — multi-tenant booking SaaS · Side project',
    current: true,
    points: [
      'Multi-tenant Laravel 13 platform: booking, payments, subscriptions, ZATCA Phase 2 invoicing',
      'Tenant isolation verified against 127 cross-tenant attack attempts — zero leaks',
      '248 PHPUnit tests + 189 E2E checks in GitHub Actions CI on every push',
    ],
  },
  {
    when: 'Aug 2024 – Jul 2025',
    role: 'Senior Back End Developer',
    org: 'Control Panel Information Technology · Riyadh · On-site',
    points: [
      'Built scalable backend systems and admin control panels for company clients in PHP & Laravel',
      'REST APIs for web and mobile front ends, with authentication and role-based access',
      'Database design, query optimisation and code reviews for performance and security',
    ],
  },
  {
    when: '2022 – Jul 2024',
    role: 'Backend Developer & System Analyst',
    org: 'Freelance · Saudi Arabia & Yemen clients',
    points: [
      'Al-Ehsan multi-vendor marketplace, Reach Academy LMS and the Cat Shoop Grooming booking site',
      'SmartHR and School Management systems with role-based dashboards',
      'Requirements → system analysis → database design → delivery',
    ],
  },
  {
    when: '2022 – 2024',
    role: 'Web Development Instructor · Part-time',
    org: 'New Horizons Computer Learning Centers',
    points: ['Trained 50+ students in PHP, MySQL, JavaScript, HTML & CSS'],
  },
]

export const EDUCATION = [
  { title: 'B.Sc. Computer Information Systems', org: 'University of Azal for Science & Technology · Very Good', year: '2023', img: '/media/certs/azal-bachelor.webp' },
  { title: 'Web Design Diploma', org: 'New Horizons · 110 hours · Very Good', year: '2021' },
]

export type Cert = { title: string; org: string; year: string; img: string; group: 'Laravel' | 'Engineering' | 'Frontend' }

export const CERTS: Cert[] = [
  { title: 'Laravel Additional Security', org: 'Infosec · Coursera', year: '2025', img: '/media/certs/infosec-laravel-security.webp', group: 'Laravel' },
  { title: 'Laravel Multi Authentication & Authorization', org: 'Udemy', year: '2024', img: '/media/certs/udemy-laravel-auth.webp', group: 'Laravel' },
  { title: 'Laravel Real-time: Pusher, WebSockets, Echo', org: 'Udemy', year: '2024', img: '/media/certs/udemy-laravel-realtime.webp', group: 'Laravel' },
  { title: 'Laravel RESTful APIs', org: 'Udemy', year: '2024', img: '/media/certs/udemy-laravel-rest.webp', group: 'Laravel' },
  { title: 'Laravel — Level 2 (21.5 h)', org: 'Udemy', year: '2025', img: '/media/certs/udemy-laravel-l2.webp', group: 'Laravel' },
  { title: 'Laravel 8 from Scratch', org: 'KorsatCode', year: '2024', img: '/media/certs/korsat-laravel8.webp', group: 'Laravel' },
  { title: 'Introduction to DevOps', org: 'IBM · Coursera', year: '2025', img: '/media/certs/ibm-devops.webp', group: 'Engineering' },
  { title: 'Introduction to Software Engineering', org: 'IBM · Coursera', year: '2025', img: '/media/certs/ibm-software-eng.webp', group: 'Engineering' },
  { title: 'Agile Development and Scrum', org: 'IBM · Coursera', year: '2025', img: '/media/certs/ibm-agile.webp', group: 'Engineering' },
  { title: 'System Analysis', org: 'KorsatCode', year: '2024', img: '/media/certs/korsat-system-analysis.webp', group: 'Engineering' },
  { title: 'The Complete React Guide (48 h)', org: 'Udemy', year: '2024', img: '/media/certs/udemy-react.webp', group: 'Frontend' },
  { title: 'Python', org: 'Sana’a University training centre', year: '', img: '/media/certs/python-sanaa.webp', group: 'Engineering' },
]

export const SKILLS = [
  { group: 'Backend', items: ['PHP 8', 'Laravel', 'REST APIs', 'Sanctum', 'RBAC', 'WebSockets', 'PHPUnit', 'Multi-tenant SaaS'] },
  { group: 'Databases', items: ['MySQL', 'PostgreSQL', 'SQLite', 'MongoDB', 'Redis', 'GraphQL'] },
  { group: 'E-commerce', items: ['Shopify (Liquid, Admin GraphQL, Storefront API)', 'Salla', 'Zid', 'Paymob · Tabby · Tamara', 'Shipping & couriers'] },
  { group: 'DevOps & Tools', items: ['Docker', 'Git', 'GitHub Actions', 'Postman', 'VS Code', 'Nginx', 'Linux'] },
  { group: 'Frontend', items: ['React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'SCSS', 'Tailwind', 'Bootstrap', 'jQuery'] },
  { group: 'AI tooling', items: ['Claude Code', 'ElevenLabs', 'Whisper', 'Remotion'] },
]

export const VIDEOS = [
  { src: '/media/litter-jinko-best-friends-ad.mp4', poster: '/media/litter-jinko-best-friends-ad.jpg', title: 'Litter section tour · 31s' },
  { src: '/media/dosti-cat-mix-ad.mp4', poster: '/media/dosti-cat-mix-ad.jpg', title: 'Dosti Cat Mix launch · 30s' },
]
