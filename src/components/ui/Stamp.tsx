import type { ClearanceRecord } from '@/lib/clearance-ledger';

export type StampState = 'cleared' | 'hold' | 'waiting';

export function stampStateOf(record?: ClearanceRecord): StampState {
  if (record?.status === 'approved') return 'cleared';
  if (record?.status === 'rejected') return 'hold';
  return 'waiting';
}

/** Initials of an officer name such as "Mrs. Linda Mensah (CFO)" → "LM". */
export function officerInitials(name?: string): string {
  if (!name) return '';
  const clean = name.replace(/\(.*?\)/g, '').replace(/\b(Mrs|Mr|Ms|Dr|Prof)\.?\s+/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length < 2) return (parts[0]?.slice(0, 2) || '').toUpperCase();
  return ((parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '')).toUpperCase();
}

export function stampDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase();
}

const ROTATIONS = [-8, 5, -3, 7, -6];

/**
 * The signature rubber stamp. Cleared = solid green ring with officer initials and date,
 * hold = dashed amber ring, waiting = dotted grey ring. State is always spelled out
 * through the accessible label, never by colour alone.
 */
export function Stamp({
  state,
  initials,
  date,
  index = 0,
  size = 56,
  label,
}: {
  state: StampState;
  initials?: string;
  date?: string;
  index?: number;
  size?: number;
  label?: string;
}) {
  const rot = state === 'waiting' ? 0 : ROTATIONS[index % ROTATIONS.length];
  const fs = size >= 56 ? 10 : size >= 44 ? 9 : 7;
  const aria =
    label ??
    (state === 'cleared' ? `Cleared${date ? ` on ${date}` : ''}` : state === 'hold' ? 'On hold' : 'Waiting');
  const base = 'flex flex-none flex-col items-center justify-center rounded-full text-center font-bold leading-[1.15]';
  const style = { width: size, height: size, transform: `rotate(${rot}deg)`, fontSize: fs };

  if (state === 'cleared')
    return (
      <div role="img" aria-label={aria} className={`${base} border-2 border-cleared text-cleared-stamp`} style={style}>
        <span>{initials}</span>
        {date && <span>{date}</span>}
      </div>
    );
  if (state === 'hold')
    return (
      <div role="img" aria-label={aria} className={`${base} border-2 border-dashed border-hold text-hold-ink`} style={{ ...style, fontSize: fs + 1 }}>
        HOLD
      </div>
    );
  return <div role="img" aria-label={aria} className={`${base} border-2 border-dotted border-waiting-dot text-ink-muted`} style={style} />;
}
