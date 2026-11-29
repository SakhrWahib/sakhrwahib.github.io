import { lazy, Suspense, useEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react'
import { AI, COMMERCE, EXPERIENCE, LINKS, MADAR, STACK, STATS, VIDEOS } from './data'

const Scene = lazy(() => import('./Scene'))

/* ---------------- helpers */

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/** mount the 3D scene after first paint so text is interactive immediately */
function useIdle(delay = 120) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const go = () => setReady(true)
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 900 })
    else setTimeout(go, delay)
  }, [delay])
  return ready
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

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: ReactNode; sub?: string }) {
  return (
    <div className="mb-12 max-w-3xl" data-reveal>
      <p className="eyebrow mb-4">{eyebrow}</p>
      <h2 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{title}</h2>
      {sub ? <p className="mt-5 text-lg leading-relaxed text-mute">{sub}</p> : null}
    </div>
  )
}

const Icon = {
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
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  ),
}

/* ---------------- terminal */

const LINES = [
  { p: '$', t: 'whoami' },
  { p: '>', t: 'sakhr — senior backend developer · e-commerce systems' },
  { p: '$', t: 'php artisan madar:status' },
  { p: '>', t: 'tenants ✓  bookings ✓  invoices ✓  ci: passing' },
  { p: '$', t: 'shopify store:sync --catalog --seo' },
  { p: '>', t: 'catalog synced · storefront live · couriers routed' },
]

function Terminal() {
  const [shown, setShown] = useState(0)
  const [chars, setChars] = useState(0)
  useEffect(() => {
    if (shown >= LINES.length) return
    const line = LINES[shown].t
    const fast = LINES[shown].p === '>'
    const id = setTimeout(
      () => {
        if (chars < line.length) setChars(fast ? line.length : chars + 1)
        else {
          setShown(shown + 1)
          setChars(0)
        }
      },
      chars < line.length ? (fast ? 260 : 38) : 360,
    )
    return () => clearTimeout(id)
  }, [shown, chars])

  return (
    <div className="glass w-full overflow-hidden rounded-2xl shadow-[0_30px_80px_-30px_rgb(125_211_252/0.35)]">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-xs text-mute">~/sakhr — zsh</span>
      </div>
      <pre className="min-h-[13.5rem] p-5 font-mono text-[13px] leading-7 whitespace-pre-wrap">
        {LINES.slice(0, shown + 1).map((l, i) => {
          const text = i < shown ? l.t : l.t.slice(0, chars)
          return (
            <div key={i} className={l.p === '>' ? 'text-emerald-300/90' : 'text-slate-200'}>
              <span className={l.p === '$' ? 'text-violet' : 'text-cyan'}>{l.p} </span>
              {text}
              {i === shown && shown < LINES.length ? <span className="caret ml-0.5" /> : null}
            </div>
          )
        })}
        {shown >= LINES.length ? (
          <div>
            <span className="text-violet">$ </span>
            <span className="caret" />
          </div>
        ) : null}
      </pre>
    </div>
  )
}

/* ---------------- sections */

function Nav() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${solid ? 'py-3' : 'py-5'}`}>
      <nav className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5 transition-all duration-500 ${solid ? 'glass' : ''}`}>
        <a href="#top" className="flex items-center gap-3 font-display text-lg font-semibold tracking-tight">
          <span className="relative grid h-8 w-8 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10">
            <span className="absolute h-5 w-5 rounded-full border-2 border-cyan/80" />
            <span className="absolute h-2 w-7 -rotate-[25deg] rounded-full border border-violet/80" />
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          </span>
          Sakhr<span className="text-mute">.dev</span>
        </a>
        <div className="hidden items-center gap-8 text-sm text-mute md:flex">
          <a className="transition hover:text-white" href="#madar">Madar</a>
          <a className="transition hover:text-white" href="#commerce">Commerce</a>
          <a className="transition hover:text-white" href="#ai">AI</a>
          <a className="transition hover:text-white" href="#stack">Stack</a>
        </div>
        <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost !px-4 !py-2 text-sm">
          {Icon.linkedin}
          <span className="hidden sm:inline">LinkedIn</span>
        </a>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-center px-6 pt-28 pb-16">
      <div className="max-w-3xl">
        <div className="hero-in mb-8 inline-flex items-center gap-3 rounded-full border border-line bg-white/[0.03] px-4 py-2 text-sm text-mute backdrop-blur">
          <span className="pulse-dot h-2 w-2 rounded-full bg-emerald-400" />
          Open to senior roles · Riyadh, Saudi Arabia
        </div>
        <h1 style={{ ['--d' as string]: '80ms' }} className="hero-in font-display text-[clamp(2.8rem,8vw,6.2rem)] leading-[0.95] font-semibold tracking-[-0.04em]">
          Senior Backend
          <br />
          Developer
          <span className="block text-[0.5em] leading-[1.25] tracking-[-0.02em]">
            <span className="text-mute">· </span>
            <span className="gradient-text">E-commerce Systems</span>
          </span>
        </h1>
        <p style={{ ['--d' as string]: '160ms' }} className="hero-in mt-8 max-w-2xl text-lg leading-relaxed text-mute sm:text-xl">
          I build <span className="text-white">Laravel backends</span> and run <span className="text-white">real e-commerce systems</span> — from a
          multi-tenant SaaS to live stores on Shopify, Salla and Zid — engineered fast and carefully with AI.
        </p>
        <div style={{ ['--d' as string]: '240ms' }} className="hero-in mt-10 flex flex-wrap gap-3">
          <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="btn btn-primary">
            {Icon.linkedin} Connect on LinkedIn
          </a>
          <a href="#madar" className="btn btn-ghost">
            Explore Madar {Icon.arrow}
          </a>
          <a href={LINKS.github} target="_blank" rel="noreferrer" className="btn btn-ghost">
            {Icon.github} GitHub
          </a>
        </div>
      </div>

      <div className="mt-16 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-end">
        <div className="hero-in" style={{ ['--d' as string]: '320ms' }}>
          <Terminal />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {STATS.map((s, i) => (
            <div key={s.label} className="hero-in" style={{ ['--d' as string]: `${380 + i * 70}ms` }}>
              <Card className="p-5">
                <div className="font-display text-4xl font-semibold tracking-tight">
                  <span className="gradient-text">{s.value}</span>
                </div>
                <div className="mt-1 text-sm text-mute">{s.label}</div>
              </Card>
            </div>
          ))}
        </div>
      </div>

      <a href="#stackline" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-[0.3em] text-mute sm:flex">
        SCROLL
        <span className="h-10 w-px animate-pulse bg-gradient-to-b from-cyan to-transparent" />
      </a>
    </section>
  )
}

function Marquee() {
  const items = ['Laravel', 'PHP 8.3', 'MySQL', 'Redis', 'Docker', 'GitHub Actions', 'Shopify', 'Salla', 'Zid', 'React', 'TypeScript', 'Claude Code', 'ElevenLabs', 'Remotion']
  return (
    <div id="stackline" className="marquee relative z-10 overflow-hidden border-y border-line bg-ink/40 py-5 backdrop-blur">
      <div className="marquee-track flex w-max gap-12 font-display text-xl text-mute">
        {[...items, ...items].map((t, i) => (
          <span key={i} className="flex items-center gap-12 whitespace-nowrap">
            {t}
            <span className="text-violet/60">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function OrbitFlow() {
  const R = 42 // % radius
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
      <div className="absolute inset-[8%] rounded-full border border-dashed border-white/10" />
      <div className="absolute inset-[22%] rounded-full border border-white/5" />
      <div className="absolute inset-[34%] grid place-items-center rounded-full bg-gradient-to-br from-cyan/20 to-violet/25 text-center shadow-[0_0_80px_rgb(125_211_252/0.35)] ring-1 ring-white/15 backdrop-blur">
        <div>
          <div className="font-display text-3xl font-semibold">{MADAR.arabic}</div>
          <div className="mt-1 font-mono text-[10px] tracking-[0.25em] text-cyan">MULTI-TENANT CORE</div>
        </div>
      </div>
      <div className="orbit absolute inset-0">
        {MADAR.flow.map((step, i) => {
          const a = (i / MADAR.flow.length) * Math.PI * 2 - Math.PI / 2
          return (
            <div key={step} className="absolute" style={{ left: `${50 + Math.cos(a) * R}%`, top: `${50 + Math.sin(a) * R}%`, transform: 'translate(-50%,-50%)' }}>
              <div className="orbit-item">
                <div className={`glass rounded-full px-4 py-2 font-mono text-xs tracking-widest ${i < 3 ? 'text-cyan' : 'text-gold'}`}>{step.toUpperCase()}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Madar() {
  return (
    <section id="madar" className="relative z-10 mx-auto max-w-6xl px-6 py-32">
      <SectionHead
        eyebrow="01 — Flagship SaaS · built by me"
        title={
          <>
            {MADAR.name} <span className="text-mute">—</span> <span className="gradient-text">{MADAR.tagline}</span>
          </>
        }
        sub={MADAR.summary}
      />
      <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div data-reveal>
          <OrbitFlow />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {MADAR.highlights.map((h, i) => (
            <div key={h.title} data-reveal style={{ ['--d' as string]: `${i * 60}ms` }}>
              <Card className="h-full p-6">
                <h3 className="font-display text-lg font-semibold">{h.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mute">{h.text}</p>
              </Card>
            </div>
          ))}
        </div>
      </div>
      <div data-reveal className="mt-10 flex flex-wrap items-center gap-2">
        {MADAR.stack.map((s) => (
          <span key={s} className="rounded-full border border-line bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-slate-300">
            {s}
          </span>
        ))}
        <span className="ml-auto font-mono text-xs text-mute">Private repository · live demo on request</span>
      </div>
    </section>
  )
}

function Commerce() {
  return (
    <section id="commerce" className="relative z-10 mx-auto max-w-6xl px-6 py-32">
      <SectionHead
        eyebrow="02 — E-commerce Systems"
        title={
          <>
            I don&apos;t just build stores.
            <br />
            <span className="gradient-text">I run one in production.</span>
          </>
        }
        sub={COMMERCE.summary}
      />

      <div data-reveal>
        <Card className="mb-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="eyebrow !text-gold">Live case study</p>
              <h3 className="mt-2 font-display text-3xl font-semibold">{COMMERCE.store}</h3>
              <p className="mt-1 text-mute">Pet supplies · Riyadh · same-day delivery + nationwide shipping</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {COMMERCE.platforms.map((p) => (
                <span key={p} className="rounded-full border border-line px-4 py-2 font-display text-sm">
                  {p}
                </span>
              ))}
              <a href={LINKS.store} target="_blank" rel="noreferrer" className="btn btn-primary">
                Visit {COMMERCE.url} {Icon.arrow}
              </a>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COMMERCE.services.map((s, i) => (
          <div key={s.title} data-reveal style={{ ['--d' as string]: `${i * 60}ms` }}>
            <Card className="h-full p-6">
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyan/20 to-violet/20 text-cyan ring-1 ring-white/10">{s.icon}</div>
              <h3 className="font-display text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">{s.text}</p>
            </Card>
          </div>
        ))}
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section className="relative z-10 mx-auto max-w-6xl px-6 py-24">
      <SectionHead
        eyebrow="03 — Experience"
        title={
          <>
            Backend developer &amp; system analyst. <span className="gradient-text">Now owning commerce end-to-end.</span>
          </>
        }
      />
      <ol className="relative ml-3 border-l border-white/10">
        {EXPERIENCE.map((e, i) => (
          <li key={e.role} data-reveal style={{ ['--d' as string]: `${i * 80}ms` }} className="relative mb-6 pl-8 last:mb-0">
            <span className={`absolute top-7 -left-[7px] h-3.5 w-3.5 rounded-full ring-4 ring-ink ${i === 0 ? 'pulse-dot bg-emerald-400' : 'bg-violet'}`} />
            <Card className="p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-semibold">{e.role}</h3>
                <span className="font-mono text-xs tracking-widest text-gold">{e.when.toUpperCase()}</span>
              </div>
              <p className="mt-1 text-sm text-cyan">{e.org}</p>
              <p className="mt-3 text-sm leading-relaxed text-mute">{e.text}</p>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Videos() {
  return (
    <section className="relative z-10 mx-auto max-w-6xl px-6 py-24">
      <SectionHead
        eyebrow="04 — Campaigns, rendered in code"
        title={
          <>
            Ads that ship like software. <span className="gradient-text">Voiced by AI.</span>
          </>
        }
        sub="Every frame is a React component (Remotion), the store is captured live with Playwright and the Saudi voice-over is generated with ElevenLabs — then timed word by word with Whisper."
      />
      <div className="grid gap-6 sm:grid-cols-2 lg:max-w-4xl">
        {VIDEOS.map((v, i) => (
          <div key={v.src} data-reveal style={{ ['--d' as string]: `${i * 90}ms` }}>
            <Card className="p-3">
              <video className="aspect-[9/16] w-full rounded-2xl bg-black object-cover" src={v.src} poster={v.poster} preload="none" controls playsInline />
              <div className="px-2 pt-4 pb-2">
                <h3 className="font-display text-lg font-semibold">{v.title}</h3>
                <p className="mt-1 font-mono text-xs text-mute">{v.meta}</p>
              </div>
            </Card>
          </div>
        ))}
      </div>
    </section>
  )
}

function AISection() {
  return (
    <section id="ai" className="relative z-10 mx-auto max-w-6xl px-6 py-24">
      <SectionHead
        eyebrow="05 — AI-augmented engineering"
        title={
          <>
            Faster delivery. <span className="gradient-text">Same engineering standards.</span>
          </>
        }
        sub="AI is part of my toolchain, not a replacement for judgement: I design, review and test everything that reaches production."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {AI.map((a, i) => (
          <div key={a.title} data-reveal style={{ ['--d' as string]: `${i * 70}ms` }}>
            <Card className="h-full p-7">
              <div className="mb-5 font-mono text-xs text-violet">0{i + 1}</div>
              <h3 className="font-display text-xl font-semibold">{a.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mute">{a.text}</p>
            </Card>
          </div>
        ))}
      </div>
    </section>
  )
}

function Stack() {
  return (
    <section id="stack" className="relative z-10 mx-auto max-w-6xl px-6 py-24">
      <SectionHead eyebrow="06 — Stack" title="Tools I use to ship." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {STACK.map((g, i) => (
          <div key={g.group} data-reveal style={{ ['--d' as string]: `${i * 50}ms` }}>
            <Card className="h-full p-6">
              <p className="eyebrow mb-4">{g.group}</p>
              <div className="flex flex-wrap gap-2">
                {g.items.map((t) => (
                  <span key={t} className="rounded-lg bg-white/[0.04] px-3 py-1.5 text-sm text-slate-200 ring-1 ring-white/[0.06]">
                    {t}
                  </span>
                ))}
              </div>
            </Card>
          </div>
        ))}
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="relative z-10 mx-auto max-w-6xl px-6 pt-16 pb-24">
      <div data-reveal>
        <Card className="overflow-hidden p-10 text-center sm:p-16">
          <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-violet/20 blur-3xl" />
          <p className="eyebrow">Let&apos;s build</p>
          <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-6xl">
            Need a backend that <span className="gradient-text">sells?</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-mute">Senior backend roles, e-commerce platforms and SaaS teams in Riyadh or remote.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="btn btn-primary">
              {Icon.linkedin} Message me on LinkedIn
            </a>
            <a href={LINKS.github} target="_blank" rel="noreferrer" className="btn btn-ghost">
              {Icon.github} github.com/SakhrWahib
            </a>
          </div>
        </Card>
      </div>
      <footer className="mt-12 flex flex-col items-center justify-between gap-3 text-xs text-mute sm:flex-row">
        <span>© {new Date().getFullYear()} Sakhr Wahib · Riyadh</span>
        <span className="font-mono">React · TypeScript · Three.js (GLSL) · Vite · GitHub Actions</span>
      </footer>
    </section>
  )
}

export default function App() {
  useReveal()
  const idle = useIdle()
  const main = useRef<HTMLElement>(null)
  return (
    <>
      {idle ? (
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      ) : null}
      <div className="scrim" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main ref={main} className="relative z-10">
        <Hero />
        <Marquee />
        <Madar />
        <Commerce />
        <Experience />
        <Videos />
        <AISection />
        <Stack />
        <Contact />
      </main>
    </>
  )
}
