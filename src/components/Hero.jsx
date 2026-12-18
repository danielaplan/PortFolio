import { useRef } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import RandomLetterSwap from './ui/random-letter-swap';
import GitHubStats from './GitHubStats';

const SOCIAL_LINKS = [
  { label: 'GitHub', href: 'https://github.com/danielaplan', icon: 'github' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/daniel-aplan-5ba561334/', icon: 'linkedin' },
  { label: 'Instagram', href: 'https://www.instagram.com/dniel_apln/', icon: 'instagram' },
  { label: 'Facebook', href: 'https://www.facebook.com/daniel.aplan.9/', icon: 'facebook' },
];

function MonochromePortrait() {
  return (
    <div className="portrait-rendering-layer relative isolate">
      <div aria-hidden="true" className="portrait-glow pointer-events-none absolute inset-0 z-0 -translate-y-4 scale-125" />
      <img
        src="/profile-halftone-waist-up.webp"
        alt="Daniel Aplan"
        width={1400}
        height={984}
        loading="eager"
        decoding="async"
        className="profile-theme-image portrait-bottom-fade relative z-10 block h-auto w-full"
      />
    </div>
  );
}

function HeroActions({ className = '' }) {
  const buttonClassName = 'group inline-flex h-12 min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-button border px-1.5 text-sm font-semibold transition-colors sm:px-4';

  return (
    <div className={`grid w-full max-w-[22.5rem] grid-cols-2 gap-3 ${className}`}>
      <a href="#projects" className={`${buttonClassName} border-transparent`} style={{ backgroundColor: 'var(--accent)', color: 'var(--button-text)' }}>
        <RandomLetterSwap label="View Projects" hoverParent />
        <ArrowRight size={14} className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
      </a>
      <a href="/daniel-aplan-resume.pdf" target="_blank" rel="noopener noreferrer" className={`${buttonClassName} bg-[var(--bg-raised)] md:bg-transparent hover:bg-[var(--bg-raised)]`} style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}>
        <RandomLetterSwap label="View Resume" hoverParent />
        <ArrowUpRight size={14} className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
      </a>
    </div>
  );
}

export default function Hero() {
  const sectionRef = useRef(null);

  useScrollReveal(sectionRef, { threshold: 0.05 });

  return (
    <section
      id="home"
      ref={sectionRef}
      style={{ background: 'var(--page-background)' }}
      className="relative flex min-h-svh items-center overflow-hidden scroll-mt-16 md:min-h-[calc(100dvh-4rem)] md:px-8 md:py-16 lg:px-12"
    >
      <div className="mx-auto w-full max-w-md px-6 pb-25 pt-14 [@media(max-height:650px)]:pt-6 md:hidden">
        <div className="mx-auto [@media(max-height:650px)]:max-w-[248px]">
          <MonochromePortrait />
        </div>

        <div className="pt-10 text-center [@media(max-height:650px)]:pt-8">
          <h1 className="mx-auto max-w-full py-1 text-4xl font-normal leading-none tracking-[-0.045em]" style={{ color: 'var(--text-primary)', fontFamily: "'Courier New', Courier, monospace" }}>
            Daniel Aplan
          </h1>
          <p className="mt-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
            BSIT Student <span className="mx-2" style={{ color: 'var(--text-tertiary)' }}>/</span> Full-Stack Developer 
          </p>
          <p className="mx-auto mt-5 max-w-sm text-sm leading-6" style={{ color: 'var(--text-secondary)' }}>
            I build simple, functional, and user-friendly web applications with clean code and thoughtful problem solving.
          </p>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6" style={{ color: 'var(--text-secondary)' }}>
            I&apos;m currently developing my skills in AI engineering.
          </p>

          <HeroActions className="mx-auto mt-6" />

          <nav className="mt-6 flex items-center justify-center gap-3 border-y py-4" style={{ borderColor: 'var(--border)' }} aria-label="Mobile social links">
            {SOCIAL_LINKS.map(({ label, href, icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                aria-label={label}
                className="social-icon-tile relative flex size-[34px] shrink-0 items-center justify-center rounded-xl odd:-rotate-6 even:rotate-6 hover:z-10 hover:rotate-0 focus-visible:z-10 focus-visible:rotate-0 motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1"
              >
                <img src={`/contact-icons/${icon}.svg`} alt="" width={21} height={21} className="size-[21px] object-contain" />
              </a>
            ))}
          </nav>
          <GitHubStats className="mx-auto mt-4 justify-center" />
        </div>
      </div>

      <div className="relative z-10 mx-auto hidden w-full max-w-6xl items-center gap-8 md:grid lg:grid-cols-[min(46%,496px)_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[552px_minmax(0,1fr)] xl:gap-8">
        <div className="flex min-w-0 flex-col items-start lg:order-2">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: 'var(--text-secondary)' }}>
            Hello, I&apos;m
          </p>
          <h1
            className="w-full py-1 text-[clamp(3.25rem,7vw,6.75rem)] font-normal leading-none tracking-[-0.055em] sm:py-2 lg:text-[clamp(3.25rem,6.65vw,5.25rem)]"
            style={{ color: 'var(--text-primary)', fontFamily: "'Courier New', Courier, monospace" }}
          >
            Daniel Aplan
          </h1>
          <p className="mt-4 text-sm font-medium sm:text-base" style={{ color: 'var(--text-primary)' }}>
            BSIT Student <span className="mx-3" style={{ color: 'var(--text-tertiary)' }}>/</span> Full-Stack Developer <span className="mx-3" style={{ color: 'var(--text-tertiary)' }}>/</span> Aspiring AI Engineer
          </p>
          <p className="mt-6 max-w-lg text-sm leading-7 sm:text-base" style={{ color: 'var(--text-secondary)' }}>
            I build simple, functional, and user-friendly web applications with a focus on clean code, problem solving, and continuous learning.
          </p>
          <p className="mt-3 max-w-lg text-sm leading-7 sm:text-base" style={{ color: 'var(--text-secondary)' }}>
            I&apos;m currently developing my skills in AI engineering.
          </p>
          <div className="mt-7 flex flex-col items-start gap-6">
            <HeroActions />
            <nav className="flex shrink-0 items-center gap-1.5" aria-label="Social links">
              {SOCIAL_LINKS.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  className="social-icon-tile relative flex size-[34px] shrink-0 items-center justify-center rounded-xl odd:-rotate-6 even:rotate-6 hover:z-10 hover:rotate-0 focus-visible:z-10 focus-visible:rotate-0 motion-safe:hover:-translate-y-1.5 motion-safe:focus-visible:-translate-y-1.5"
                >
                  <img src={`/contact-icons/${icon}.svg`} alt="" width={20} height={20} className="size-5 object-contain" />
                </a>
              ))}
            </nav>
            <GitHubStats className="mt-4" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-[560px] lg:order-1 lg:mx-0 lg:-translate-x-6 lg:scale-[1.12] xl:max-w-none">
          <MonochromePortrait />
        </div>
      </div>
    </section>
  );
}
