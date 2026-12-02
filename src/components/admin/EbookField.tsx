import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

interface EbookFieldProps {
  filePath: string;
  price: number | '';
  previewPages: number;
  onFilePath: (path: string) => void;
  onPrice: (price: number | '') => void;
  onPreviewPages: (n: number) => void;
}

const MAX_BYTES = 50 * 1024 * 1024; // Supabase Storage default per-file limit

// Control Panel field for the REAL paid e-book. The PDF goes to the private
// "ebooks" bucket (migration 030); customers can never reach it directly.
export const EbookField: React.FC<EbookFieldProps> = ({ filePath, price, previewPages, onFilePath, onPrice, onPreviewPages }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Sirf PDF file upload karein.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('File 50 MB se badi hai. PDF ko compress karke dobara try karein.');
      return;
    }
    setBusy(true);
    try {
      const id = (crypto as any).randomUUID ? (crypto as any).randomUUID() : String(Date.now());
      const path = `books/${id}.pdf`;
      const { error: upErr } = await supabase.storage.from('ebooks').upload(path, file, { contentType: 'application/pdf', upsert: false });
      if (upErr) throw upErr;
      onFilePath(path);
    } catch (err: any) {
      setError(`Upload fail hua: ${err?.message || 'unknown error'}. Check karein ki migration 030 run ho chuki hai aur aap admin hain.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-4 bg-amber-50/60 dark:bg-amber-950/20 rounded-2xl border border-amber-300/60 space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-xs text-amber-950 dark:text-amber-300">Paid E-Book (asli PDF)</span>
        {filePath && price !== '' ? (
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-300">Live</span>
        ) : (
          <span className="text-[10px] text-zinc-500">File aur daam dono chahiye</span>
        )}
      </div>
      <p className="text-[11px] text-zinc-600">
        Poori PDF yahan upload karein. Ye private rehti hai — customer ko sirf khareedne ke baad download milta hai.
        Khareedne se pehle visitor ko sirf shuru ke kuch pages free dikhte hain.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <label className="text-[11px] font-bold">
          E-Book ka daam (₹)
          <input
            type="number" min={0} step="1"
            value={price}
            onChange={e => onPrice(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
            className="mt-1 w-full px-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs"
            placeholder="jaise 199"
          />
        </label>
        <label className="text-[11px] font-bold">
          Free preview pages
          <input
            type="number" min={1} max={20} step="1"
            value={previewPages}
            onChange={e => onPreviewPages(Math.min(20, Math.max(1, Number(e.target.value) || 6)))}
            className="mt-1 w-full px-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className={`cursor-pointer px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] rounded-xl ${busy ? 'opacity-60 pointer-events-none' : ''}`}>
          {busy ? 'Upload ho raha hai…' : filePath ? 'PDF badlein' : 'E-Book PDF upload karein'}
          <input type="file" accept="application/pdf,.pdf" onChange={handleUpload} className="hidden" />
        </label>
        {filePath && (
          <>
            <span className="text-[10px] font-mono text-zinc-500 truncate max-w-[55%]">{filePath}</span>
            <button type="button" onClick={() => onFilePath('')} className="px-2.5 py-1.5 text-[10px] text-rose-600 border border-rose-200 rounded-xl font-bold">
              Hatayein
            </button>
          </>
        )}
      </div>
      {error && <p className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2">{error}</p>}
    </div>
  );
};
