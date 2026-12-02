import React, { useEffect, useRef, useState } from 'react';
import { Upload, X, ImageOff } from 'lucide-react';
import { normalizeImageUrl } from '../../utils/imageUrl';

interface Props {
  value: string;
  onChange: (url: string) => void;
  /** Uploads the chosen file to storage and (on success) calls onChange with the new link. */
  onUploadFile: (file: File) => void;
  busy?: boolean;
  placeholder?: string;
}

/**
 * One image field for the whole Control Panel:
 *   ① upload a photo from the phone/computer (best),  ② or paste a link.
 * Google Drive "share" links are converted to direct picture links; unsafe or
 * unusable text is refused with a clear reason instead of silently failing.
 */
export const ImageUrlField: React.FC<Props> = ({ value, onChange, onUploadFile, busy, placeholder }) => {
  const [text, setText] = useState(value || '');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [broken, setBroken] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setText(value || ''); setBroken(false); }, [value]);

  const commit = (raw: string) => {
    const r = normalizeImageUrl(raw);
    if (r.error) { setError(r.error); setNote(''); return; }
    setError(''); setNote(r.note || '');
    setText(r.url);
    if (r.url !== (value || '')) onChange(r.url);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 shrink-0 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex items-center justify-center">
          {value && !broken
            ? <img src={value} alt="" className="w-full h-full object-cover" onError={() => setBroken(true)} onLoad={() => setBroken(false)} />
            : <ImageOff className="w-5 h-5 text-zinc-400" aria-hidden="true" />}
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) onUploadFile(f); e.target.value = ''; }} />
            <button type="button" disabled={busy} onClick={() => fileRef.current?.click()}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-[11px] font-bold flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" /> {busy ? 'अपलोड हो रहा है…' : 'फ़ोटो अपलोड करें'}
            </button>
            {value && (
              <button type="button" onClick={() => { setText(''); setNote(''); setError(''); onChange(''); }}
                className="px-2.5 py-1.5 rounded-lg border border-rose-300 text-rose-700 text-[11px] font-bold flex items-center gap-1">
                <X className="w-3.5 h-3.5" /> हटाएँ
              </button>
            )}
          </div>
          <input
            type="text"
            value={text}
            placeholder={placeholder || 'या photo का link यहाँ paste करें (https://… / Google Drive link)'}
            onChange={e => { setText(e.target.value); setError(''); setNote(''); }}
            onBlur={() => commit(text)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit(text); } }}
            onPaste={e => { const p = e.clipboardData.getData('text'); if (p) { e.preventDefault(); setText(p); commit(p); } }}
            className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-[11px] font-mono"
          />
        </div>
      </div>
      {error && <p role="alert" className="text-[11px] text-rose-700">{error}</p>}
      {!error && note && <p className="text-[11px] text-emerald-700">{note}</p>}
      {!error && broken && value && (
        <p className="text-[11px] text-amber-700">यह link image की तरह नहीं खुल रहा (Drive में photo “Anyone with the link” पर share करें, या सीधे अपलोड करें)।</p>
      )}
    </div>
  );
};
