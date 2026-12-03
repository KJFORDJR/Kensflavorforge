/** 18, 30 -> { t: "6:30", p: "PM" }. Minutes only when they aren't :00. */
function clock(h: number, m: number) {
  const p = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 || 12;
  return { t: m ? `${h12}:${String(m).padStart(2, '0')}` : String(h12), p };
}

/**
 * Plain stream times: "6 to 9 PM", "11 AM to 2 PM", "6:30 to 9 PM", or "6 PM" with no end.
 * AM/PM is written once when both ends share it.
 */
export function clockRange(h1: number, m1: number, h2?: number, m2 = 0): string {
  const a = clock(h1, m1);
  if (h2 === undefined) return `${a.t} ${a.p}`;
  const b = clock(h2, m2);
  return a.p === b.p ? `${a.t} to ${b.t} ${b.p}` : `${a.t} ${a.p} to ${b.t} ${b.p}`;
}

/** "18:00" -> [18, 0], or undefined if it isn't a clock time. */
export function parseClock(v?: string): [number, number] | undefined {
  const m = v?.trim().match(/^(\d{1,2}):(\d{2})$/);
  return m ? [+m[1], +m[2]] : undefined;
}
