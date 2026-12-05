'use client';

interface Snowflake {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  drift: string;
  tint: 'violet' | 'ice';
}

const SNOWFLAKES: readonly Snowflake[] = [
  { id: 1, left: '4%', size: 7, duration: '11s', delay: '-2s', opacity: 0.55, drift: '18px', tint: 'violet' },
  { id: 2, left: '9%', size: 5, duration: '14s', delay: '-7s', opacity: 0.45, drift: '-14px', tint: 'ice' },
  { id: 3, left: '15%', size: 8, duration: '10s', delay: '-4s', opacity: 0.6, drift: '22px', tint: 'violet' },
  { id: 4, left: '21%', size: 5, duration: '15s', delay: '-11s', opacity: 0.4, drift: '-16px', tint: 'ice' },
  { id: 5, left: '27%', size: 6, duration: '12s', delay: '-1s', opacity: 0.5, drift: '15px', tint: 'violet' },
  { id: 6, left: '33%', size: 9, duration: '13s', delay: '-8s', opacity: 0.55, drift: '-20px', tint: 'ice' },
  { id: 7, left: '39%', size: 5, duration: '16s', delay: '-5s', opacity: 0.4, drift: '12px', tint: 'violet' },
  { id: 8, left: '45%', size: 7, duration: '11.5s', delay: '-9s', opacity: 0.5, drift: '-18px', tint: 'ice' },
  { id: 9, left: '51%', size: 6, duration: '13.5s', delay: '-3s', opacity: 0.55, drift: '20px', tint: 'violet' },
  { id: 10, left: '57%', size: 8, duration: '10.5s', delay: '-6s', opacity: 0.6, drift: '-15px', tint: 'ice' },
  { id: 11, left: '63%', size: 5, duration: '14.5s', delay: '-12s', opacity: 0.45, drift: '14px', tint: 'violet' },
  { id: 12, left: '69%', size: 7, duration: '12.5s', delay: '-2.5s', opacity: 0.5, drift: '-22px', tint: 'ice' },
  { id: 13, left: '75%', size: 9, duration: '11s', delay: '-10s', opacity: 0.55, drift: '16px', tint: 'violet' },
  { id: 14, left: '81%', size: 5, duration: '15.5s', delay: '-4.5s', opacity: 0.45, drift: '-14px', tint: 'ice' },
  { id: 15, left: '87%', size: 7, duration: '12s', delay: '-8.5s', opacity: 0.55, drift: '19px', tint: 'violet' },
  { id: 16, left: '93%', size: 6, duration: '13s', delay: '-1.5s', opacity: 0.5, drift: '-17px', tint: 'ice' },
  { id: 17, left: '12%', size: 6, duration: '17s', delay: '-13s', opacity: 0.38, drift: '14px', tint: 'ice' },
  { id: 18, left: '48%', size: 8, duration: '16.5s', delay: '-14s', opacity: 0.42, drift: '-16px', tint: 'violet' },
  { id: 19, left: '72%', size: 5, duration: '18s', delay: '-5.5s', opacity: 0.38, drift: '12px', tint: 'violet' },
  { id: 20, left: '96%', size: 7, duration: '14s', delay: '-9.5s', opacity: 0.48, drift: '-15px', tint: 'ice' },
];

export function SnowfallOverlay() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
      aria-hidden="true"
    >
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className={
            flake.tint === 'violet' ? 'snowflake snowflake-violet' : 'snowflake snowflake-ice'
          }
          style={
            {
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              '--snow-drift': flake.drift,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
