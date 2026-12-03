/** Helpers for recipe pages. */

export { formatAmount, formatRange, formatRangeQty } from './format';

/** Heat for the quick-facts strip. Fan temps also show the conventional equivalent (+20°C), for US readers. */
export function formatHeat(c: number | undefined, type: 'fan' | 'conventional' | 'stone' | 'oil') {
  if (c === undefined) return undefined;
  const toF = (x: number) => Math.round(((x * 9) / 5 + 32) / 25) * 25;
  const label = type === 'oil' ? 'Oil' : type === 'stone' ? 'Stone' : 'Oven';
  if (type === 'fan') return { label, main: `${c}°C fan`, sub: `${c + 20}°C / ${toF(c + 20)}°F conventional` };
  return { label, main: `${c}°C`, sub: `${toF(c)}°F` };
}

/**
 * "10 to 12 min" -> "PT12M", "6 to 8 hours on low" -> "PT8H", "2 days (...)" -> "P2D".
 * Uses the top of a range. Returns undefined for anything more complicated, rather than guessing.
 */
export function isoFromPhrase(s: string | undefined): string | undefined {
  if (!s) return undefined;
  const core = s.replace(/\([^)]*\)/g, '').trim();
  const m = core.match(/^(?:about\s+)?(\d+(?:\.\d+)?)(?:\s+to\s+(\d+(?:\.\d+)?))?\s+(seconds?|secs?|min(?:ute)?s?|hours?|hrs?|days?)\b(.*)$/i);
  if (!m || /\d/.test(m[4])) return undefined;
  const n = Number(m[2] ?? m[1]);
  const u = m[3].toLowerCase();
  if (u.startsWith('s')) return `PT${n}S`;
  if (u.startsWith('m')) return `PT${n}M`;
  if (u.startsWith('h')) return `PT${n}H`;
  return `P${n}D`;
}

/** Pull plain-text steps out of the "## Steps" section of a recipe body. */
export function extractSteps(body: string | undefined): string[] {
  if (!body) return [];
  body = body.replace(/\r\n?/g, '\n');
  const section = body.split(/^##\s*Steps\s*$/im)[1]?.split(/^##\s/m)[0] ?? '';
  return section
    .split('\n')
    .map((l) => l.match(/^\s*\d+[.)]\s+(.*)$/)?.[1])
    .filter((s): s is string => !!s)
    .map((s) => s.replace(/[*_`]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim());
}

/** Matches [AMOUNT], [STEP], [INTRO: anything...] and similar. */
export const hasPlaceholder = (s: string) => /\[[A-Z][A-Z _-]*(:[^\]]*)?\]/.test(s);

/** "Serves 8", "Makes 20 filled macarons" */
export function yieldText(r: { servingsLabel: string; servings: number; servingsUnit?: string }) {
  return { label: r.servingsLabel, value: String(r.servings), unit: r.servingsUnit };
}
