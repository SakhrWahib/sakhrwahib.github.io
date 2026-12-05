import { Fragment, lazy, Suspense, useEffect, useMemo, useState, type ReactNode, type PointerEvent } from 'react'
import {
  siBootstrap,
  siClaude,
  siCss,
  siDocker,
  siGit,
  siGithub,
  siGraphql,
  siHtml5,
  siJavascript,
  siJquery,
  siLaravel,
  siMongodb,
  siMysql,
  siNginx,
  siPhp,
  siPostgresql,
  siPostman,
  siReact,
  siRedis,
  siSass,
  siShopify,
  siSqlite,
  siTailwindcss,
  siWhatsapp,
  type SimpleIcon,
} from 'simple-icons'
import { CONTACT, CV_FILE, CERTS, EDUCATION, EXPERIENCE, LINKS, OFFERS, PROFILE, SKILLS, VIDEOS, WORK, type Work } from './data'

const Scene = lazy(() => import('./Scene'))

/* ---------------- helpers */

function useReveal(dep: unknown) {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]:not(.in)')
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [dep])
}

const spotMove = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div onPointerMove={spotMove} className={`spot glass rounded-3xl ${className}`}>
      {children}
    </div>
  )
}

function Section({ id, eyebrow, title, sub, children }: { id: string; eyebrow: string; title: ReactNode; sub?: string; children: ReactNode }) {
  return (
    <section id={id} className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-6 py-20 sm:py-24">
      <div className="mb-10 max-w-3xl" data-reveal>
        <p className="eyebrow mb-3">{eyebrow}</p>
        <h2 className="font-display text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl">{title}</h2>
        {sub ? <p className="mt-4 text-base leading-relaxed text-mute sm:text-lg">{sub}</p> : null}
      </div>
      {children}
    </section>
  )
}

const I = {
  download: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12m0 0-5-5m5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.82-.26.82-.57v-2c-3.34.72-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58A12 12 0 0 0 12 .3" />
    </svg>
  ),
  arrow: (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <path d="m5 12 4.5 4.5L19 7" />
    </svg>
  ),
  code: (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="m8 16-4-4 4-4M16 8l4 4-4 4" />
    </svg>
  ),
}

const OFFER_ICON: Record<string, ReactNode> = {
  backend: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
      <path d="M4.5 5.5v6c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-6M4.5 11.5v6c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-6" />
    </svg>
  ),
  'commerce-dev': (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16l-1.4 11.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8L4 7z" />
      <path d="M9 7V5.5a3 3 0 0 1 6 0V7M10 12l-2 2 2 2M14 12l2 2-2 2" />
    </svg>
  ),
  'commerce-ops': (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M3 17h2l1.5-9h11L19 17h2M6.5 8 8 4h8l1.5 4" />
      <circle cx="8" cy="19" r="1.6" />
      <circle cx="16" cy="19" r="1.6" />
      <path d="M10 12h4" />
    </svg>
  ),
}

/* ---------------- nav */

function Logo() {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="37" height="37" rx="11" fill="none" stroke="url(#lg)" strokeOpacity="0.45" />
      <path d="M27 13.5c-1.6-2-4-3-6.8-3-4 0-6.9 2.2-6.9 5.1 0 6.6 13.6 3.4 13.6 9.6 0 3-3 5.3-7 5.3-2.9 0-5.5-1.1-7.1-3.2" fill="none" stroke="url(#lg)" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  )
}

function Nav() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const links = [
    ['top', 'Home'],
    ['services', 'About'],
    ['experience', 'Experience'],
    ['work', 'Projects'],
    ['certificates', 'Certificates'],
  ]
  return (
    <header className={`fixed inset-x-0 top-0 z-50 px-4 transition-all duration-500 ${solid ? 'py-3' : 'py-5'}`}>
      <nav className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-2 transition-all duration-500 ${solid ? 'glass' : ''}`}>
        <a href="#top" className="flex items-center gap-3 font-display text-lg font-semibold tracking-tight whitespace-nowrap">
          <Logo />
          {PROFILE.name}
        </a>
        <div className="hidden items-center gap-1 text-sm text-slate-300 md:flex">
          {links.map(([id, label], i) => (
            <a key={id} href={`#${id}`} className={`relative rounded-xl px-4 py-2 transition hover:text-white ${i === 0 ? 'bg-blue-500/10 text-white ring-1 ring-blue-400/30' : ''}`}>
              {label}
              {i === 0 ? <span className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_8px_#22d3ee]" /> : null}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
        <a href={CV_FILE} download className="btn btn-primary !rounded-xl !px-4 !py-2 text-sm max-lg:!hidden">
          {I.download} CV
        </a>
        <a href="#contact" className="btn btn-ghost !rounded-xl !px-4 !py-2 text-sm">
          Contact
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7z" />
          </svg>
        </a>
        </div>
      </nav>
    </header>
  )
}

/* ---------------- hero */

type Tech = { name: string; hex: string; path?: string; text?: string }
const si = (i: SimpleIcon, name = i.title): Tech => ({ name, hex: i.hex, path: i.path })
const VSCODE =
  'M23.15 2.587 18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .326 8.74L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352zm-5.146 14.861L10.826 12l7.178-5.448v10.896z'
const STACK: { group: string; items: Tech[] }[] = [
  { group: 'Backend', items: [si(siPhp), si(siLaravel), { name: 'REST APIs', hex: '38bdf8', text: 'API' }, si(siNginx)] },
  { group: 'Frontend', items: [si(siReact), si(siJavascript), si(siHtml5, 'HTML'), si(siCss), si(siSass, 'SCSS'), si(siTailwindcss, 'Tailwind'), si(siBootstrap), si(siJquery)] },
  { group: 'Databases', items: [si(siMysql), si(siPostgresql), si(siSqlite), si(siMongodb), si(siRedis), si(siGraphql)] },
  { group: 'E-commerce', items: [si(siShopify), { name: 'Salla', hex: 'baf3e6', text: 'سلة' }, { name: 'Zid', hex: 'b38cff', text: 'zid' }] },
  { group: 'DevOps & Tools', items: [si(siDocker), si(siGit), si(siGithub), si(siPostman), { name: 'VS Code', hex: '23a9f2', path: VSCODE }] },
  { group: 'AI', items: [si(siClaude)] },
]
/** brand colours sit on a navy background: lift the dark ones toward white so every logo reads */
function lift(hex: string) {
  const n = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const lum = (0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]) / 255
  const k = Math.min(0.75, Math.max(0, (0.5 - lum) * 1.5))
  return `rgb(${n.map((c) => Math.round(c + (255 - c) * k)).join(' ')})`
}

function TechStack() {
  const set = (dup: boolean) => (
    <div className="stack-set" aria-hidden={dup || undefined}>
      {STACK.map((g) => (
        <Fragment key={g.group}>
          <span className="stack-group">{g.group}</span>
          {g.items.map((t) => (
            <div key={t.name} className="stack-item" style={{ ['--c' as string]: lift(t.hex) }}>
              <span className="stack-tile">
                {t.path ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={t.path} />
                  </svg>
                ) : (
                  <b className={t.text === 'zid' ? 'font-display' : ''}>{t.text}</b>
                )}
              </span>
              <span className="stack-name">{t.name}</span>
            </div>
          ))}
        </Fragment>
      ))}
    </div>
  )
  return (
    <div className="stack-marquee min-w-0 flex-1">
      <div className="stack-track">
        {set(false)}
        {set(true)}
      </div>
    </div>
  )
}

function Hero() {
  const d = (ms: number) => ({ ['--d' as string]: `${ms}ms` })
  const [lead, ...more] = PROFILE.summary.split(/(?<=\.)\s/)
  const rest = more.join(' ')
  return (
    <section id="top" className="relative z-10 flex min-h-[100svh] flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-0 z-[1] hidden bg-[linear-gradient(90deg,#020617_0%,rgb(2_6_23/0.8)_32%,rgb(2_6_23/0)_55%)] lg:block" />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pt-32 lg:static lg:pt-36">
        <div className="relative flex min-h-[calc(100svh-8rem)] flex-col lg:contents">
        <div className="relative z-10 max-w-xl lg:max-w-[560px]">
          <div style={d(1500)} className="hero-in mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-4 py-1.5 text-sm text-slate-200 backdrop-blur">
            <span aria-hidden="true">{'\u{1F44B}'}</span> Hello, I&apos;m
            <span className="pulse-dot ml-1 h-1.5 w-1.5 rounded-full bg-cyan" />
          </div>
          <h1 className="font-display font-bold tracking-[-0.035em]">
            <span style={d(1700)} className="cine sweep block bg-[linear-gradient(95deg,#ffffff_0%,#ffffff_45%,#60a5fa_75%,#22d3ee_100%)] bg-clip-text pb-1 text-[clamp(2.8rem,6.6vw,5rem)] leading-[1.02] text-transparent">
              {PROFILE.name}
            </span>
            <span style={d(1950)} className="cine mt-2 block text-[clamp(1.45rem,6.6vw,2.6rem)] lg:text-[clamp(1.7rem,3.6vw,2.6rem)] leading-[1.1] font-semibold">
              <span className="text-slate-300">Senior </span>
              <span className="gradient-text">Backend Developer</span>
            </span>
          </h1>
          <p style={d(2150)} className="hero-in mt-4 font-display text-[clamp(0.98rem,4.4vw,1.25rem)] font-medium text-slate-100">
            Laravel &amp; REST APIs <span className="text-blue-400">&bull;</span> Shopify · Salla · Zid
          </p>
          <p style={d(2300)} className="hero-in mt-4 max-w-lg lg:mt-5 leading-relaxed text-slate-400">
            {lead}
            <span className="hidden lg:inline xl:hidden"> {rest}</span>
          </p>
          <div style={d(2450)} className="hero-in mt-6 flex flex-wrap gap-2.5 sm:gap-3 lg:mt-8">
            <a href="#work" className="btn btn-primary !rounded-xl max-sm:!px-3.5 max-sm:!text-sm">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.1 2.1 0 0 0-2.9-.1zM12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2zM9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5" />
              </svg>
              Explore My Work <span className="contents max-[380px]:hidden">{I.arrow}</span>
            </a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost !rounded-xl max-sm:!px-3.5 max-sm:!text-sm">
              {I.linkedin} LinkedIn
            </a>
            <a href={CV_FILE} download className="btn btn-ghost !rounded-xl max-sm:!px-3.5 max-sm:!text-sm">
              {I.download} Download CV
            </a>
          </div>
        </div>
        <div aria-hidden="true" className="h-[320px] shrink-0 sm:h-[420px] lg:hidden" />
        <Suspense fallback={<div className="hero-scene" />}>
          <Scene />
        </Suspense>
        </div>

        <aside style={d(2600)} className="hero-in absolute top-[30%] right-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] z-10 hidden w-[290px] xl:block">
          <div className="glass rounded-2xl p-6 shadow-[0_0_40px_-12px_rgb(37_99_235/0.6)]">
            <div className="flex items-center gap-3">
              <img src="/media/sakhr.webp" alt="Sakhr Wahib" width={40} height={40} className="h-10 w-10 rounded-xl object-cover ring-1 ring-blue-400/40" />
              <h2 className="font-display text-lg font-semibold">About Me</h2>
            </div>
            <p className="mt-4 font-display text-[13px] font-semibold text-cyan-300">{PROFILE.bioTitle}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-300">{rest}</p>
          </div>
        </aside>

        <div className="hidden flex-1 lg:block" />

        <div className="relative z-10 mb-4 lg:hidden">
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <img src="/media/sakhr.webp" alt="Sakhr Wahib" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-xl object-cover ring-1 ring-blue-400/40" />
              <h2 className="font-display text-lg font-semibold">About Me</h2>
            </div>
            <p className="mt-4 font-display text-sm font-semibold text-cyan-300">{PROFILE.bioTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{rest}</p>
          </div>
        </div>

        <div style={d(2750)} className="hero-in relative z-10 mt-2 mb-8 lg:mt-6">
          <div className="glass flex flex-col gap-4 rounded-2xl px-5 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-7">
            <div className="shrink-0">
              <div className="font-display font-semibold">Tech Stack</div>
              <div className="text-xs text-mute">Technologies I work with</div>
            </div>
            <div className="hidden h-10 w-px bg-blue-400/20 sm:block" />
            <TechStack />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- services */

function Services() {
  return (
    <Section
      id="services"
      eyebrow="01 — What I do"
      title={
        <>
          Three ways I can help your company. <span className="gradient-text">One engineer.</span>
        </>
      }
      sub="Backend engineering, building stores, and running them — I've done all three in production, so I understand both the code and the business behind it."
    >
      <div className="grid gap-5 lg:grid-cols-3">
        {OFFERS.map((o, i) => (
          <div key={o.id} data-reveal style={{ ['--d' as string]: `${i * 80}ms` }}>
            <Card className="flex h-full flex-col p-7">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-cyan/20 to-violet/25 text-cyan ring-1 ring-white/10">{OFFER_ICON[o.id]}</span>
                <span className="font-mono text-[11px] tracking-[0.14em] text-gold uppercase">{o.tag}</span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-semibold">{o.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">{o.lead}</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
                {o.points.map((p) => (
                  <li key={p} className="flex gap-2.5">
                    <span className="text-cyan">{I.check}</span>
                    {p}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        ))}
      </div>
      <p data-reveal className="mt-6 text-center text-sm text-mute">
        Also: modern websites in <span className="text-white">React &amp; TypeScript</span> — like this one.
      </p>
    </Section>
  )
}

/* ---------------- work */

const KINDS = ['All', 'Backend', 'E-commerce', 'Web'] as const
type Kind = (typeof KINDS)[number]

function MadarArt() {
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,rgb(125_211_252/0.25),transparent_55%),linear-gradient(135deg,#0d1030,#160f2e)]">
      <div className="absolute aspect-square h-[70%] rounded-full border border-cyan/30" />
      <div className="absolute aspect-[2.6] h-[46%] -rotate-[22deg] rounded-[50%] border border-violet/50" />
      <div className="absolute aspect-square h-[92%] rounded-full border border-dashed border-white/10" />
      <div className="relative text-center">
        <div className="font-display text-5xl font-semibold">مَدار</div>
        <div className="mt-2 font-mono text-[10px] tracking-[0.3em] text-cyan">EVERY BUSINESS IN ONE ORBIT</div>
      </div>
    </div>
  )
}

function WorkCard({ w }: { w: Work }) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-ink-2">
        {w.img ? (
          <img src={w.img} alt={w.title} loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.04]" />
        ) : (
          <MadarArt />
        )}
        <span className="absolute top-3 left-3 rounded-full bg-ink/80 px-3 py-1 font-mono text-[10px] tracking-widest text-cyan uppercase ring-1 ring-white/10 backdrop-blur">{w.kind}</span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[11px] tracking-wider text-gold uppercase">{w.role}</p>
        <h3 className="mt-2 font-display text-lg leading-snug font-semibold">{w.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-mute">{w.text}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {w.stack.map((s) => (
            <span key={s} className="rounded-md bg-white/[0.04] px-2 py-1 font-mono text-[11px] text-slate-300 ring-1 ring-white/[0.06]">
              {s}
            </span>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {w.live ? (
            <a href={w.live} target="_blank" rel="noreferrer" className="btn btn-primary !px-4 !py-2 text-xs">
              Live site {I.arrow}
            </a>
          ) : null}
          {w.code ? (
            <a href={w.code} target="_blank" rel="noreferrer" className="btn btn-ghost !px-4 !py-2 text-xs">
              {I.code} Source
            </a>
          ) : null}
          {w.soon ? <span className="rounded-full border border-dashed border-white/20 px-4 py-2 text-xs text-mute">Live demo — link coming soon</span> : null}
        </div>
      </div>
    </Card>
  )
}

function WorkSection({ kind, setKind }: { kind: Kind; setKind: (k: Kind) => void }) {
  const list = useMemo(() => (kind === 'All' ? WORK : WORK.filter((w) => w.kind === kind)), [kind])
  return (
    <Section
      id="work"
      eyebrow="02 — Selected work"
      title={
        <>
          Real projects, <span className="gradient-text">live links.</span>
        </>
      }
      sub="Systems, stores and websites I built for companies and clients — open them and see for yourself."
    >
      <div data-reveal className="mb-8 inline-flex flex-wrap gap-1 rounded-full bg-white/[0.04] p-1 ring-1 ring-white/[0.07]">
        {KINDS.map((k) => (
          <button
            key={k}
            onClick={() => setKind(k)}
            className={`rounded-full px-4 py-2 text-sm transition ${kind === k ? 'bg-gradient-to-r from-cyan to-violet font-semibold text-ink' : 'text-mute hover:text-white'}`}
          >
            {k}
            <span className="ml-1.5 opacity-60">{k === 'All' ? WORK.length : WORK.filter((w) => w.kind === k).length}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((w, i) => (
          <div key={w.title} data-reveal style={{ ['--d' as string]: `${(i % 3) * 70}ms` }}>
            <WorkCard w={w} />
          </div>
        ))}
      </div>

      {kind === 'All' || kind === 'E-commerce' ? (
        <div data-reveal className="mt-10">
          <Card className="grid items-center gap-8 p-7 md:grid-cols-[1fr_auto]">
            <div>
              <p className="font-mono text-[11px] tracking-wider text-gold uppercase">Store marketing · built in code</p>
              <h3 className="mt-2 font-display text-2xl font-semibold">AI video ads for Cat Shoo</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-mute">
                Vertical ads made from the real store: scenes in React (Remotion), Saudi voice-over generated with ElevenLabs, word-timed captions with Whisper.
              </p>
            </div>
            <div className="flex gap-3">
              {VIDEOS.map((v) => (
                <figure key={v.src} className="w-[150px] sm:w-[170px]">
                  <video className="aspect-[9/16] w-full rounded-2xl bg-black object-cover ring-1 ring-white/10" src={v.src} poster={v.poster} preload="none" controls playsInline />
                  <figcaption className="mt-2 text-center font-mono text-[10px] text-mute">{v.title}</figcaption>
                </figure>
              ))}
            </div>
          </Card>
        </div>
      ) : null}
    </Section>
  )
}

/* ---------------- experience + education */

function ExperienceSection() {
  return (
    <Section id="experience" eyebrow="03 — Experience & education" title="Where I’ve built and what I studied.">
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <ol className="relative ml-2 border-l border-white/10">
          {EXPERIENCE.map((e, i) => (
            <li key={e.role} data-reveal style={{ ['--d' as string]: `${i * 80}ms` }} className="relative mb-5 pl-7 last:mb-0">
              <span className={`absolute top-6 -left-[7px] h-3.5 w-3.5 rounded-full ring-4 ring-ink ${e.current ? 'pulse-dot bg-emerald-400' : 'bg-violet'}`} />
              <Card className="p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold">{e.role}</h3>
                  <span className="font-mono text-[11px] tracking-widest text-gold">{e.when.toUpperCase()}</span>
                </div>
                <p className="mt-1 text-sm text-cyan">{e.org}</p>
                <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-mute">
                  {e.points.map((pt) => (
                    <li key={pt} className="flex gap-2.5">
                      <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-cyan/70" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </li>
          ))}
        </ol>
        <div className="space-y-5">
          {EDUCATION.map((ed, i) => (
            <div key={ed.title} data-reveal style={{ ['--d' as string]: `${i * 80}ms` }}>
              <Card className="p-6">
                <div className="flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-gold/30 to-violet/20 text-gold ring-1 ring-white/10">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M2 9l10-5 10 5-10 5-10-5z" />
                      <path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
                    </svg>
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold">{ed.title}</h3>
                    <p className="mt-1 text-sm text-mute">{ed.org}</p>
                    <p className="mt-1 font-mono text-xs text-gold">{ed.year}</p>
                  </div>
                </div>
              </Card>
            </div>
          ))}
          <div data-reveal>
            <Card className="p-6">
              <p className="eyebrow mb-4">Skills</p>
              <div className="space-y-3">
                {SKILLS.map((g) => (
                  <div key={g.group} className="flex gap-3 text-sm">
                    <span className="w-24 shrink-0 text-mute">{g.group}</span>
                    <span className="text-slate-200">{g.items.join(' · ')}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Section>
  )
}

/* ---------------- certificates */

function Certificates({ open }: { open: (src: string, title: string) => void }) {
  const groups = ['Laravel', 'Engineering', 'Frontend'] as const
  return (
    <Section
      id="certificates"
      eyebrow="04 — Certificates"
      title={
        <>
          Always learning. <span className="gradient-text">Verified.</span>
        </>
      }
      sub="IBM, Infosec (Coursera), Udemy and more — click any certificate to view it."
    >
      <div className="space-y-8">
        {groups.map((g) => (
          <div key={g}>
            <p data-reveal className="mb-3 font-mono text-xs tracking-[0.2em] text-mute uppercase">
              {g}
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CERTS.filter((c) => c.group === g).map((c, i) => (
                <button key={c.title} data-reveal style={{ ['--d' as string]: `${(i % 3) * 60}ms` }} onClick={() => open(c.img, c.title)} className="min-w-0 text-left">
                  <Card className="flex items-center gap-4 p-3 pr-5 transition hover:-translate-y-0.5">
                    <img src={c.img} alt="" loading="lazy" decoding="async" className="h-14 w-20 shrink-0 rounded-lg bg-white object-cover object-top ring-1 ring-white/10" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">{c.title}</div>
                      <div className="mt-0.5 text-xs text-mute">
                        {c.org}
                        {c.year ? ` · ${c.year}` : ''}
                      </div>
                    </div>
                  </Card>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}

function Lightbox({ item, close }: { item: { src: string; title: string } | null; close: () => void }) {
  useEffect(() => {
    if (!item) return
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [item, close])
  if (!item) return null
  return (
    <div role="dialog" aria-modal="true" aria-label={item.title} onClick={close} className="fixed inset-0 z-[100] grid place-items-center bg-black/80 p-4 backdrop-blur-sm">
      <figure className="max-h-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <img src={item.src} alt={item.title} className="max-h-[80vh] w-auto rounded-2xl bg-white shadow-2xl" />
        <figcaption className="mt-3 flex items-center justify-between gap-4 text-sm text-slate-200">
          {item.title}
          <button onClick={close} className="btn btn-ghost !px-4 !py-1.5 text-xs">
            Close
          </button>
        </figcaption>
      </figure>
    </div>
  )
}

/* ---------------- contact */

function Contact() {
  return (
    <section id="contact" className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-6 pt-10 pb-20">
      <div data-reveal>
        <Card className="overflow-hidden px-5 py-10 text-center sm:p-14">
          <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-violet/20 blur-3xl" />
          <p className="eyebrow">Let&apos;s work together</p>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            Backend · E-commerce · <span className="gradient-text">Store operations</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-mute">Open to full-time roles in Riyadh and remote. Reach me directly by phone, WhatsApp or email.</p>
          <div className="mx-auto mt-9 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CONTACT.map((c) => (
              <a
                key={c.kind}
                href={c.href}
                target={c.kind === 'whatsapp' ? '_blank' : undefined}
                rel={c.kind === 'whatsapp' ? 'noreferrer' : undefined}
                className={`group flex min-w-0 items-center gap-3 rounded-2xl border ${c.kind === 'email' ? 'sm:col-span-2 lg:col-span-1' : ''} border-blue-400/20 bg-blue-500/[0.06] p-4 text-left transition hover:-translate-y-0.5 hover:border-cyan/50 hover:bg-blue-500/10`}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan/25 to-violet/20 text-cyan ring-1 ring-cyan/30">
                  {c.kind === 'whatsapp' ? (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                      <path d={siWhatsapp.path} />
                    </svg>
                  ) : c.kind === 'call' ? (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-10 6L2 7" />
                    </svg>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-mute">{c.label}</span>
                  <span className={`block font-medium text-slate-100 group-hover:text-white ${c.kind === 'email' ? 'text-[14px] break-all' : 'whitespace-nowrap'}`} dir="ltr">
                    {c.value}
                  </span>
                </span>
              </a>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={CV_FILE} download className="btn btn-primary">
              {I.download} Download CV (PDF)
            </a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="btn btn-primary">
              {I.linkedin} Message me on LinkedIn
            </a>
            <a href={LINKS.github} target="_blank" rel="noreferrer" className="btn btn-ghost">
              {I.github} github.com/SakhrWahib
            </a>
          </div>
        </Card>
      </div>
      <footer className="mt-10 flex flex-col items-center justify-between gap-3 text-xs text-mute sm:flex-row">
        <span>© {new Date().getFullYear()} Sakhr Wahib · Riyadh</span>
        <span className="font-mono">Built with React · TypeScript · Tailwind · Vite</span>
      </footer>
    </section>
  )
}

export default function App() {
  const [kind, setKind] = useState<Kind>('All')
  const [box, setBox] = useState<{ src: string; title: string } | null>(null)
  useReveal(kind)
  return (
    <>
      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="gridlines" aria-hidden="true" />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <Services />
        <WorkSection kind={kind} setKind={setKind} />
        <ExperienceSection />
        <Certificates open={(src, title) => setBox({ src, title })} />
        <Contact />
      </main>
      <Lightbox item={box} close={() => setBox(null)} />
    </>
  )
}
