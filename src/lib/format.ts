export function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

/** Demo records list the surname first ("Ayornu Derrick Otu"), so a three-part name uses the middle one. */
export function firstName(full: string) {
  const parts = full.trim().split(/\s+/);
  return parts.length === 3 ? parts[1] : parts[0];
}

export function officerName(label?: string) {
  return (label || '').replace(/\s*\(.*\)\s*$/, '').replace(/^(Mrs|Mr|Ms|Dr|Prof)\.?\s+/, '');
}

export function when(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function day(iso?: string, withYear = true) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) });
}

/** "Today, 14:05", "Yesterday", or "13 May". */
export function relative(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const days = Math.floor((new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (days === 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  if (days < 7) return `${days} days ago`;
  return day(iso, d.getFullYear() !== now.getFullYear());
}

export function initials(name: string) {
  const p = name.split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] || '') + (p[p.length > 1 ? 1 : 0]?.[0] || '')).toUpperCase();
}

export function ghs(n: number) {
  return `GHS ${n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function fileSize(bytes?: number) {
  if (!bytes) return '';
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
