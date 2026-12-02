import { extractGoogleDriveFileId } from './googleDrive';

export interface ImageUrlCheck {
  /** The value to store ('' = nothing). Only https:// links, site-relative paths or uploaded data:image are ever returned. */
  url: string;
  /** Friendly explanation shown to the admin (e.g. "Drive link was converted"). */
  note?: string;
  /** Why the text could not be used. When set, `url` is '' and nothing should be saved. */
  error?: string;
}

const isDriveHost = (u: string) => /^https?:\/\/(drive|docs)\.google\.com\//i.test(u) || /^https?:\/\/drive\.usercontent\.google\.com\//i.test(u);

/**
 * Turns whatever the admin pasted into a safe, directly-usable image address.
 *  - Google Drive "share" links are web PAGES, not pictures, so a plain <img> can never show them.
 *    They are converted to the direct picture address of the same file.
 *  - http:// (insecure), javascript:, data:text/html and anything else odd is refused.
 */
export const normalizeImageUrl = (raw: string): ImageUrlCheck => {
  const t = (raw || '').trim();
  if (!t) return { url: '' };

  if (isDriveHost(t)) {
    if (/\/drive\/folders\//i.test(t) || /\/folders\//i.test(t)) {
      return { url: '', error: 'यह Google Drive का folder link है। किसी एक photo का link चाहिए (photo पर Right-click → Share → Copy link)।' };
    }
    const id = extractGoogleDriveFileId(t);
    if (!id) return { url: '', error: 'Google Drive link समझ नहीं आया। photo का Share link दोबारा copy करें।' };
    return {
      url: `https://lh3.googleusercontent.com/d/${id}`,
      note: 'Google Drive link को सीधे image link में बदल दिया गया। ध्यान दें: photo का Share “Anyone with the link” पर होना चाहिए — सबसे पक्का तरीका ऊपर का “फ़ोटो अपलोड करें” बटन है।',
    };
  }

  if (/^https:\/\/[^\s]+$/i.test(t)) return { url: t };
  if (/^\/[^\s/][^\s]*$/.test(t)) return { url: t }; // site-relative path (/images/x.jpg)
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$/i.test(t)) return { url: t };

  if (/^http:\/\//i.test(t)) return { url: '', error: 'सिर्फ़ https:// वाला link चलता है (http:// असुरक्षित है)।' };
  return { url: '', error: 'यह सही image link नहीं है। https:// से शुरू होने वाला link डालें, या “फ़ोटो अपलोड करें” दबाएँ।' };
};
