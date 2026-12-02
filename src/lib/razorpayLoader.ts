/**
 * Loads Razorpay's checkout script only when the checkout page needs it.
 * It used to be a blocking <script> in index.html, so EVERY visitor on EVERY page waited for
 * checkout.razorpay.com (seconds on a slow mobile network) before the site could even start.
 */
const RAZORPAY_SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let pending: Promise<boolean> | null = null;

export const loadRazorpayScript = (): Promise<boolean> => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return Promise.resolve(false);
  if ((window as any).Razorpay) return Promise.resolve(true);
  if (pending) return pending;
  pending = new Promise<boolean>((resolve) => {
    const s = document.createElement('script');
    s.src = RAZORPAY_SRC;
    s.async = true;
    s.onload = () => resolve(Boolean((window as any).Razorpay));
    s.onerror = () => { pending = null; s.remove(); resolve(false); };
    document.head.appendChild(s);
  });
  return pending;
};
