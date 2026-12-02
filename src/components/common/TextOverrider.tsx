import type React from 'react';
import { useEffect } from 'react';
import { useBooks } from '../../context/BookContext';
import { overrideMap, replaceText } from '../../lib/textOverrides';

const ATTRS = ['placeholder', 'title', 'alt', 'aria-label'];

/** Applies the Control Panel "Change any text" list to the public pages. Does nothing when the list is empty. */
export const TextOverrider: React.FC<{ disabled?: boolean }> = ({ disabled }) => {
  const { siteSettings } = useBooks();
  const list = (siteSettings as any)?.textOverrides;

  useEffect(() => {
    const map = overrideMap(list);
    if (disabled || map.size === 0) return;

    const applyTo = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) {
        const n = root as Text;
        const next = replaceText(n.nodeValue || '', map);
        if (next !== n.nodeValue) n.nodeValue = next;
        return;
      }
      if (root.nodeType !== Node.ELEMENT_NODE) return;
      const el = root as Element;
      if (el.closest('[data-no-override], script, style, textarea, input[type="password"]')) return;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        const t = node as Text;
        const parent = t.parentElement;
        if (parent && !parent.closest('[data-no-override], script, style, textarea')) {
          const next = replaceText(t.nodeValue || '', map);
          if (next !== t.nodeValue) t.nodeValue = next;
        }
        node = walker.nextNode();
      }
      el.querySelectorAll('[placeholder],[title],[alt],[aria-label]').forEach(e => {
        for (const a of ATTRS) {
          const v = e.getAttribute(a);
          if (v) { const nv = replaceText(v, map); if (nv !== v) e.setAttribute(a, nv); }
        }
      });
    };

    let queued = false;
    const run = () => {
      queued = false;
      applyTo(document.body);
    };
    const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
    run();
    const obs = new MutationObserver(schedule);
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => obs.disconnect();
  }, [list, disabled]);

  return null;
};
