import Link from 'next/link';

type Tone = 'light' | 'dark';

/** The ExitFlow mark: an E whose bottom bar leaves through an arrow. */
export function ExitFlowMark({ size = 28, tone = 'dark' }: { size?: number; tone?: Tone }) {
  const body = tone === 'light' ? '#FFFFFF' : '#12306B';
  const arrow = tone === 'light' ? '#34D399' : '#0E9F6E';
  return (
    <svg viewBox="4 6 58 58" width={size} height={size} aria-hidden="true" className="flex-none">
      <rect x="8" y="8" width="11" height="34.5" rx="3" fill={body} />
      <rect x="8" y="8" width="38" height="11" rx="3" fill={body} />
      <rect x="8" y="26.5" width="28" height="11" rx="3" fill={body} />
      <path d="M11 45.5H38V40L58 51L38 62V56.5H11A3 3 0 0 1 8 53.5V48.5A3 3 0 0 1 11 45.5Z" fill={arrow} />
    </svg>
  );
}

export function ExitFlowLogo({
  tone = 'dark',
  size = 28,
  href = '/',
  className = '',
}: {
  tone?: Tone;
  size?: number;
  href?: string;
  className?: string;
}) {
  return (
    <Link href={href} aria-label="ExitFlow home" className={`flex items-center gap-2.5 ${className}`}>
      <ExitFlowMark size={size} tone={tone} />
      <span
        className={`font-display font-semibold leading-none tracking-tightest ${tone === 'light' ? 'text-white' : 'text-navy'}`}
        style={{ fontSize: Math.round(size * 0.75) }}
      >
        ExitFlow
      </span>
    </Link>
  );
}
