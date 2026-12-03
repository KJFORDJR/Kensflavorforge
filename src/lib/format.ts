/** Shared by the server render and the in-browser servings toggle, so both round the same way. */

const METRIC = new Set(['g', 'kg', 'ml', 'l']);
const SPOONS = new Set(['tsp', 'tbsp']);
const FRACTIONS: [number, string][] = [
  [0, ''], [0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, ''],
];

/** 1.5 -> "1½", 0.25 -> "¼". Snaps to the nearest kitchen fraction in `allowed`. */
function fraction(n: number, allowed: number[]): string {
  let whole = Math.floor(n);
  let frac = n - whole;
  let best = FRACTIONS[0];
  for (const f of FRACTIONS) {
    if (!allowed.includes(f[0])) continue;
    if (Math.abs(f[0] - frac) < Math.abs(best[0] - frac)) best = f;
  }
  if (best[0] === 1) { whole += 1; best = FRACTIONS[0]; }
  if (!whole && !best[1]) return allowed.includes(0.125) ? '⅛' : '¼';
  return `${whole || ''}${best[1]}`;
}

const ALL = [0, 0.125, 0.25, 1 / 3, 0.5, 2 / 3, 0.75, 1];
const HALVES = [0, 0.5, 1];
const QUARTERS = [0, 0.25, 0.5, 0.75, 1];

/** Returns the amount and the unit to show (a small tbsp amount comes back as tsp). */
export function formatQty(n: number, unit = ''): { n: string; unit: string } {
  if (METRIC.has(unit)) {
    const r = n >= 10 ? Math.round(n) : Math.round(n * 10) / 10;
    return { n: String(r || 0.1), unit };
  }
  if (SPOONS.has(unit)) {
    if (unit === 'tbsp' && n < 0.99) return { n: fraction(n * 3, ALL), unit: 'tsp' };
    return { n: fraction(n, ALL), unit };
  }
  return { n: fraction(n, n < 1 ? QUARTERS : HALVES), unit };
}

export const formatAmount = (n: number, unit = '') => formatQty(n, unit).n;

/** "6 to 8" style ranges, with the unit to display. */
export function formatRangeQty(a: number, b: number | undefined, unit = ''): { text: string; unit: string } {
  const lo = formatQty(a, unit);
  if (b === undefined) return { text: lo.n, unit: lo.unit };
  const hi = formatQty(b, unit);
  // keep both ends in the same unit
  const u = lo.unit === hi.unit ? lo.unit : unit;
  const lo2 = u === lo.unit ? lo.n : formatAmount(a, u);
  const hi2 = u === hi.unit ? hi.n : formatAmount(b, u);
  return { text: lo2 === hi2 ? lo2 : `${lo2} to ${hi2}`, unit: u };
}

export const formatRange = (a: number, b: number | undefined, unit = '') => formatRangeQty(a, b, unit).text;
