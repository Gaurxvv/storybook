import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef } from 'react';
import { cn } from '@/utils/cn';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface FooterLink {
  href: string;
  label: string;
}

const DEFAULT_QUICK_LINKS: readonly FooterLink[] = [
  { href: '#work', label: 'Work' },
  { href: '#engagement', label: 'Engagement' },
  { href: '#faq', label: 'FAQ' },
];

const DEFAULT_CONNECT_LINKS: readonly FooterLink[] = [
  { href: 'https://www.linkedin.com/company/vitraga', label: 'LinkedIn' },
  { href: 'https://github.com/vitraga', label: 'GitHub' },
  { href: 'mailto:hello@vitraga.com', label: 'hello@vitraga.com' },
];

const POINTER_SHIFT_PX = 10;
const POINTER_TILT_DEG = 2;

export interface FooterProps {
  /** Tagline displayed on the left of the frosted glass card. */
  tagline?: string;
  /** Navigation links under "Quick links". */
  quickLinks?: readonly FooterLink[];
  /** External/contact links under "Connect". */
  connectLinks?: readonly FooterLink[];
  /** Copyright notice at the bottom-left. */
  copyright?: string;
  /** Render in contained preview mode (no fixed viewport curtain) for Docs/embeds. */
  preview?: boolean;
  /** Additional CSS classes applied to the footer element. */
  className?: string;
}

/**
 * Curtain-reveal Footer with pointer-parallax isometric blueprint background
 * and frosted glass card.
 */
export function Footer({
  tagline = 'Production software at 10x speed, built by senior engineers.',
  quickLinks = DEFAULT_QUICK_LINKS,
  connectLinks = DEFAULT_CONNECT_LINKS,
  copyright = 'Copyright © 2026 Vitraga Labs',
  preview = false,
  className,
}: FooterProps) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      if (!preview) {
        const trigger = {
          trigger: rootRef.current,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: 1,
        };

        gsap.fromTo(
          '#faq',
          { rotate: 0 },
          { rotate: -4, ease: 'none', scrollTrigger: trigger },
        );
        gsap.fromTo(
          '[data-footer-card]',
          { yPercent: 40 },
          { yPercent: 0, ease: 'power1.out', scrollTrigger: trigger },
        );
        gsap.fromTo(
          '[data-footer-art]',
          { scale: 1.12 },
          { scale: 1, ease: 'none', scrollTrigger: trigger },
        );
      }

      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        return;
      }

      const tilt = '[data-footer-tilt]';
      const moveX = gsap.quickTo(tilt, 'x', {
        duration: 0.9,
        ease: 'power3.out',
      });
      const moveY = gsap.quickTo(tilt, 'y', {
        duration: 0.9,
        ease: 'power3.out',
      });
      const turnY = gsap.quickTo(tilt, 'rotationY', {
        duration: 0.9,
        ease: 'power3.out',
      });
      const turnX = gsap.quickTo(tilt, 'rotationX', {
        duration: 0.9,
        ease: 'power3.out',
      });

      const onMove = (e: PointerEvent) => {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        moveX(-nx * POINTER_SHIFT_PX);
        moveY(-ny * POINTER_SHIFT_PX);
        turnY(nx * POINTER_TILT_DEG);
        turnX(-ny * POINTER_TILT_DEG);
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      return () => window.removeEventListener('pointermove', onMove);
    },
    { scope: rootRef, dependencies: [preview] },
  );

  return (
    <footer
      ref={rootRef}
      id="contact"
      className={cn(
        'relative [clip-path:inset(0)]',
        preview ? 'h-[540px] w-full' : 'h-svh',
        className,
      )}
    >
      <div
        className={cn(
          'inset-0 overflow-hidden bg-blue-300 [perspective:1200px]',
          preview ? 'absolute' : 'fixed',
        )}
      >
        <div
          data-footer-tilt
          className="absolute -inset-[2%] will-change-transform [transform-style:preserve-3d]"
        >
          <img
            data-footer-art
            src="/footer-blueprint-1920.webp"
            srcSet="/footer-blueprint-1280.webp 1280w, /footer-blueprint-1920.webp 1920w, /footer-blueprint-2752.webp 2752w"
            sizes="104vw"
            alt=""
            aria-hidden="true"
            decoding="async"
            className="absolute inset-0 size-full object-cover will-change-transform"
          />
        </div>

        <div
          data-footer-card
          className="absolute inset-x-4 bottom-0 mx-auto max-w-6xl overflow-hidden rounded-t-xl border border-b-0 border-white/60 bg-white/55 px-8 pt-12 pb-8 text-[#0a2a57] shadow-[0_-8px_40px_rgb(14_38_80/0.12)] backdrop-blur-2xl md:inset-x-12 md:px-16 md:pt-16"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[19vw] leading-none font-bold tracking-tighter text-white/60 select-none lg:text-[14rem]"
          >
            VITRAGA
          </span>

          <div className="relative grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <p className="max-w-sm text-2xl leading-snug font-medium text-balance md:text-3xl">
              {tagline}
            </p>
            <nav aria-label="Quick links">
              <p className="font-mono text-xs tracking-[0.2em] text-blue-700 uppercase">
                Quick links
              </p>
              <ul className="mt-4 space-y-2">
                {quickLinks.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      className="text-[#0a2a57] transition-colors hover:text-[#0265ff]"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Connect">
              <p className="font-mono text-xs tracking-[0.2em] text-blue-700 uppercase">
                Connect
              </p>
              <ul className="mt-4 space-y-2">
                {connectLinks.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="text-[#0a2a57] transition-colors hover:text-[#0265ff]"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="relative mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-blue-950/15 pt-5 font-mono text-xs text-[var(--text-secondary)]">
            <span>{copyright}</span>
            <span>All rights reserved</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
