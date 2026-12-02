/**
 * Control-Panel-editable CARD LISTS (articles / questions) for the
 * Gayatri Secrets and Curiosity pages.
 *
 *  - not saved yet          -> the built-in cards (site looks exactly as before)
 *  - saved list with cards  -> those cards, in that order
 *  - saved EMPTY list       -> that section is hidden (admin deleted every card)
 *
 * Safety: only the keys below are read; every card is cleaned (plain text,
 * control characters removed, length and card-count capped) both when loading
 * from the database and before saving. Text is shown through React text nodes,
 * and the only formatting allowed is **bold**, turned into <strong> by
 * RichText (never raw HTML).
 */
export interface ContentCard { title: string; body: string }

export interface ContentListDef {
  key: string;
  label: string;
  help: string;
  itemName: string;
  maxItems: number;
  defaults: ContentCard[];
}

export const CARD_TITLE_MAX = 200;
export const CARD_BODY_MAX = 1500;

export const CONTENT_LISTS: ContentListDef[] = [
  {
    key: 'gayatriArticles',
    label: 'गायत्री रहस्य पेज: लेख',
    help: 'हर कार्ड = एक लेख। मोटे अक्षरों के लिए शब्द को **इस तरह** लिखें।',
    itemName: 'लेख',
    maxItems: 12,
    defaults: [
      { title: '1. गायत्री के 24 अक्षर और दुर्गा के नौ रूप', body: 'पुस्तक के पहले अध्याय में गायत्री के अक्षरों को **ऊर्जा के बीज** और दुर्गा के नौ रूपों को **शक्ति के द्वार** के रूप में समझाया गया है। जब अक्षर और रूप जुड़ते हैं, तो साधक के भीतर साधना का प्रवाह खुलता है।' },
      { title: '2. गुरु और शिष्य का संवाद', body: 'यह ग्रंथ गुरु और शिष्य के संवाद के रूप में आगे बढ़ता है। गुरु साधक को केवल ज्ञान नहीं देते, वे उसे गिरने और स्वयं खड़ा होना सीखने का अवसर भी देते हैं।' },
      { title: '3. मौन तक की यात्रा', body: 'ग्रंथ की यात्रा शक्ति के जागरण से शुरू होकर भय, अहंकार और परीक्षा से गुजरती है और अंत में **मौन** तथा परम शांति पर पहुँचती है।' },
    ],
  },
  {
    key: 'curiosityQuestions',
    label: 'जिज्ञासा पेज: सवाल-जवाब कार्ड',
    help: 'शीर्षक = सवाल, विवरण = जवाब। पहला कार्ड शुरू में चुना हुआ दिखता है।',
    itemName: 'सवाल',
    maxItems: 6,
    defaults: [
      { title: 'यह ग्रंथ क्यों लिखा गया है?', body: 'यह ग्रंथ केवल जानकारी के लिए नहीं लिखा गया। इसमें गायत्री मंत्र और दुर्गा मंत्र को साधना, अनुभव और मौन के बीच उपजे भाव के रूप में समझाया गया है।' },
      { title: 'गुरु-शिष्य संवाद का क्या महत्व है?', body: 'पुस्तक गुरु और शिष्य के संवाद में आगे बढ़ती है। गुरु साधक को केवल ज्ञान नहीं देते, वे उसे गिरने और स्वयं खड़ा होना सीखने का अवसर भी देते हैं।' },
      { title: 'शक्ति से शांति तक का मार्ग क्या है?', body: 'ग्रंथ की यात्रा शक्ति के जागरण से शुरू होकर भय, अहंकार और परीक्षा से गुजरती है और अंत में मौन तथा शांति पर पहुँचती है।' },
    ],
  },
  {
    key: 'curiosityConcepts',
    label: 'जिज्ञासा पेज: तीन गहरे बिंदु (नीचे का गहरा बॉक्स)',
    help: 'हर कार्ड = एक बिंदु (शीर्षक + विवरण)।',
    itemName: 'बिंदु',
    maxItems: 6,
    defaults: [
      { title: 'शक्ति का जागरण', body: 'यहाँ दुर्गा मंत्र को केवल जप नहीं, भीतर की अग्नि के रूप में समझाया गया है।' },
      { title: 'अंतर प्रकाश', body: 'यहाँ गायत्री को केवल बुद्धि की देवी नहीं, अंतर प्रकाश के रूप में अनुभव कराया गया है।' },
      { title: 'मौन में स्थिर होना', body: 'ग्रंथ की यात्रा अंततः मौन में स्थिर होने की यात्रा है।' },
    ],
  },
];

const DEFS = new Map(CONTENT_LISTS.map(d => [d.key, d]));
const strip = (s: unknown, max: number) =>
  typeof s === 'string' ? s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, max) : '';

/** Whitelist list keys, cap card counts, clean every card. Used on load AND on save. */
export const cleanContentLists = (raw: unknown): Record<string, ContentCard[]> => {
  const out: Record<string, ContentCard[]> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    const def = DEFS.get(key);
    if (!def || !Array.isArray(val)) continue;
    out[key] = val
      .slice(0, def.maxItems)
      .map(c => ({ title: strip((c as any)?.title, CARD_TITLE_MAX).trim(), body: strip((c as any)?.body, CARD_BODY_MAX).trim() }))
      .filter(c => c.title !== '' || c.body !== '');
  }
  return out;
};

export const resolveContentList = (lists: Record<string, ContentCard[]> | undefined, key: string): ContentCard[] => {
  const saved = lists?.[key];
  return saved !== undefined ? saved : (DEFS.get(key)?.defaults ?? []);
};
