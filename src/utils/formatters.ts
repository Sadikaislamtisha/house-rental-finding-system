/**
 * Formats an integer amount in Bangladeshi Taka with South Asian grouping (e.g. 1,15,000).
 */
export function formatBDT(amount: number): string {
  const safe = Math.round(amount);
  return `৳${safe.toLocaleString('en-IN')}`;
}

/**
 * Generates an array of upcoming Dhaka tour dates starting tomorrow.
 */
export function getUpcomingDates(count = 7): { iso: string; dayShort: string; dateNum: string; fullLabel: string }[] {
  const result: { iso: string; dayShort: string; dateNum: string; fullLabel: string }[] = [];
  const base = new Date();
  for (let i = 1; i <= count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const dayShort = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dateNum = String(d.getDate());
    const fullLabel = d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    result.push({
      iso: d.toISOString().slice(0, 10),
      dayShort,
      dateNum,
      fullLabel,
    });
  }
  return result;
}

export function generateSmartLockboxPin(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 900000;
  }
  return String(100000 + Math.abs(hash)).slice(0, 6);
}

export function generateBookingRef(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `RE-DHK-${suffix}`;
}
