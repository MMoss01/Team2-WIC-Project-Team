import type { ReactNode, Ref } from 'react';

export function PageHeading({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <header className="mb-8">
      <h1 className="font-display text-5xl leading-[1.05] tracking-tight italic md:text-6xl">{children}</h1>
      {sub && <p className="mt-4 max-w-2xl text-xl text-ink-soft">{sub}</p>}
    </header>
  );
}

/** One blurred ridgeline. Each is its own layer so drifting never re-runs the blur. */
function Ridge({ d, blur, opacity, dx, dy, time }: { d: string; blur: number; opacity: number; dx: string; dy: string; time: string }) {
  return (
    <svg
      viewBox="0 0 1440 500"
      preserveAspectRatio="none"
      className="drift absolute -bottom-[4vh] -left-[8vw] h-[60vh] w-[116vw]"
      style={{ '--dx': dx, '--dy': dy, '--time': time, opacity } as React.CSSProperties}
    >
      <defs>
        <filter id={`haze-${blur}`} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation={blur} />
        </filter>
        <linearGradient id={`ridge-${blur}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fb3cc" />
          <stop offset="1" stopColor="#c6dae6" />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#ridge-${blur})`} filter={`url(#haze-${blur})`} />
    </svg>
  );
}

/** Misty sky with slowly drifting light and hazy ridgelines along the bottom of the window. */
export function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#a9c5da_0%,#c9dce8_28%,#e6eff4_62%,#d3e2ec_100%)]" />
      <div
        className="drift absolute top-[2vh] left-[5vw] h-[60vh] w-[65vw] bg-[radial-gradient(closest-side,rgba(255,255,255,0.6),transparent)]"
        style={{ '--dx': '14vw', '--dy': '5vh', '--time': '24s' } as React.CSSProperties}
      />
      <div
        className="drift absolute top-[10vh] right-[-10vw] h-[70vh] w-[60vw] bg-[radial-gradient(closest-side,rgba(116,163,196,0.45),transparent)]"
        style={{ '--dx': '-11vw', '--dy': '7vh', '--time': '31s' } as React.CSSProperties}
      />
      <Ridge
        d="M-60,330 C120,300 230,150 380,130 C520,112 600,270 780,290 C960,310 1080,90 1240,70 C1360,56 1440,160 1520,200 L1520,560 L-60,560 Z"
        blur={22}
        opacity={0.55}
        dx="3vw"
        dy="1vh"
        time="26s"
      />
      <Ridge
        d="M-60,420 C160,410 300,330 470,340 C680,352 760,440 960,410 C1150,380 1260,270 1520,300 L1520,560 L-60,560 Z"
        blur={12}
        opacity={0.8}
        dx="-5vw"
        dy="1.6vh"
        time="19s"
      />
      <div className="grain absolute inset-0" />
    </div>
  );
}

/**
 * Region name above the brain, with a fine line dropping to the region.
 * Positioned by the CSS variables --x and --y (0..1 of the container), so the
 * 3D view can move it every frame without re-rendering.
 */
export function Callout({ name, x = 0.5, y = 0.5, ref }: { name: string; x?: number; y?: number; ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0"
      style={{ '--x': x, '--y': y } as React.CSSProperties}
      aria-hidden="true"
    >
      {/* Shifting by its own width × --x keeps the name inside the container. */}
      <div
        className="glass absolute top-0 flex h-12 items-center rounded-full px-5 font-display text-2xl whitespace-nowrap italic"
        style={{ left: 'calc(var(--x) * 100%)', transform: 'translateX(calc(var(--x) * -100%))' }}
      >
        {name}
      </div>
      <div
        className="absolute top-12 w-px bg-ink/60"
        style={{ left: 'calc(var(--x) * 100%)', height: 'max(0px, calc(var(--y) * 100% - 3rem))' }}
      />
      <div
        className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 bg-white ring-1 ring-ink/60"
        style={{ left: 'calc(var(--x) * 100%)', top: 'calc(var(--y) * 100%)' }}
      />
    </div>
  );
}

/** Region name that follows the pointer. */
export function HoverLabel({ name, x, y, width }: { name: string; x: number; y: number; width: number }) {
  return (
    <div
      className="pointer-events-none glass absolute z-10 rounded-full px-4 py-1.5 text-base font-medium whitespace-nowrap"
      style={{ left: Math.max(0, Math.min(x + 14, width - 210)), top: y + 16 }}
    >
      {name}
    </div>
  );
}
