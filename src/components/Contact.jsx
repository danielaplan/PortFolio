import React, { useRef } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Check, Copy } from '@phosphor-icons/react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import RandomLetterSwap from './ui/random-letter-swap';

const contactLinks = [
  { label: 'Gmail', href: 'mailto:danielaplan.bsit2024@gmail.com', icon: 'gmail' },
  { label: 'GitHub', href: 'https://github.com/danielaplan', icon: 'github' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/daniel-aplan-5ba561334/', icon: 'linkedin' },
  { label: 'Instagram', href: 'https://www.instagram.com/dniel_apln/', icon: 'instagram' },
  { label: 'Facebook', href: 'https://www.facebook.com/daniel.aplan.9/', icon: 'facebook' },
];

export default function Contact({ onCopyEmail, copiedEmail }) {
  const sectionRef = useRef(null);
  useScrollReveal(sectionRef, { threshold: 0.05 });

  return (
    <section
      id="contact"
      ref={sectionRef}
      style={{ background: 'var(--page-background)' }}
      className="scroll-mt-16 px-4 pb-12 pt-14 sm:px-8 sm:pb-14 sm:pt-20 lg:px-12 lg:pb-16 lg:pt-24"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div className="min-w-0 lg:relative lg:top-10">
            <h2 className="text-4xl font-semibold tracking-[-0.05em] sm:text-6xl lg:text-[4.25rem]/[1.05]" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              Let&apos;s Connect
            </h2>
            <p className="mt-[22px] max-w-md text-sm leading-6 sm:text-base lg:text-lg" style={{ color: 'var(--text-secondary)' }}>
              Have a project in mind, a question, or just want to say hello? I&apos;d love to hear from you.
            </p>

            <Tooltip.Provider delayDuration={150}>
              <nav
                aria-label="Contact links"
                className="mt-7 flex snap-x snap-proximity scroll-px-1 -space-x-1.5 overflow-x-auto overscroll-x-contain px-1 pt-3 pb-2 [scrollbar-width:thin] lg:mt-9"
              >
                {contactLinks.map(({ label, href, icon }) => (
                  <Tooltip.Root key={label}>
                    <Tooltip.Trigger asChild>
                      <a
                        href={href}
                        target={href.startsWith('https:') ? '_blank' : undefined}
                        rel={href.startsWith('https:') ? 'noopener noreferrer' : undefined}
                        aria-label={label}
                        className="relative flex size-12 shrink-0 snap-start items-center justify-center rounded-xl border border-black/10 bg-[#f5f3ef] odd:-rotate-6 even:rotate-6 hover:z-10 hover:rotate-0 hover:bg-white focus-visible:z-10 focus-visible:rotate-0 focus-visible:bg-white motion-safe:transition-transform motion-safe:hover:-translate-y-1.5 motion-safe:focus-visible:-translate-y-1.5 lg:size-[3.25rem]"
                      >
                        <img src={`/contact-icons/${icon}.svg`} alt="" width={26} height={26} className="size-6 object-contain lg:size-[26px]" />
                      </a>
                    </Tooltip.Trigger>
                    <Tooltip.Portal>
                      <Tooltip.Content
                        sideOffset={8}
                        className="z-[60] rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                      >
                        {label}
                        <Tooltip.Arrow className="fill-[var(--bg-raised)]" />
                      </Tooltip.Content>
                    </Tooltip.Portal>
                  </Tooltip.Root>
                ))}
              </nav>
            </Tooltip.Provider>

            <button
              type="button"
              onClick={onCopyEmail}
              className="mt-12 inline-flex min-h-11 items-center gap-3 rounded-button border border-[var(--border)] bg-[var(--bg-raised)] px-4 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--button-text)]"
            >
              {copiedEmail ? <Check size={15} weight="bold" aria-hidden="true" /> : <Copy size={15} weight="bold" aria-hidden="true" />}
              {copiedEmail ? 'Email Copied' : <RandomLetterSwap label="Copy Email" hoverParent />}
            </button>
          </div>

          <div className="relative isolate mx-auto w-full max-w-sm lg:max-w-none">
            <div aria-hidden="true" className="contact-portrait-art pointer-events-none absolute inset-0">
              <div className="contact-portrait-glow absolute inset-y-0 left-[43%] w-full -translate-x-1/2" />
              <img
                src="/contact-artwork-left.webp"
                alt=""
                width={509}
                height={750}
                loading="lazy"
                decoding="async"
                className="absolute top-[75px] left-0 h-auto w-[90px] max-[385px]:top-[65px] max-[385px]:-left-1 max-[385px]:w-[66px] sm:left-1 sm:w-24 lg:top-[70px] lg:-left-[43px] lg:w-[130px] xl:top-11 xl:-left-[124px] xl:w-[232px]"
              />
              <img
                src="/contact-artwork-right.webp"
                alt=""
                width={250}
                height={683}
                loading="lazy"
                decoding="async"
                className="absolute top-[25px] -right-1 h-auto w-11 max-[359px]:top-4 max-[359px]:w-9 sm:top-[30px] sm:right-[11px] sm:w-[50px] lg:top-[90px] lg:-right-8 lg:w-14 xl:top-[108px] xl:-right-6 xl:w-28"
              />
            </div>
            <img
              src="/contact-cutout.webp"
              alt="Daniel Aplan gesturing with open hands"
              width={1064}
              height={1199}
              loading="lazy"
              decoding="async"
              className="portrait-bottom-fade relative mx-auto block h-auto w-full max-w-[17rem] lg:ml-6 lg:w-[calc(100%_-_1.5rem)] lg:max-w-[440px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
