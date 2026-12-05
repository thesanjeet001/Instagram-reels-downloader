'use client';

interface Snowflake {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  drift: string;
  spin: string;
}

const SNOWFLAKES: readonly Snowflake[] = [
  { id: 1, left: '3%', size: 16, duration: '11s', delay: '-2s', opacity: 0.6, drift: '22px', spin: '180deg' },
  { id: 2, left: '8%', size: 12, duration: '14s', delay: '-7s', opacity: 0.5, drift: '-18px', spin: '-220deg' },
  { id: 3, left: '14%', size: 18, duration: '10.5s', delay: '-4s', opacity: 0.65, drift: '24px', spin: '240deg' },
  { id: 4, left: '20%', size: 11, duration: '15s', delay: '-11s', opacity: 0.45, drift: '-16px', spin: '-160deg' },
  { id: 5, left: '26%', size: 14, duration: '12s', delay: '-1s', opacity: 0.55, drift: '18px', spin: '200deg' },
  { id: 6, left: '32%', size: 19, duration: '13s', delay: '-8s', opacity: 0.62, drift: '-22px', spin: '-260deg' },
  { id: 7, left: '38%', size: 11, duration: '16s', delay: '-5s', opacity: 0.45, drift: '14px', spin: '150deg' },
  { id: 8, left: '44%', size: 15, duration: '11.5s', delay: '-9s', opacity: 0.58, drift: '-20px', spin: '-210deg' },
  { id: 9, left: '50%', size: 13, duration: '13.5s', delay: '-3s', opacity: 0.55, drift: '22px', spin: '190deg' },
  { id: 10, left: '56%', size: 17, duration: '10.5s', delay: '-6s', opacity: 0.65, drift: '-17px', spin: '-240deg' },
  { id: 11, left: '62%', size: 12, duration: '14.5s', delay: '-12s', opacity: 0.48, drift: '16px', spin: '170deg' },
  { id: 12, left: '68%', size: 15, duration: '12.5s', delay: '-2.5s', opacity: 0.56, drift: '-24px', spin: '-200deg' },
  { id: 13, left: '74%', size: 19, duration: '11s', delay: '-10s', opacity: 0.62, drift: '18px', spin: '250deg' },
  { id: 14, left: '80%', size: 11, duration: '15.5s', delay: '-4.5s', opacity: 0.46, drift: '-15px', spin: '-180deg' },
  { id: 15, left: '86%', size: 16, duration: '12s', delay: '-8.5s', opacity: 0.6, drift: '20px', spin: '220deg' },
  { id: 16, left: '92%', size: 13, duration: '13s', delay: '-1.5s', opacity: 0.52, drift: '-18px', spin: '-190deg' },
  { id: 17, left: '11%', size: 13, duration: '17s', delay: '-13s', opacity: 0.42, drift: '15px', spin: '160deg' },
  { id: 18, left: '47%', size: 17, duration: '16.5s', delay: '-14s', opacity: 0.48, drift: '-18px', spin: '-230deg' },
  { id: 19, left: '71%', size: 12, duration: '18s', delay: '-5.5s', opacity: 0.44, drift: '14px', spin: '175deg' },
  { id: 20, left: '96%', size: 15, duration: '14s', delay: '-9.5s', opacity: 0.54, drift: '-16px', spin: '-210deg' },
];

function SnowflakeIcon({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2v20" />
      <path d="M4.93 7l14.14 10" />
      <path d="M19.07 7L4.93 17" />
      <path d="M9.5 4.5L12 7l2.5-2.5" />
      <path d="M9.5 19.5L12 17l2.5 2.5" />
      <path d="M5 10l2.5-1.5L6.5 6" />
      <path d="M19 14l-2.5 1.5L17.5 18" />
      <path d="M17.5 6l-1 2.5L19 10" />
      <path d="M6.5 18l1-2.5L5 14" />
    </svg>
  );
}

export function SnowfallOverlay() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
      aria-hidden="true"
    >
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="snowflake-crystal"
          style={
            {
              left: flake.left,
              opacity: flake.opacity,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
              '--snow-drift': flake.drift,
              '--snow-spin': flake.spin,
            } as React.CSSProperties
          }
        >
          <SnowflakeIcon size={flake.size} />
        </span>
      ))}
    </div>
  );
}
