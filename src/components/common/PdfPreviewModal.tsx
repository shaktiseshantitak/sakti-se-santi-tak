import React, { useEffect, useRef, useState } from 'react';
import { X, Lock, Loader2 } from 'lucide-react';
import { Book } from '../../types';
import { fetchEbookPreviewUrl } from '../../lib/ebookApi';

interface PdfPreviewModalProps {
  book: Book;
  onClose: () => void;
  onBuyClick: () => void;
}

// Real PDF preview. For books with a paid E-Book the server cuts the first
// N pages (set by the admin) out of the actual PDF; otherwise an
// admin-supplied sample PDF link is shown. Pages are drawn with pdf.js, which
// works on phones (an <iframe> PDF often shows only page 1 on mobile).
export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({ book, onClose, onBuyClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [message, setMessage] = useState<string>('');
  const [pageCount, setPageCount] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    let doc: any = null;

    (async () => {
      try {
        let url: string | undefined;
        if (book.hasEbook) {
          url = (await fetchEbookPreviewUrl(book.id)).url;
        } else {
          url = book.samplePdfUrl;
        }
        if (!url) throw new Error('No preview is available for this book yet.');

        const pdfjs: any = await import('pdfjs-dist');
        const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

        doc = await pdfjs.getDocument({ url }).promise;
        if (cancelled) return;
        setPageCount(doc.numPages);
        setStatus('ready');

        const host = containerRef.current;
        if (!host) return;
        host.innerHTML = '';
        const width = Math.max(260, Math.min(host.clientWidth || 600, 900));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        for (let n = 1; n <= doc.numPages; n++) {
          if (cancelled) return;
          const page = await doc.getPage(n);
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: (width / base.width) * dpr });
          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.style.width = `${width}px`;
          canvas.style.height = `${Math.floor((viewport.height / viewport.width) * width)}px`;
          canvas.style.maxWidth = '100%';
          canvas.className = 'mx-auto mb-3 shadow-md bg-white';
          canvas.setAttribute('role', 'img');
          canvas.setAttribute('aria-label', `${book.title} — preview page ${n} of ${doc.numPages}`);
          host.appendChild(canvas);
          await page.render({ canvasContext: canvas.getContext('2d')!, canvas, viewport }).promise;
        }
      } catch (err: any) {
        if (cancelled) return;
        setStatus('error');
        setMessage(err?.message || 'The preview could not be loaded. Please try again.');
      }
    })();

    return () => {
      cancelled = true;
      try { doc?.destroy?.(); } catch { /* ignore */ }
    };
  }, [book.id, book.hasEbook, book.samplePdfUrl]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-0 sm:p-4" role="dialog" aria-modal="true" aria-label={`${book.title} का निःशुल्क पूर्वावलोकन`}>
      <div className="bg-[color:var(--c-page)] w-full h-full sm:h-[90vh] sm:max-w-3xl sm:rounded-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[color:var(--c-accent)]/40">
          <div className="min-w-0">
            <p className="font-bold text-sm truncate text-[color:var(--c-primary)]">{book.title}</p>
            <p className="text-[11px] text-zinc-500">
              {status === 'ready' && pageCount > 0 ? `निःशुल्क पूर्वावलोकन — पहले ${pageCount} पृष्ठ` : 'निःशुल्क पूर्वावलोकन'}
            </p>
          </div>
          <button onClick={onClose} aria-label="बंद करें" className="p-2 rounded-full hover:bg-black/5">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 bg-zinc-100 dark:bg-zinc-900">
          {status === 'loading' && (
            <div className="h-full flex items-center justify-center text-sm text-zinc-500 gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> पूर्वावलोकन लोड हो रहा है…
            </div>
          )}
          {status === 'error' && (
            <div className="h-full flex items-center justify-center text-center text-sm text-rose-700 px-6">{message}</div>
          )}
          <div ref={containerRef} />
          {status === 'ready' && (
            <div className="text-center text-xs text-zinc-500 py-4 flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> शेष पुस्तक खरीदने के बाद उपलब्ध होगी।
            </div>
          )}
        </div>

        {book.hasEbook && (
          <div className="p-3 border-t border-[color:var(--c-accent)]/40 flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-[color:var(--c-primary)]">ई-बुक ₹{book.ebookPrice}</span>
            <button onClick={onBuyClick} className="px-4 py-2 rounded-xl bg-[color:var(--c-primary)] text-amber-100 text-sm font-bold">
              ई-बुक खरीदें
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
