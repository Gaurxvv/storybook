import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { useRef } from 'react';
import { VITRAGA_SVG_PATH } from '@/components/brand/Logo';
import { cn } from '@/utils/cn';

gsap.registerPlugin(useGSAP);

const ISO = 'matrix(0.866 0.5 -0.866 0.5 0 0)';
const LOGO_SIZE = 226;
const GAP = 7;

export type MarkStackTone = 'light' | 'blue';

const TONES: Record<
  MarkStackTone,
  {
    floor: string;
    top: string;
    topStroke: string;
    body: string;
    bodyStroke: string;
    shadow: string;
  }
> = {
  light: {
    floor: 'var(--border-default)',
    top: '#2b7fff',
    topStroke: '#1a66e8',
    body: '#ffffff',
    bodyStroke: '#a9c9ff',
    shadow: '#2b7fff',
  },
  blue: {
    floor: 'rgb(255 255 255 / 0.18)',
    top: '#ffffff',
    topStroke: '#ffffff',
    body: '#1a6ae8',
    bodyStroke: 'rgb(255 255 255 / 0.7)',
    shadow: '#0d1828',
  },
};

function Floor({ tone }: { tone: MarkStackTone }) {
  const lines = [];
  for (let i = -5; i <= 5; i++) {
    lines.push(
      <path key={`x${i}`} d={`M-300 ${i * 60}H300`} />,
      <path key={`y${i}`} d={`M${i * 60} -300V300`} />,
    );
  }
  return (
    <g transform={ISO} fill="none" stroke={TONES[tone].floor} strokeWidth={1}>
      {lines}
    </g>
  );
}

export interface MarkStackProps {
  /** Color theme of the isometric stack (`blue` for brand band, `light` for white canvas). */
  tone?: MarkStackTone;
  /** Number of stacked logo layers. */
  layers?: number;
  /** Additional CSS classes applied to the SVG element. */
  className?: string;
}

/**
 * Isometric extruded Vitraga logo stack with continuous GSAP rotation,
 * staggered entrance, and pointer-reactive tilt.
 */
export function MarkStack({
  tone = 'blue',
  layers = 9,
  className,
}: MarkStackProps) {
  const root = useRef<SVGSVGElement>(null);
  const c = TONES[tone];

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const q = gsap.utils.selector(root);

      gsap.to(q('[data-spin]'), {
        rotation: 360,
        svgOrigin: '0 0',
        duration: 40,
        ease: 'none',
        repeat: -1,
      });

      gsap.from(q('[data-layer]'), {
        y: 40,
        autoAlpha: 0,
        stagger: 0.06,
        duration: 1,
        ease: 'power3.out',
        delay: 0.2,
      });

      const tiltX = gsap.quickTo(q('[data-tilt]'), 'x', {
        duration: 0.8,
        ease: 'power3.out',
      });
      const tiltY = gsap.quickTo(q('[data-tilt]'), 'y', {
        duration: 0.8,
        ease: 'power3.out',
      });

      const onMove = (e: PointerEvent) => {
        tiltX((e.clientX / window.innerWidth - 0.5) * 24);
        tiltY((e.clientY / window.innerHeight - 0.5) * 16);
      };

      window.addEventListener('pointermove', onMove);
      return () => window.removeEventListener('pointermove', onMove);
    },
    { scope: root, dependencies: [layers] },
  );

  return (
    <svg
      ref={root}
      viewBox="-330 -330 660 600"
      role="img"
      aria-label="Isometric layered Vitraga logo stack"
      className={cn('w-full max-w-[36rem] overflow-visible', className)}
    >
      <Floor tone={tone} />
      <ellipse
        data-shadow
        cx={0}
        cy={18}
        rx={150}
        ry={86}
        fill={c.shadow}
        opacity={0.1}
      />
      <g data-tilt>
        {Array.from({ length: layers }, (_, k) => {
          const isTop = k === layers - 1;
          return (
            <g key={k} data-layer={k} transform={`translate(0 ${-k * GAP})`}>
              <g transform={`${ISO} scale(1.35)`}>
                <g data-spin>
                  <path
                    d={VITRAGA_SVG_PATH}
                    fillRule="evenodd"
                    transform={`translate(${-LOGO_SIZE / 2} ${-LOGO_SIZE / 2})`}
                    fill={isTop ? c.top : c.body}
                    stroke={isTop ? c.topStroke : c.bodyStroke}
                    strokeWidth={0.9}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
