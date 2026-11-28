import { Fragment, useRef, useState } from 'react';
import { cn } from '@/utils/cn';

export interface CaseStudyProject {
  category: string;
  title: string;
  summary: string;
  industry: string;
  stack: string;
  scope: string;
  image: string;
}

const DEFAULT_PROJECTS: readonly CaseStudyProject[] = [
  {
    category: 'Healthcare',
    title: 'NDIS management system',
    summary:
      'A participant and provider platform that streamlines care plans, funding tracking and compliance reporting.',
    industry: 'Healthcare, GovTech',
    stack: 'Next.js, Supabase, PostgreSQL',
    scope: 'Product, platform, compliance',
    image: 'https://picsum.photos/seed/vitraga-health/1400/1000',
  },
  {
    category: 'AI',
    title: 'AI image compositor and analyser',
    summary:
      'Merges multiple uploaded images into one cohesive output, then returns a deep analysis of the result.',
    industry: 'AI, Computer vision',
    stack: 'Python, Next.js',
    scope: 'ML pipeline, web app',
    image: 'https://picsum.photos/seed/vitraga-vision/1400/1000',
  },
  {
    category: 'Travel',
    title: 'Travel booking engine',
    summary:
      'A premium booking portal with a dynamic package builder, live availability and automated quote generation.',
    industry: 'Travel, E-commerce',
    stack: 'Next.js, Supabase, Payments',
    scope: 'Booking, payments, PDF quotes',
    image: 'https://picsum.photos/seed/vitraga-travel/1400/1000',
  },
  {
    category: 'Education',
    title: 'Education resource app',
    summary:
      'A mobile resource library, global member database and multilingual CMS for an international education network.',
    industry: 'Education',
    stack: 'React Native, Headless CMS',
    scope: 'Mobile app, CMS, i18n',
    image: 'https://picsum.photos/seed/vitraga-learn/1400/1000',
  },
];

export interface CaseStudyTabsProps {
  /** Case study projects to display. */
  projects?: readonly CaseStudyProject[];
  /** Initial active project index. */
  initialIndex?: number;
  /** Additional CSS classes applied to the wrapper. */
  className?: string;
}

/**
 * Interactive folder-tabbed case study card. Clicking any folder tab switches
 * the active project card in place.
 */
export function CaseStudyTabs({
  projects = DEFAULT_PROJECTS,
  initialIndex = 0,
  className,
}: CaseStudyTabsProps) {
  const [active, setActive] = useState(initialIndex);
  const project = projects[active] ?? projects[0];
  const number = String(active + 1).padStart(2, '0');
  const total = String(projects.length).padStart(2, '0');

  return (
    <div className={cn('w-full', className)}>
      <div className="flex flex-wrap items-end gap-1" role="tablist" aria-label="Case studies">
        {projects.map((p, i) => {
          const tabNum = String(i + 1).padStart(2, '0');
          const isActive = i === active;
          return (
            <button
              key={p.title}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(i)}
              className={cn(
                'relative flex h-11 items-center gap-2.5 rounded-t-lg border border-b-0 px-4 font-mono text-xs tracking-[0.15em] uppercase transition-colors cursor-pointer',
                isActive
                  ? 'z-10 -mb-px border-[var(--border-default)] bg-[var(--bg-canvas)] text-[#0a2a57]'
                  : 'border-transparent bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[#0a2a57]',
              )}
            >
              <span className="text-[#0265ff]">{tabNum}</span>
              <span className="hidden sm:inline">{p.category}</span>
            </button>
          );
        })}
      </div>

      <article
        className={cn(
          'grid gap-3 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 md:min-h-[440px] md:grid-cols-12',
          active === 0 ? 'rounded-tl-none' : '',
        )}
      >
        <div className="relative min-h-[240px] overflow-hidden rounded-lg bg-blue-50 md:col-span-7">
          <img
            src={project.image}
            alt={project.title}
            className="size-full object-cover"
          />
          <span className="absolute bottom-4 left-4 rounded-sm bg-white px-3 py-1.5 font-mono text-xs tracking-[0.15em] text-[#0a2a57] uppercase">
            {project.category}
          </span>
        </div>

        <div className="flex min-h-0 flex-col px-5 py-6 md:col-span-5 md:px-8 md:py-8">
          <div className="flex items-start justify-between">
            <span className="text-7xl leading-none font-medium tracking-tighter text-blue-100 tabular-nums lg:text-8xl">
              {number}
            </span>
            <span className="font-mono text-xs tracking-[0.15em] text-[var(--text-muted)] uppercase">
              Case / {total}
            </span>
          </div>

          <h3 className="mt-auto pt-6 text-3xl leading-[1.04] font-medium tracking-tight text-balance text-[#0a2a57] lg:text-4xl">
            {project.title}
          </h3>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            {project.summary}
          </p>

          <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-[var(--border-default)] pt-4">
            {[
              ['Industry', project.industry],
              ['Stack', project.stack],
              ['Scope', project.scope],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                  {label}
                </dt>
                <dd className="mt-1 text-xs text-[var(--text-primary)]">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </article>
    </div>
  );
}

const STICKY_TOP_PX = 96;
const TAB_HEIGHT_PX = 44;
const BOTTOM_GAP_PX = 24;
const MIN_CARD_HEIGHT_PX = 440;
const TAB_STEP_PCT = 18;
const CARD_HEIGHT = `max(${MIN_CARD_HEIGHT_PX}px, calc(100svh - ${STICKY_TOP_PX + TAB_HEIGHT_PX + BOTTOM_GAP_PX}px))`;

export interface WorkProps {
  /** Case study projects stacked as sticky folders on scroll. */
  projects?: readonly CaseStudyProject[];
  /** Additional CSS classes applied to the section. */
  className?: string;
}

/**
 * Full sticky-folder Work section from `vitraga.com`. Each project card
 * sticks at the same top offset while folder tabs step across the top.
 */
export function Work({
  projects = DEFAULT_PROJECTS,
  className,
}: WorkProps) {
  const anchorsRef = useRef<(HTMLSpanElement | null)[]>([]);

  const goTo = (index: number) => {
    const anchor = anchorsRef.current[index];
    if (!anchor) return;
    window.scrollTo({
      top: anchor.getBoundingClientRect().top + window.scrollY - STICKY_TOP_PX,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="work"
      className={cn(
        'relative z-20 bg-[var(--bg-canvas)] px-4 pt-24 pb-32 md:px-8 md:pt-32',
        className,
      )}
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 px-2 md:grid-cols-[1.2fr_1fr] md:items-end md:px-4">
          <div>
            <p className="font-mono text-xs tracking-[0.15em] text-[var(--text-muted)] uppercase underline decoration-1 underline-offset-4">
              selected work
            </p>
            <h2 className="mt-4 text-5xl leading-[0.98] font-medium tracking-tight text-balance text-[#0a2a57] md:text-7xl">
              Products we have shipped
            </h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-[var(--text-secondary)]">
            Platforms running in production across healthcare, travel, education
            and AI. Each one built by a senior-led team.
          </p>
        </div>

        <div className="mt-20">
          {projects.map((project, i) => {
            const number = String(i + 1).padStart(2, '0');
            return (
              <Fragment key={project.title}>
                <span
                  ref={(el) => {
                    anchorsRef.current[i] = el;
                  }}
                  aria-hidden="true"
                  className="block h-0"
                />
                <article className="sticky" style={{ top: STICKY_TOP_PX }}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    style={{ marginLeft: `${i * TAB_STEP_PCT}%` }}
                    className="relative z-10 -mb-px flex h-11 items-center gap-3 rounded-t-lg border border-b-0 border-[var(--border-default)] bg-[var(--bg-canvas)] px-5 font-mono text-xs tracking-[0.15em] text-[var(--text-muted)] uppercase transition-colors hover:text-[#0a2a57] cursor-pointer"
                  >
                    <span className="text-[#0265ff]">{number}</span>
                    <span className="hidden sm:inline">{project.category}</span>
                  </button>

                  <div
                    style={{ height: CARD_HEIGHT }}
                    className={`grid gap-3 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 md:grid-cols-12 ${
                      i === 0 ? 'rounded-tl-none' : ''
                    }`}
                  >
                    <div className="relative hidden overflow-hidden rounded-lg bg-blue-50 md:col-span-7 md:block">
                      <img
                        src={project.image}
                        alt={project.title}
                        className="size-full object-cover"
                      />
                      <span className="absolute bottom-4 left-4 rounded-sm bg-white px-3 py-1.5 font-mono text-xs tracking-[0.15em] text-[#0a2a57] uppercase">
                        {project.category}
                      </span>
                    </div>

                    <div className="flex min-h-0 flex-col px-5 py-6 md:col-span-5 md:px-8 md:py-8">
                      <div className="flex items-start justify-between">
                        <span className="text-7xl leading-none font-medium tracking-tighter text-blue-100 tabular-nums lg:text-8xl">
                          {number}
                        </span>
                        <span className="font-mono text-xs tracking-[0.15em] text-[var(--text-muted)] uppercase">
                          Case / {String(projects.length).padStart(2, '0')}
                        </span>
                      </div>

                      <h3 className="mt-auto text-3xl leading-[1.02] font-medium tracking-tight text-balance text-[#0a2a57] lg:text-5xl">
                        {project.title}
                      </h3>
                      <p className="mt-4 max-w-md text-base leading-relaxed text-[var(--text-secondary)]">
                        {project.summary}
                      </p>

                      <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-[var(--border-default)] pt-4">
                        {[
                          ['Industry', project.industry],
                          ['Stack', project.stack],
                          ['Scope', project.scope],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <dt className="font-mono text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
                              {label}
                            </dt>
                            <dd className="mt-1 text-xs text-[var(--text-primary)]">
                              {value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </article>
              </Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
