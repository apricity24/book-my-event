import type { ReactNode } from 'react';
import type { Category } from '../../api/types';

interface Palette {
  bg: string;
  a: string;
  b: string;
  c: string;
}

const PALETTES: Record<Category, Palette> = {
  concert: { bg: '#1d2740', a: '#f2b866', b: '#e2481d', c: '#f6efe0' },
  conference: { bg: '#24493f', a: '#d9e8c4', b: '#e2b04a', c: '#f6efe0' },
  sports: { bg: '#1d4770', a: '#f6efe0', b: '#8fc1e8', c: '#e2481d' },
  theatre: { bg: '#52202b', a: '#e9c27a', b: '#7a2d3d', c: '#f6e3b4' },
  comedy: { bg: '#f0b429', a: '#14120e', b: '#fff6d6', c: '#e2481d' },
  festival: { bg: '#2b2340', a: '#f6c26b', b: '#f08a5d', c: '#f6efe0' },
  workshop: { bg: '#c4714a', a: '#f6e7d4', b: '#8a4528', c: '#2a1a12' },
};

const hash = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** Small deterministic PRNG so an event always gets the same artwork. */
function createRandom(seed: string) {
  let state = hash(seed) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Random = () => number;
const between = (r: Random, min: number, max: number) => Math.round(min + r() * (max - min));

const W = 400;
const H = 250;

const art: Record<Category, (p: Palette, r: Random) => ReactNode> = {
  // Sound rings radiating from a point
  concert(p, r) {
    const cx = between(r, 60, 340);
    const cy = between(r, 80, 230);
    return [0, 1, 2, 3, 4, 5].map((i) => (
      <circle
        key={i}
        cx={cx}
        cy={cy}
        r={26 + i * 34}
        fill="none"
        stroke={[p.a, p.b, p.c][i % 3]}
        strokeWidth={i === 0 ? 14 : 5 + (i % 2) * 5}
      />
    ));
  },
  // A skyline of columns
  conference(p, r) {
    const cols = 9;
    const width = W / cols;
    return Array.from({ length: cols }, (_, i) => {
      const height = between(r, 70, 210);
      return (
        <rect
          key={i}
          x={i * width + 3}
          y={H - height}
          width={width - 6}
          height={height}
          fill={[p.a, p.b, p.c][between(r, 0, 2)]}
          opacity={i % 2 ? 1 : 0.85}
        />
      );
    });
  },
  // Pitch markings
  sports(p, r) {
    const cx = between(r, 150, 250);
    return (
      <g fill="none" stroke={p.a} strokeWidth="5">
        <rect x="24" y="24" width={W - 48} height={H - 48} />
        <line x1={cx} y1="24" x2={cx} y2={H - 24} />
        <circle cx={cx} cy={H / 2} r="46" />
        <circle cx={cx} cy={H / 2} r="8" fill={p.c} stroke="none" />
        <rect x="24" y="85" width="56" height="80" stroke={p.b} />
        <rect x={W - 80} y="85" width="56" height="80" stroke={p.b} />
      </g>
    );
  },
  // Curtain folds, a stage floor and a spotlight cone
  theatre(p, r) {
    const folds = 8;
    const width = W / folds;
    const x = between(r, 150, 250);
    return (
      <>
        {Array.from({ length: folds }, (_, i) => (
          <rect key={i} x={i * width} y="0" width={width} height={H} fill={i % 2 ? p.b : 'none'} />
        ))}
        <polygon
          points={`${x - 14},0 ${x + 14},0 ${x + 110},200 ${x - 110},200`}
          fill={p.c}
          opacity="0.2"
        />
        <rect x="0" y="200" width={W} height="50" fill={p.a} />
        <ellipse cx={x} cy="205" rx="110" ry="12" fill={p.c} />
      </>
    );
  },
  // Big friendly circles and a grin
  comedy(p, r) {
    const cx = between(r, 150, 250);
    return (
      <>
        <circle cx={cx} cy="120" r="92" fill={p.b} />
        <circle cx={cx - 30} cy="98" r="9" fill={p.a} />
        <circle cx={cx + 30} cy="98" r="9" fill={p.a} />
        <path
          d={`M ${cx - 46} 134 Q ${cx} 190 ${cx + 46} 134`}
          fill="none"
          stroke={p.a}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle cx={between(r, 20, 90)} cy={between(r, 30, 220)} r="26" fill={p.c} />
        <circle cx={between(r, 310, 380)} cy={between(r, 30, 220)} r="18" fill={p.a} />
      </>
    );
  },
  // Strings of lanterns
  festival(p, r) {
    return Array.from({ length: 7 }, (_, i) => {
      const x = 30 + i * 56 + between(r, -8, 8);
      const drop = between(r, 50, 150);
      const radius = between(r, 16, 26);
      return (
        <g key={i}>
          <line x1={x} y1="0" x2={x} y2={drop} stroke={p.c} strokeWidth="2" />
          <ellipse
            cx={x}
            cy={drop + radius}
            rx={radius}
            ry={radius * 1.25}
            fill={[p.a, p.b][i % 2]}
          />
          <rect x={x - 6} y={drop - 4} width="12" height="8" fill={p.c} />
        </g>
      );
    });
  },
  // Pots on a shelf
  workshop(p, r) {
    const pots = [0, 1, 2].map((i) => {
      const w = between(r, 70, 110);
      const h = between(r, 80, 150);
      return { x: 40 + i * 120, w, h, fill: [p.a, p.b, p.c][i] };
    });
    return (
      <>
        <rect x="0" y="200" width={W} height="50" fill={p.b} />
        {pots.map((pot, i) => (
          <g key={i}>
            <rect
              x={pot.x}
              y={200 - pot.h}
              width={pot.w}
              height={pot.h}
              rx={pot.w / 2.4}
              fill={pot.fill}
            />
            <rect
              x={pot.x + pot.w * 0.22}
              y={200 - pot.h - 12}
              width={pot.w * 0.56}
              height="16"
              rx="6"
              fill={pot.fill}
            />
          </g>
        ))}
      </>
    );
  },
};

interface EventCoverProps {
  category: Category;
  /** Usually the event code; the same seed always yields the same artwork. */
  seed: string;
  className?: string;
}

export function EventCover({ category, seed, className = '' }: EventCoverProps) {
  const palette = PALETTES[category];
  const random = createRandom(`${category}:${seed}`);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`block h-full w-full ${className}`}
    >
      <rect width={W} height={H} fill={palette.bg} />
      {art[category](palette, random)}
    </svg>
  );
}
