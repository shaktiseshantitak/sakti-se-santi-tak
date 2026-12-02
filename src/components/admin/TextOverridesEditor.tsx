import React from 'react';
import type { TextOverride } from '../../lib/textOverrides';

interface Props { value: TextOverride[]; onChange: (next: TextOverride[]) => void }

/** Control Panel: change any wording on the site by pairing "text as it is now" with "text it should become". */
export const TextOverridesEditor: React.FC<Props> = ({ value, onChange }) => {
  const set = (i: number, patch: Partial<TextOverride>) =>
    onChange(value.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  return (
    <div className="border border-[color:var(--c-border)] rounded-lg p-4 space-y-3 bg-white">
      <div>
        <h4 className="font-bold text-sm">कोई भी लेख बदलें (Find &amp; Replace)</h4>
        <p className="text-xs text-zinc-600 mt-1">
          वेबसाइट पर जो लेख जैसा दिख रहा है, वैसा ही बाईं तरफ़ लिखें और जो लिखा दिखाना है वह दाईं तरफ़ लिखें। यह पूरी साइट के हर पेज पर लागू होता है।
          Save करने के बाद साइट पर दिखेगा। नीचे वाली पूरी सूची में न मिलने वाले किसी भी लेख के लिए इसका उपयोग करें।
        </p>
      </div>
      {value.length === 0 && <p className="text-xs text-zinc-500">अभी कोई बदलाव नहीं जोड़ा गया है।</p>}
      {value.map((row, i) => (
        <div key={i} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-start">
          <input
            aria-label="Current text"
            className="border rounded px-2 py-1.5 text-sm w-full"
            placeholder="अभी का लेख"
            value={row.from}
            onChange={e => set(i, { from: e.target.value })}
          />
          <input
            aria-label="New text"
            className="border rounded px-2 py-1.5 text-sm w-full"
            placeholder="नया लेख (खाली छोड़ने पर लेख हट जाएगा)"
            value={row.to}
            onChange={e => set(i, { to: e.target.value })}
          />
          <button type="button" className="text-xs px-3 py-1.5 border rounded hover:bg-red-50" onClick={() => onChange(value.filter((_, k) => k !== i))}>
            हटाएँ
          </button>
        </div>
      ))}
      <button type="button" className="text-sm font-bold px-3 py-1.5 border rounded hover:bg-zinc-50" onClick={() => onChange([...value, { from: '', to: '' }])}>
        + नया बदलाव जोड़ें
      </button>
    </div>
  );
};
