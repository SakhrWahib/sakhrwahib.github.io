import { useEffect, useMemo, useState, type ReactNode, type PointerEvent } from 'react'
import { CERTS, EDUCATION, EXPERIENCE, LINKS, OFFERS, PROFILE, SKILLS, VIDEOS, WORK, type Work } from './data'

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

function Nav() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const links = [
    ['services', 'Services'],
    ['work', 'Work'],
    ['experience', 'Experience'],
    ['certificates', 'Certificates'],
  ]
  return (
    <header className={`fixed inset-x-0 top-0 z-50 px-4 transition-all duration-500 ${solid ? 'py-3' : 'py-5'}`}>
      <nav className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5 transition-all duration-500 ${solid ? 'glass' : ''}`}>
        <a href="#top" className="font-display text-lg font-semibold tracking-tight">
          Sakhr<span className="gradient-text">.</span>
        </a>
        <div className="hidden items-center gap-7 text-sm text-mute md:flex">
          {links.map(([id, label]) => (
            <a key={id} className="transition hover:text-white" href={`#${id}`}>
              {label}
            </a>
          ))}
        </div>
        <a href="#contact" className="btn btn-primary !px-4 !py-2 text-sm">
          Contact
        </a>
      </nav>
    </header>
  )
}

/* ---------------- hero */

function Hero() {
  return (
    <section id="top" className="relative z-10 mx-auto max-w-6xl px-6 pt-32 pb-16 sm:pt-40">
      <div className="grid items-center gap-12 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <div className="hero-in mb-7 flex items-center gap-4">
            <img src="/media/sakhr.webp" alt="Sakhr Wahib" width={72} height={72} className="h-[72px] w-[72px] rounded-2xl object-cover ring-1 ring-white/15" />
            <div>
              <div className="font-display text-xl font-semibold">{PROFILE.name}</div>
              <div className="mt-1 inline-flex items-center gap-2 text-sm text-mute">
                <span className="pulse-dot h-2 w-2 rounded-full bg-emerald-400" />
                Open to work · {PROFILE.location}
              </div>
            </div>
          </div>
          <h1 style={{ ['--d' as string]: '80ms' }} className="hero-in font-display text-[clamp(2.5rem,6.4vw,4.9rem)] leading-[1] font-semibold tracking-[-0.035em]">
            {PROFILE.title}
            <span className="mt-2 block text-[0.62em] tracking-[-0.02em]">
              <span className="text-mute">· </span>
              <span className="gradient-text">{PROFILE.focus}</span>
            </span>
          </h1>
          <p style={{ ['--d' as string]: '160ms' }} className="hero-in mt-7 max-w-2xl text-lg leading-relaxed text-mute">
            {PROFILE.summary}
          </p>
          <div style={{ ['--d' as string]: '240ms' }} className="hero-in mt-9 flex flex-wrap gap-3">
            <a href="#work" className="btn btn-primary">
              See my work {I.arrow}
            </a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost">
              {I.linkedin} LinkedIn
            </a>
            <a href={LINKS.github} target="_blank" rel="noreferrer" className="btn btn-ghost">
              {I.github} GitHub
            </a>
          </div>
        </div>

        <div style={{ ['--d' as string]: '300ms' }} className="hero-in">
          <Card className="p-7">
            <p className="eyebrow mb-5">At a glance</p>
            <dl className="divide-y divide-white/[0.07]">
              {PROFILE.facts.map((f) => (
                <div key={f.k} className="flex items-center justify-between gap-6 py-3.5">
                  <dt className="text-sm text-mute">{f.k}</dt>
                  <dd className="text-right font-medium">{f.v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs">
              {OFFERS.map((o) => (
                <a key={o.id} href="#services" className="rounded-xl bg-white/[0.04] px-2 py-3 text-slate-200 ring-1 ring-white/[0.06] transition hover:bg-white/[0.08]">
                  <span className="mx-auto mb-1.5 grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cyan/20 to-violet/25 text-cyan">{OFFER_ICON[o.id]}</span>
                  {o.title.split(',')[0]}
                </a>
              ))}
            </div>
          </Card>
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
              <span className={`absolute top-6 -left-[7px] h-3.5 w-3.5 rounded-full ring-4 ring-ink ${i === 0 ? 'pulse-dot bg-emerald-400' : 'bg-violet'}`} />
              <Card className="p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold">{e.role}</h3>
                  <span className="font-mono text-[11px] tracking-widest text-gold">{e.when.toUpperCase()}</span>
                </div>
                <p className="mt-1 text-sm text-cyan">{e.org}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-mute">{e.text}</p>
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
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CERTS.filter((c) => c.group === g).map((c, i) => (
                <button key={c.title} data-reveal style={{ ['--d' as string]: `${(i % 3) * 60}ms` }} onClick={() => open(c.img, c.title)} className="text-left">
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
        <Card className="overflow-hidden p-10 text-center sm:p-14">
          <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-violet/20 blur-3xl" />
          <p className="eyebrow">Let&apos;s work together</p>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            Backend · E-commerce · <span className="gradient-text">Store operations</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-mute">Open to full-time roles in Riyadh and remote. The fastest way to reach me is LinkedIn.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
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
