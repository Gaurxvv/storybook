import { useEffect, useRef, useState } from 'react';
import { VITRAGA_PARTS, VITRAGA_SVG_PATH } from '@/components/brand/Logo';

/**
 * Pre-renders glowing radial dot sprites strictly in brand blue & dark ink/black.
 * High-performance 2D Canvas rendering with zero WebGL driver failure risks.
 */
function createGlowSprite(
  innerColor: string,
  coreColor: string,
  outerColor: string,
): HTMLCanvasElement {
  const size = 48;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const center = size / 2;
    const gradient = ctx.createRadialGradient(
      center,
      center,
      0,
      center,
      center,
      center,
    );
    gradient.addColorStop(0, innerColor);
    gradient.addColorStop(0.25, coreColor);
    gradient.addColorStop(0.65, outerColor);
    gradient.addColorStop(1, 'rgba(2, 101, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(center, center, center, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}

type Particle = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  tx: number;
  ty: number;
  tz: number;
  angle: number;
  baseRadius: number;
  spriteIndex: number;
  partIndex: number; // 0..5 for the 6 logo parts, 6 for outer halo dust
};

/**
 * Ordered sequence for the one-by-one vanishing animation on scroll:
 * 0: North-West Diagonal Pill
 * 1: North-East Diagonal Pill
 * 2: South-East Diagonal Pill
 * 3: South-West Diagonal Pill
 * 4: North-East Core Curve
 * 5: South-West Core Curve
 */
const PART_ORDER_IDS = [
  'nw-pill',
  'ne-pill',
  'se-pill',
  'sw-pill',
  'ne-curve',
  'sw-curve',
] as const;

// Scroll thresholds at which each part begins demagnetizing and vanishing
const PART_THRESHOLDS = [0.04, 0.16, 0.28, 0.4, 0.52, 0.65, 0.78];
const VANISH_WINDOW = 0.2;

/**
 * Samples 2D coordinates within the authentic Vitraga logo SVG geometry,
 * assigns each particle to its specific limb/part, and sets 3D targets.
 */
function sampleLogoParticles(
  step = 1.85,
  scale = 2.2,
): { particles: Particle[]; count: number } {
  const canvas = document.createElement('canvas');
  canvas.width = 226;
  canvas.height = 226;
  const ctx = canvas.getContext('2d');

  if (!ctx || typeof Path2D === 'undefined') {
    return { particles: [], count: 0 };
  }

  const overallPath = new Path2D(VITRAGA_SVG_PATH);

  const orderedParts = PART_ORDER_IDS.map(
    (id) => VITRAGA_PARTS.find((p) => p.id === id)!,
  );
  const partPaths = orderedParts.map((p) => new Path2D(p.d));

  const particles: Particle[] = [];

  for (let y = 6; y <= 220; y += step) {
    for (let x = 6; x <= 220; x += step) {
      if (ctx.isPointInPath(overallPath, x, y, 'evenodd')) {
        const tx = (x - 113) * scale;
        const ty = (y - 113) * scale;
        const tz = (Math.random() - 0.5) * 45;
        const angle = Math.atan2(ty, tx);

        let partIndex = 5;
        for (let k = 0; k < partPaths.length; k++) {
          if (ctx.isPointInPath(partPaths[k], x, y)) {
            partIndex = k;
            break;
          }
        }

        const streamScatter = 150 + Math.random() * 110;
        const sx = tx + Math.cos(angle) * streamScatter;
        const sy = ty + Math.sin(angle) * streamScatter;
        const sz = tz + (Math.random() - 0.5) * 80;

        const r = Math.random();
        let spriteIndex = 0;
        if (r < 0.22) spriteIndex = 2;
        else if (r < 0.55) spriteIndex = 1;
        else if (r < 0.72) spriteIndex = 3;

        particles.push({
          x: sx,
          y: sy,
          z: sz,
          vx: 0,
          vy: 0,
          vz: 0,
          tx,
          ty,
          tz,
          angle,
          baseRadius: 3.6 + Math.random() * 1.8,
          spriteIndex,
          partIndex,
        });
      }
    }
  }

  // Add ~120 orbiting magnetic ions in a wide perimeter halo (partIndex = 6)
  for (let i = 0; i < 120; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = (120 + Math.random() * 70) * (scale / 1.35);
    const tx = Math.cos(angle) * rad;
    const ty = Math.sin(angle) * rad;
    const tz = (Math.random() - 0.5) * 80;

    particles.push({
      x: tx * 1.6,
      y: ty * 1.6,
      z: tz * 1.6,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.5,
      vz: (Math.random() - 0.5) * 1.5,
      tx,
      ty,
      tz,
      angle,
      baseRadius: 2.4 + Math.random() * 1.2,
      spriteIndex: 1,
      partIndex: 6,
    });
  }

  return { particles, count: particles.length };
}

export interface VitragaMagneticLogoProps {
  /** Additional CSS classes applied to the outer container. */
  className?: string;
  /** Whether scrolling the page demagnetizes and fades out the logo limbs. */
  scrollVanish?: boolean;
}

/**
 * Interactive 3D perspective magnetic particle Vitraga logo visual
 * used on the right side of the Hero section.
 */
export function VitragaMagneticLogo({
  className = '',
  scrollVanish = true,
}: VitragaMagneticLogoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || !isClient) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const sprites = [
      createGlowSprite(
        'rgba(255, 255, 255, 1)',
        'rgba(2, 101, 255, 0.95)',
        'rgba(2, 101, 255, 0.5)',
      ),
      createGlowSprite(
        'rgba(255, 255, 255, 1)',
        'rgba(7, 85, 181, 0.95)',
        'rgba(7, 85, 181, 0.5)',
      ),
      createGlowSprite(
        'rgba(215, 230, 255, 0.95)',
        'rgba(10, 42, 87, 0.95)',
        'rgba(10, 42, 87, 0.45)',
      ),
      createGlowSprite(
        'rgba(255, 255, 255, 1)',
        'rgba(2, 101, 255, 0.9)',
        'rgba(10, 42, 87, 0.4)',
      ),
    ];

    let width = container.clientWidth;
    let height = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!container || !canvas) return;
      width = container.clientWidth || 480;
      height = container.clientHeight || 480;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const particleScale = width < 500 ? 1.45 : width < 768 ? 1.85 : 2.25;
    const { particles, count } = sampleLogoParticles(1.85, particleScale);

    if (count === 0) return;

    let targetScrollProgress = 0;
    let currentScrollProgress = 0;

    const handleScroll = () => {
      if (!scrollVanish) {
        targetScrollProgress = 0;
        return;
      }
      const scrollY = window.scrollY;
      const heroHeight = container.clientHeight || 600;
      targetScrollProgress = Math.min(
        Math.max(scrollY / (heroHeight * 0.9), 0),
        1,
      );
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const mouse = {
      x: -9999,
      y: -9999,
      isHovered: false,
    };

    let targetRotY = 0;
    let targetRotX = 0;
    let currentRotY = 0;
    let currentRotX = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left - rect.width / 2;
      const my = e.clientY - rect.top - rect.height / 2;

      mouse.x = mx;
      mouse.y = my;
      mouse.isHovered = true;

      targetRotY = (mx / (rect.width / 2)) * 0.22;
      targetRotX = -(my / (rect.height / 2)) * 0.18;
    };

    const handleMouseLeave = () => {
      mouse.isHovered = false;
      mouse.x = -9999;
      mouse.y = -9999;
      targetRotY = 0;
      targetRotX = 0;
    };

    const triggerPulse = (magnitude = 1.0) => {
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        const dist = Math.sqrt(p.x * p.x + p.y * p.y) || 1;
        const wave = Math.max(0, 1 - dist / 320);
        const force = (wave * 5.5 + 2.0) * magnitude;

        p.vx += (p.x / dist) * force;
        p.vy += (p.y / dist) * force;
        p.vz += Math.sin(dist * 0.06) * force * 1.4;
      }
    };

    const handleClick = () => {
      triggerPulse(1.5);
    };

    container.addEventListener('mousemove', handleMouseMove, { passive: true });
    container.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    container.addEventListener('click', handleClick);

    let initialTimer: ReturnType<typeof setTimeout>;
    const triggerInitialShockwave = () => {
      initialTimer = setTimeout(() => {
        triggerPulse(0.9);
      }, 700);
    };

    window.addEventListener('vitraga:reveal', triggerInitialShockwave, {
      once: true,
    });
    const safetyPulseTimer = setTimeout(triggerInitialShockwave, 1200);

    const intervalTimer = setInterval(() => {
      if (!mouse.isHovered && currentScrollProgress < 0.1) {
        triggerPulse(0.5);
      }
    }, 7500);

    let animationFrameId: number;
    const startTime = performance.now();
    let lastTime = performance.now();

    const render = (now: number) => {
      animationFrameId = requestAnimationFrame(render);

      const deltaMs = now - lastTime;
      lastTime = now;
      const dt = Math.max(0.4, Math.min(deltaMs / 16.667, 2.0));
      const elapsed = (now - startTime) / 1000;

      currentScrollProgress +=
        (targetScrollProgress - currentScrollProgress) * Math.min(0.09 * dt, 0.2);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.setTransform(dpr, 0, 0, dpr, (width * dpr) / 2, (height * dpr) / 2);

      currentRotY += (targetRotY - currentRotY) * 0.065 * dt;
      currentRotX += (targetRotX - currentRotX) * 0.065 * dt;

      const idleWave =
        !mouse.isHovered && currentScrollProgress < 0.15
          ? Math.sin(elapsed * 0.75) * 0.03
          : 0;
      const effectiveRotY = currentRotY + idleWave;
      const effectiveRotX = currentRotX;

      const cosY = Math.cos(effectiveRotY);
      const sinY = Math.sin(effectiveRotY);
      const cosX = Math.cos(effectiveRotX);
      const sinX = Math.sin(effectiveRotX);

      const springK = prefersReducedMotion ? 0.06 : 0.038;
      const friction = Math.pow(0.865, dt);
      const magnetRadius = 175;
      const magnetForce = 7.5;
      const fov = 380;

      let lastAppliedAlpha = -1;

      for (let i = 0; i < count; i++) {
        const p = particles[i];

        const threshold = PART_THRESHOLDS[p.partIndex];
        let activeFactor = 1;

        if (currentScrollProgress >= threshold + VANISH_WINDOW) {
          activeFactor = 0;
        } else if (currentScrollProgress > threshold) {
          const t = (currentScrollProgress - threshold) / VANISH_WINDOW;
          activeFactor = 1 - t * t * (3 - 2 * t);
        }

        if (activeFactor <= 0.008) {
          p.x = p.tx + Math.cos(p.angle) * 230;
          p.y = p.ty + Math.sin(p.angle) * 230;
          p.z = p.tz + (p.partIndex % 2 === 0 ? 1 : -1) * 75;
          p.vx = 0;
          p.vy = 0;
          p.vz = 0;
          continue;
        }

        let tz = p.tz;
        if (!prefersReducedMotion) {
          tz += Math.sin(elapsed * 1.6 + p.tx * 0.035 + p.ty * 0.035) * 4;
        }

        const scatterDist = (1 - activeFactor) * 220;
        const targetX = p.tx + Math.cos(p.angle) * scatterDist;
        const targetY = p.ty + Math.sin(p.angle) * scatterDist;
        const targetZ =
          tz + (p.partIndex % 2 === 0 ? 1 : -1) * (1 - activeFactor) * 70;

        const dx = targetX - p.x;
        const dy = targetY - p.y;
        const dz = targetZ - p.z;

        p.vx += dx * springK * dt;
        p.vy += dy * springK * dt;
        p.vz += dz * springK * dt;

        if (mouse.isHovered && activeFactor > 0.25) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const distSq = mdx * mdx + mdy * mdy;

          if (distSq < magnetRadius * magnetRadius && distSq > 0.1) {
            const dist = Math.sqrt(distSq);
            const bell = 0.5 * (1 + Math.cos((Math.PI * dist) / magnetRadius));
            const push = bell * magnetForce * activeFactor * dt;

            p.vx += (mdx / dist) * push;
            p.vy += (mdy / dist) * push;

            p.vx += (-mdy / dist) * push * 0.35;
            p.vy += (mdx / dist) * push * 0.35;

            p.vz += Math.sin(dist * 0.07) * push * 1.3;
          }
        }

        p.vx *= friction;
        p.vy *= friction;
        p.vz *= friction;

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;

        const rx = p.x * cosY + p.z * sinY;
        const rz = -p.x * sinY + p.z * cosY;
        const ry = p.y * cosX - rz * sinX;
        const finalZ = p.y * sinX + rz * cosX;

        const projScale = fov / (fov + finalZ + 40);
        const screenX = rx * projScale;
        const screenY = ry * projScale;
        const r = p.baseRadius * projScale;

        const quantAlpha = Math.round(activeFactor * 40) / 40;
        if (quantAlpha !== lastAppliedAlpha) {
          ctx.globalAlpha = quantAlpha;
          lastAppliedAlpha = quantAlpha;
        }

        const sprite = sprites[p.spriteIndex];
        const diameter = r * 2;
        ctx.drawImage(
          sprite,
          screenX - r,
          screenY - r,
          diameter,
          diameter,
        );
      }

      if (lastAppliedAlpha !== 1.0) {
        ctx.globalAlpha = 1.0;
      }
    };

    render(performance.now());

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(initialTimer);
      clearTimeout(safetyPulseTimer);
      clearInterval(intervalTimer);
      window.removeEventListener('vitraga:reveal', triggerInitialShockwave);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseleave', handleMouseLeave);
      container.removeEventListener('click', handleClick);
    };
  }, [isClient, scrollVanish]);

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col items-center justify-center select-none cursor-pointer w-full max-w-[680px] h-[400px] sm:h-[480px] md:h-[560px] lg:h-[640px] ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="size-full touch-none pointer-events-auto block"
        aria-label="Interactive magnetic particle Vitraga logo"
        role="img"
      />
    </div>
  );
}
