import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, useState } from 'react';
import { cn } from '@/utils/cn';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface ProofReview {
  initials: string;
  name: string;
  role: string;
  file: string;
  quote: string;
}

export interface ProofStat {
  value: string;
  label: string;
}

const DEFAULT_REVIEWS: readonly ProofReview[] = [
  {
    initials: 'CT',
    name: 'Christopher Teoh',
    role: 'Co-Founder & CTO',
    file: 'performance',
    quote:
      'Thanks to their work, we not only hit our performance targets but exceeded them. Truly impressive execution and technical depth.',
  },
  {
    initials: 'SV',
    name: 'Samira Verma',
    role: 'Head of Engineering',
    file: 'delivery',
    quote:
      'A deeply knowledgeable partner that consistently delivers high-quality work. Detail-oriented, thorough, and communication was seamless from start to finish.',
  },
  {
    initials: 'CD',
    name: 'Chloe Davies',
    role: 'Product Director',
    file: 'complex project',
    quote:
      'We brought them on for a complex project, and when we hit an early snag, their team navigated us through it effortlessly.',
  },
  {
    initials: 'SM',
    name: 'Sean Murphy',
    role: 'Founder & CEO',
    file: 'SaaS launch',
    quote:
      'Their team assisted with delivering a great SaaS product for our business idea. Would absolutely partner with them again.',
  },
  {
    initials: 'FP',
    name: 'Fiona Phillips',
    role: 'VP of Operations',
    file: 'ongoing',
    quote:
      'Always responsive, proactive across time zones, and consistently producing high-quality work.',
  },
];

const DEFAULT_STATS: readonly ProofStat[] = [
  { value: '40+', label: 'Products shipped' },
  { value: '12', label: 'Countries served' },
  { value: '4.9/5', label: 'Average client rating' },
];

export interface ReviewDeckProps {
  /** Client review cards displayed in the interactive deck. */
  reviews?: readonly ProofReview[];
  /** Initial active review index. */
  initialIndex?: number;
  /** Contact email used in the "Ask for a reference" link. */
  contactEmail?: string;
  /** Additional CSS classes applied to the deck container. */
  className?: string;
}

/**
 * Interactive stacked client review card deck. Clicking a card advances to
 * the next review.
 */
export function ReviewDeck({
  reviews = DEFAULT_REVIEWS,
  initialIndex = 2,
  contactEmail = 'hello@vitraga.com',
  className,
}: ReviewDeckProps) {
  const [index, setIndex] = useState(initialIndex);
  const count = reviews.length;

  const go = (dir: 1 | -1) => {
    setIndex((prev) => (prev + dir + count) % count);
  };

  return (
    <div
      data-deck
      className={cn('relative h-[26rem] w-full', className)}
      aria-live="polite"
    >
      {reviews.map((r, i) => {
        const offset = (i - index + count) % count;
        return (
          <article
            key={r.name}
            data-review
            onClick={() => go(1)}
            aria-hidden={offset !== 0}
            className="absolute inset-x-0 top-0 cursor-pointer rounded-2xl border border-[var(--border-default)] bg-[var(--bg-canvas)] shadow-[0_24px_48px_-28px_rgb(13_24_40/0.25)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: `translateY(${offset * 22}px) scale(${1 - offset * 0.05})`,
              zIndex: count - offset,
              opacity: offset > 1 ? 0.5 : 1,
            }}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-default)] px-6 py-4">
              <span className="font-mono text-xs text-[var(--text-muted)]">
                client review /{' '}
                <span className="text-[var(--text-secondary)]">{r.file}</span>
              </span>
              <span
                className="font-mono text-[11px] tracking-[0.2em] text-[#2b7fff]"
                aria-label="5 out of 5"
              >
                ★★★★★
              </span>
            </div>
            <div className="relative p-6 md:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-[#2b7fff] font-mono text-[11px] text-white">
                  {r.initials}
                </span>
                <div>
                  <p className="text-sm text-[var(--text-primary)]">{r.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{r.role}</p>
                </div>
              </div>
              <p className="mt-6 text-xl font-light leading-snug text-[var(--text-secondary)] md:text-2xl">
                &ldquo;{r.quote}&rdquo;
              </p>
              <div className="mt-8 flex items-center justify-between border-t border-dashed border-[var(--border-default)] pt-5 text-xs text-[var(--text-muted)]">
                <span className="font-mono">
                  verified client &middot; vitraga.com
                </span>
                <a
                  href={`mailto:${contactEmail}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-[#2b7fff] hover:underline"
                >
                  Ask for a reference
                </a>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export interface ProofProps {
  /** Section heading. */
  heading?: string;
  /** Supporting subtitle under the heading. */
  subtitle?: string;
  /** Key metrics shown above the deck controls. */
  stats?: readonly ProofStat[];
  /** Client review cards displayed in the interactive deck. */
  reviews?: readonly ProofReview[];
  /** Initial active review index. */
  initialIndex?: number;
  /** Contact email used in the "Ask for a reference" link. */
  contactEmail?: string;
  /** Additional CSS classes applied to the section element. */
  className?: string;
}

/**
 * Client testimonial section with an interactive stacked card deck.
 * Clicking a card or using the arrow controls cycles through reviews.
 */
export function Proof({
  heading = 'What our clients say.',
  subtitle = 'From early-stage startups to enterprise teams, in their own words.',
  stats = DEFAULT_STATS,
  reviews = DEFAULT_REVIEWS,
  initialIndex = 0,
  contactEmail = 'hello@vitraga.com',
  className,
}: ProofProps) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(initialIndex);
  const count = reviews.length;

  const { contextSafe } = useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('[data-review]', {
        y: 60,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '[data-deck]', start: 'top 85%', once: true },
      });
    },
    { scope: root },
  );

  const go = contextSafe((dir: 1 | -1) => {
    setIndex((prev) => (prev + dir + count) % count);
  });

  return (
    <section
      ref={root}
      className={cn('px-6 py-24 md:px-24 bg-[var(--bg-canvas)]', className)}
    >
      <div className="mx-auto grid max-w-[84rem] gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center">
        <div>
          <h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-light leading-[1.1] tracking-[-0.02em] text-[var(--text-primary)]">
            {heading}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            {subtitle}
          </p>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-[var(--border-default)] pt-6">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-mono text-2xl text-[var(--text-primary)]">
                  {s.value}
                </dd>
                <dd className="mt-1 text-xs text-[var(--text-muted)]">
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous review"
              className="grid size-11 place-items-center rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] transition-colors hover:border-[#2b7fff] hover:text-[#2b7fff] active:translate-y-px cursor-pointer"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next review"
              className="grid size-11 place-items-center rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] transition-colors hover:border-[#2b7fff] hover:text-[#2b7fff] active:translate-y-px cursor-pointer"
            >
              →
            </button>
            <span className="ml-3 font-mono text-xs text-[var(--text-muted)]">
              {String(index + 1).padStart(2, '0')} /{' '}
              {String(count).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div data-deck className="relative h-[26rem]" aria-live="polite">
          {reviews.map((r, i) => {
            const offset = (i - index + count) % count;
            return (
              <article
                key={r.name}
                data-review
                onClick={() => go(1)}
                aria-hidden={offset !== 0}
                className="absolute inset-x-0 top-0 cursor-pointer rounded-2xl border border-[var(--border-default)] bg-[var(--bg-canvas)] shadow-[0_24px_48px_-28px_rgb(13_24_40/0.25)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: `translateY(${offset * 22}px) scale(${1 - offset * 0.05})`,
                  zIndex: count - offset,
                  opacity: offset > 1 ? 0.5 : 1,
                }}
              >
                <div className="flex items-center justify-between border-b border-[var(--border-default)] px-6 py-4">
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    client review /{' '}
                    <span className="text-[var(--text-secondary)]">
                      {r.file}
                    </span>
                  </span>
                  <span
                    className="font-mono text-[11px] tracking-[0.2em] text-[#2b7fff]"
                    aria-label="5 out of 5"
                  >
                    ★★★★★
                  </span>
                </div>
                <div className="relative p-6 md:p-8">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-[#2b7fff] font-mono text-[11px] text-white">
                      {r.initials}
                    </span>
                    <div>
                      <p className="text-sm text-[var(--text-primary)]">
                        {r.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {r.role}
                      </p>
                    </div>
                  </div>
                  <p className="mt-6 text-xl font-light leading-snug text-[var(--text-secondary)] md:text-2xl">
                    &ldquo;{r.quote}&rdquo;
                  </p>
                  <div className="mt-8 flex items-center justify-between border-t border-dashed border-[var(--border-default)] pt-5 text-xs text-[var(--text-muted)]">
                    <span className="font-mono">
                      verified client &middot; vitraga.com
                    </span>
                    <a
                      href={`mailto:${contactEmail}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#2b7fff] hover:underline"
                    >
                      Ask for a reference
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
