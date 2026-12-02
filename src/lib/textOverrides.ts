// "Change any text" list from the Control Panel: every visible piece of wording on the public site
// can be replaced by writing the text as it appears today and the text it should become.
export interface TextOverride { from: string; to: string }

const MAX_ROWS = 300;
const MAX_LEN = 600;

export function cleanTextOverrides(raw: unknown): TextOverride[] {
  if (!Array.isArray(raw)) return [];
  const out: TextOverride[] = [];
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const from = typeof (r as any).from === 'string' ? (r as any).from.trim().slice(0, MAX_LEN) : '';
    const to = typeof (r as any).to === 'string' ? (r as any).to.slice(0, MAX_LEN) : '';
    if (from && from !== to) out.push({ from, to });
    if (out.length >= MAX_ROWS) break;
  }
  return out;
}

export function overrideMap(list: unknown): Map<string, string> {
  return new Map(cleanTextOverrides(list).map(o => [o.from, o.to]));
}

/** Returns the replacement for a piece of text, keeping the spaces around it. */
export function replaceText(text: string, map: Map<string, string>): string {
  if (!text || map.size === 0) return text;
  const trimmed = text.trim();
  const hit = map.get(trimmed);
  if (hit === undefined) return text;
  const lead = text.slice(0, text.indexOf(trimmed));
  const tail = text.slice(lead.length + trimmed.length);
  return lead + hit + tail;
}
