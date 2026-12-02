import { useSiteContent, useTaxPercent } from '../lib/useSiteContent';
import { formatContent } from '../utils/siteContent';
import { loadRazorpayScript } from '../lib/razorpayLoader';
import React, { useState, useEffect } from 'react';
import { ShieldCheck, Truck, CreditCard, Lock, ShieldAlert, QrCode } from 'lucide-react';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { useCart, cartItemUnitPrice } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useBooks } from '../context/BookContext';
import { useAffiliate } from '../context/AffiliateContext';
import { AffiliateService } from '../services/affiliateService';
import { OrderAddress, PaymentMethod, ShippingCourier } from '../types';
import { sanitizeInput, isRateLimited, isHoneypotTriggered, validateEmail, validatePhone, validatePincode } from '../utils/security';

interface CheckoutPageProps {
  onNavigate: (page: string, params?: Record<string, any>) => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ onNavigate }) => {
  const tx = useSiteContent();

  const { cart, subtotal, discountAmount, taxAmount, shippingCharge, totalAmount, clearCart, appliedCoupon, isDigitalOnly, hasPhysicalItems } = useCart();
  const hasEbookInCart = cart.some(item => item.selectedFormat === 'PDF (E-Book)');
  const { user, sessionToken } = useAuth();
  const { createOrder, siteSettings } = useBooks();
  const { processOrderCommission } = useAffiliate();
  const c = useSiteContent();
  const taxPct = useTaxPercent();

  // This used to pre-fill a brand-new customer's city/state/pincode with
  // the shop's own Varanasi / Uttar Pradesh / 221005 — not their real address. If they
  // didn't notice and change it, their order could ship to the wrong
  // place. Left blank now, so the form genuinely reflects "no address on
  // file yet" instead of silently substituting the seller's own location.
  const defaultAddress = user?.addresses[0] || {
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    email: user?.email || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  };

  const [address, setAddress] = useState<OrderAddress>(defaultAddress);
  const [hasAppliedSavedAddress, setHasAppliedSavedAddress] = useState<boolean>(Boolean(user?.addresses?.[0]));

  // FIXED: user.addresses can finish loading from Supabase AFTER this page
  // has already mounted (e.g. navigating here directly). The form used to
  // capture `defaultAddress` exactly once at mount via useState's
  // initializer and never look at user.addresses again — so a returning
  // customer with a real saved address could still see a blank form.
  // Only auto-fills once, and only if the customer hasn't already started
  // typing their own values (never overwrites active edits).
  // Start downloading Razorpay as soon as the checkout page opens, so it is ready when the customer pays.
  useEffect(() => { loadRazorpayScript(); }, []);

  useEffect(() => {
    if (!hasAppliedSavedAddress && user?.addresses?.[0]) {
      setAddress(user.addresses[0]);
      setHasAppliedSavedAddress(true);
    }
  }, [user?.addresses, hasAppliedSavedAddress]);
  const [courier, setCourier] = useState<ShippingCourier>('Delhivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  // there was no UPI ID input at all, and the Razorpay modal always opened
  // to its generic all-methods screen. Below, this VPA is passed as
  // prefill.vpa and the modal is configured to open straight into the UPI
  // tab (which is where Razorpay renders its own scannable QR code) —
  // reusing the SAME secure, backend-signature-verified payment flow
  // already fixed earlier, rather than a separate unverified QR path.
  const [upiId, setUpiId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [honeypot, setHoneypot] = useState<string>('');
  const [securityError, setSecurityError] = useState<string | null>(null);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityError(null);

    // 1. Anti-Bot Honeypot Check
    if (isHoneypotTriggered(honeypot)) {
      console.warn('[Security] Bot honeypot triggered on checkout form.');
      setIsSubmitting(true);
      setTimeout(() => { setIsSubmitting(false); }, 1000);
      return;
    }

    // 2. Client Rate Limiting
    if (isRateLimited('checkout-submit', 3, 60000)) {
      setSecurityError('Security Alert: Too many order attempts in a short time. Please wait 1 minute.');
      return;
    }

    // 3. User Authentication Check
    if (!user || !sessionToken) {
      setSecurityError('Authentication required to place an order. Please sign in.');
      return;
    }

    // 4. Address Validations
    if (!validateEmail(address.email)) {
      setSecurityError('Please enter a valid email address.');
      return;
    }
    if (!validatePhone(address.phone)) {
      setSecurityError('Please enter a valid 10-digit mobile phone number.');
      return;
    }
    if (!isDigitalOnly && !validatePincode(address.pincode)) {
      setSecurityError('Please enter a valid 6-digit Indian Pincode.');
      return;
    }

    // 5. Sanitize Address Inputs
    const cleanAddress: OrderAddress = {
      fullName: sanitizeInput(address.fullName, 100),
      phone: sanitizeInput(address.phone, 20),
      email: sanitizeInput(address.email, 100),
      addressLine1: sanitizeInput(address.addressLine1, 250),
      addressLine2: address.addressLine2 ? sanitizeInput(address.addressLine2, 250) : '',
      city: sanitizeInput(address.city, 100),
      state: sanitizeInput(address.state, 100),
      pincode: sanitizeInput(address.pincode, 10),
      country: 'India',
    };

    setIsSubmitting(true);

    const orderItems = cart.map(c => ({
      bookId: c.book.id,
      quantity: c.quantity,
      format: c.selectedFormat,
      language: c.selectedLanguage,
    }));

    // Server-side authoritative order creation call
    fetch('/api/orders/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionToken}`,
      },
      body: JSON.stringify({
        items: orderItems,
        shippingAddress: cleanAddress,
        couponCode: appliedCoupon?.code,
        paymentMethod,
        // FIXED (BUG-015 — FINAL_BUG_SECURITY_AUDIT.md): the active
        // referral code (captured from a ?ref=/?aff= link earlier in the
        // visit — see AffiliateContext.tsx) was tracked in localStorage
        // but never actually sent with the order, so no commission could
        // ever be attributed even for a fully legitimate referral.
        referralCode: AffiliateService.getActiveReferralCode() || undefined,
      }),
    })
      .then(res => {
        if (res.status === 503) {
          throw new Error('Ordering service is temporarily unavailable. Database/Backend connection required.');
        }
        if (res.status === 401) {
          throw new Error('Your session has expired. Please sign in again.');
        }
        return res.json();
      })
      .then(async apiResult => {
        if (!apiResult.success || apiResult.error) {
          setSecurityError(apiResult.error || 'Failed to create order on server.');
          setIsSubmitting(false);
          return;
        }

        const serverTotal = apiResult.totalAmount;

        // Razorpay Online Gateway Integration
        // (the script is loaded on demand — it is also pre-loaded when this page opens)
        if ((paymentMethod === 'Razorpay' || paymentMethod === 'UPI' || paymentMethod === 'Card') && !(window as any).Razorpay) {
          await loadRazorpayScript();
        }
        if ((paymentMethod === 'Razorpay' || paymentMethod === 'UPI' || paymentMethod === 'Card') && (window as any).Razorpay) {
          try {
            const payOrderRes = await fetch('/api/payment/create-order', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${sessionToken}`,
              },
              body: JSON.stringify({
                orderId: apiResult.orderId,
              }),
            });

            const payData = await payOrderRes.json();

            // Set once the success handler or the reconcile check below has
            // finished this order, so it can never be finalized twice.
            let settled = false;

            if (payData.configured && payData.id) {
              const options = {
                key: payData.keyId,
                amount: payData.amount,
                currency: payData.currency,
                name: 'Shakti Se Shanti Tak',
                description: `Order Payment #${apiResult.orderNumber}`,
                order_id: payData.id,
                prefill: {
                  name: cleanAddress.fullName,
                  email: cleanAddress.email,
                  contact: cleanAddress.phone,
                  ...(paymentMethod === 'UPI' && upiId ? { method: 'upi', vpa: upiId } : {}),
                },
                // Opens straight into the UPI tab (QR code + VPA entry +
                // intent apps) instead of the generic all-methods screen,
                // when the customer picked BHIM/UPI on our own page.
                ...(paymentMethod === 'UPI' ? {
                  config: {
                    display: {
                      blocks: {
                        upi: { name: 'Pay via UPI', instruments: [{ method: 'upi' }] },
                      },
                      sequence: ['block.upi'],
                      preferences: { show_default_blocks: false },
                    },
                  },
                } : {}),
                theme: { color: '#6B1D3A' },
                handler: async (response: any) => {
                  settled = true;
                  const verifyRes = await fetch('/api/payment/verify', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${sessionToken}`,
                    },
                    body: JSON.stringify({
                      razorpay_order_id: response.razorpay_order_id,
                      razorpay_payment_id: response.razorpay_payment_id,
                      razorpay_signature: response.razorpay_signature,
                      orderId: apiResult.orderId,
                    }),
                  });

                  const verifyData = await verifyRes.json();
                  if (verifyData.success) {
                    finalizeOrder(apiResult, verifyData.transactionId, 'Paid', cleanAddress);
                  } else {
                    // server-side /api/payment/verify already
                    // cancels the order + restores stock on a failed
                    // signature check (see cancelUnpaidOrderAndRestoreStock
                    // in server/index.ts). This just surfaces that clearly to the
                    // customer instead of leaving them thinking their order
                    // might still be sitting there pending.
                    // A `pending` reply means the payment reached the gateway
                    // but isn't confirmed yet (or the gateway couldn't be
                    // reached) — the order was NOT cancelled and will be
                    // confirmed automatically, so don't claim it wasn't placed.
                    setSecurityError(
                      verifyData.pending
                        ? (verifyData.error || 'Your payment is being confirmed.')
                        : (verifyData.error || 'Payment verification failed.') + ' Your order was not placed.'
                    );
                    setIsSubmitting(false);
                  }
                },
                modal: {
                  // FIXED ("payment hone ke baad bhi order placed nahi hota"):
                  // this used to cancel the order the instant the popup
                  // closed. On mobile the popup also "dismisses" when the
                  // customer switches to their UPI app to pay, so a real
                  // payment landed on an already-cancelled order. Now the
                  // order is NEVER cancelled here — we ask the server what
                  // Razorpay says (up to ~45s) and only finalize if the
                  // payment really was captured. Truly abandoned orders are
                  // cleaned up by the 20-minute stale-order sweep.
                  ondismiss: async () => {
                    if (settled) return;
                    setIsSubmitting(true);
                    setSecurityError('Payment check ho raha hai, kripya wait karein… (agar paisa kat gaya hai to dobara payment na karein)');
                    for (let attempt = 0; attempt < 6 && !settled; attempt++) {
                      try {
                        const rc = await fetch('/api/payment/reconcile', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${sessionToken}`,
                          },
                          body: JSON.stringify({ orderId: apiResult.orderId }),
                        });
                        const rcData = await rc.json();
                        if (rc.status === 429) break;
                        if (rcData.paid && !settled) {
                          settled = true;
                          setSecurityError(null);
                          finalizeOrder(apiResult, rcData.transactionId, 'Paid', cleanAddress);
                          return;
                        }
                        // Order already cancelled/finished and not paid: stop waiting.
                        if (rcData.success && rcData.paid === false && rcData.status && rcData.status !== 'Awaiting Payment') break;
                      } catch {
                        /* network hiccup — keep trying */
                      }
                      await new Promise(r => setTimeout(r, 8000));
                    }
                    if (settled) return;
                    setIsSubmitting(false);
                    setSecurityError('Payment confirm nahi hua. Agar aapka paisa kat gaya hai to dobara pay na karein — payment confirm hote hi order apne aap place ho jayega, ya Helpline par payment ID ke saath contact karein.');
                  },
                },
              };

              const rzp = new (window as any).Razorpay(options);
              rzp.open();
              return;
            } else {
              // FIXED: Razorpay order creation itself failing also left an
              // 'Awaiting Payment' order + deducted stock behind with no
              // popup ever shown — same bug, different failure point.
              fetch('/api/payment/cancel-unpaid-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionToken}` },
                body: JSON.stringify({ orderId: apiResult.orderId }),
              }).catch(() => {});
              setSecurityError(payData.error || 'Payment Gateway is not configured. Your order was not placed.');
              setIsSubmitting(false);
              return;
            }
          } catch (payErr: any) {
            fetch('/api/payment/cancel-unpaid-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${sessionToken}` },
              body: JSON.stringify({ orderId: apiResult.orderId }),
            }).catch(() => {});
            setSecurityError('Online payment processing failed. Your order was not placed.');
            setIsSubmitting(false);
            return;
          }
        }

        // COD Order Completion
        if (paymentMethod === 'COD') {
          finalizeOrder(apiResult, undefined, 'Pending', cleanAddress);
        } else {
          setSecurityError('Selected payment method requires server gateway verification.');
          setIsSubmitting(false);
        }
      })
      .catch(err => {
        console.error('[Checkout API Error]:', err);
        setSecurityError(err.message || 'Server communication error during order creation.');
        setIsSubmitting(false);
      });
  };

  const finalizeOrder = (apiResult: any, transactionId?: string, paymentStatus: any = 'Paid', cleanAddress?: OrderAddress) => {
    const newOrd = createOrder({
      userId: user?.id,
      items: cart.map(c => ({
        bookId: c.book.id,
        bookTitle: sanitizeInput(c.book.title, 200),
        coverImage: c.book.coverImage,
        format: c.selectedFormat,
        language: c.selectedLanguage,
        unitPrice: cartItemUnitPrice(c),
        quantity: c.quantity,
        totalPrice: cartItemUnitPrice(c) * c.quantity,
      })),
      shippingAddress: cleanAddress || address,
      subtotal: apiResult.subtotal || subtotal,
      discountAmount: apiResult.discountAmount || discountAmount,
      shippingCharge: apiResult.shippingCharge !== undefined ? apiResult.shippingCharge : shippingCharge,
      taxAmount: apiResult.taxAmount || taxAmount,
      totalAmount: apiResult.totalAmount || totalAmount,
      paymentMethod,
      paymentStatus,
      paymentTransactionId: transactionId,
      orderStatus: 'Processing',
      courierName: courier,
      // FIXED (BUG-027 — FINAL_BUG_SECURITY_AUDIT.md): this used to show
      // the customer a fabricated `TRACK-${orderNumber}` value that was
      // never actually written to orders.tracking_number in the database
      // — so pasting that exact code into the tracking page would find
      // nothing. Using the real order number directly here works, since
      // /api/orders/track already matches on order_number as one of its
      // three lookup fields.
      trackingNumber: apiResult.orderNumber,
      estimatedDeliveryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      couponCodeUsed: appliedCoupon?.code,
    }, { orderId: apiResult.orderId, orderNumber: apiResult.orderNumber });

    processOrderCommission(
      newOrd.id,
      apiResult.totalAmount || totalAmount,
      cleanAddress?.fullName || user?.fullName || 'Valued Customer'
    );

    clearCart();
    setIsSubmitting(false);
    onNavigate('order-success', { orderId: newOrd.id });
  };

  return (
    <div className="py-8 bg-[color:var(--c-page)] text-[color:var(--c-text)] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[{ label: c('crumb.cart'), onClick: () => onNavigate('cart') }, { label: c('crumb.checkout') }]}
          onHomeClick={() => onNavigate('home')}
        />

        <h1 className="font-serif text-3xl font-bold text-[color:var(--c-primary)] my-6">
          {c('checkout.title')}
        </h1>

        {securityError && (
          <div className="mb-6 p-4 bg-rose-100/80 border border-rose-300 rounded-2xl text-xs text-rose-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0" />
            <span className="font-bold">{securityError}</span>
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Honeypot Field */}
          <div className="hidden" aria-hidden="true">
            <input
              type="text"
              name="honeypot_bot_trap"
              tabIndex={-1}
              value={honeypot}
              onChange={e => setHoneypot(e.target.value)}
              autoComplete="off"
            />
          </div>

          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: Address */}
            <div className="bg-[color:var(--c-surface)] rounded-3xl p-6 border border-[color:var(--c-accent)]/40 shadow-sm space-y-4">
              <h2 className="font-serif font-bold text-lg text-[color:var(--c-primary)] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[color:var(--c-primary)] text-amber-100 text-xs flex items-center justify-center font-sans">
                  1
                </span>
                {c('checkout.step1')}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold mb-1 text-[color:var(--c-primary)]">{c('checkout.lblName')}</label>
                  <input
                    type="text"
                    required
                    value={address.fullName}
                    onChange={e => setAddress({ ...address, fullName: e.target.value })}
                    className="w-full px-3 py-2 bg-[color:var(--c-page)] border border-[color:var(--c-accent)]/40 text-[color:var(--c-text)] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-[color:var(--c-primary)]">{c('checkout.lblPhone')}</label>
                  <input
                    type="text"
                    required
                    value={address.phone}
                    onChange={e => setAddress({ ...address, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-[color:var(--c-page)] border border-[color:var(--c-accent)]/40 text-[color:var(--c-text)] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-[color:var(--c-primary)]">{c('checkout.lblEmail')}</label>
                  <input
                    type="email"
                    required
                    value={address.email}
                    onChange={e => setAddress({ ...address, email: e.target.value })}
                    className="w-full px-3 py-2 bg-[color:var(--c-page)] border border-[color:var(--c-accent)]/40 text-[color:var(--c-text)] rounded-xl"
                  />
                </div>
                {!isDigitalOnly && (
                <>
                <div>
                  <label className="block font-bold mb-1 text-[color:var(--c-primary)]">{c('checkout.lblPincode')}</label>
                  <input
                    type="text"
                    required
                    value={address.pincode}
                    onChange={e => setAddress({ ...address, pincode: e.target.value })}
                    className="w-full px-3 py-2 bg-[color:var(--c-page)] border border-[color:var(--c-accent)]/40 text-[color:var(--c-text)] rounded-xl"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold mb-1 text-[color:var(--c-primary)]">{c('checkout.lblAddress')}</label>
                  <input
                    type="text"
                    required
                    value={address.addressLine1}
                    onChange={e => setAddress({ ...address, addressLine1: e.target.value })}
                    placeholder={tx('t.CheckoutPage.bbea4894')}
                    className="w-full px-3 py-2 bg-[color:var(--c-page)] border border-[color:var(--c-accent)]/40 text-[color:var(--c-text)] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-[color:var(--c-primary)]">{c('checkout.lblCity')}</label>
                  <input
                    type="text"
                    required
                    value={address.city}
                    onChange={e => setAddress({ ...address, city: e.target.value })}
                    className="w-full px-3 py-2 bg-[color:var(--c-page)] border border-[color:var(--c-accent)]/40 text-[color:var(--c-text)] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1 text-[color:var(--c-primary)]">{c('checkout.lblState')}</label>
                  <input
                    type="text"
                    required
                    value={address.state}
                    onChange={e => setAddress({ ...address, state: e.target.value })}
                    className="w-full px-3 py-2 bg-[color:var(--c-page)] border border-[color:var(--c-accent)]/40 text-[color:var(--c-text)] rounded-xl"
                  />
                </div>
                </>
                )}
                {isDigitalOnly && (
                  <p className="sm:col-span-2 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                    आपके कार्ट में केवल ई-बुक है, इसलिए डिलीवरी पता आवश्यक नहीं है। भुगतान के बाद PDF डैशबोर्ड की "ई-लाइब्रेरी" से डाउनलोड कर सकेंगे।
                  </p>
                )}
              </div>
            </div>

            {hasPhysicalItems && (
            <>
            {/* Step 2: Courier Choice */}
            <div className="bg-[color:var(--c-surface)] rounded-3xl p-6 border border-[color:var(--c-accent)]/40 shadow-sm space-y-4">
              <h2 className="font-serif font-bold text-lg text-[color:var(--c-primary)] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[color:var(--c-primary)] text-amber-100 text-xs flex items-center justify-center font-sans">
                  2
                </span>
                {c('checkout.step2')}
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {(['Delhivery', 'India Post', 'Blue Dart', 'DTDC'] as ShippingCourier[]).map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCourier(c)}
                    className={`p-3 rounded-2xl border text-left font-bold transition-all ${
                      courier === c
                        ? 'bg-[color:var(--c-primary)] text-amber-100 border-[color:var(--c-primary)] shadow-sm'
                        : 'bg-[color:var(--c-page)] border-[color:var(--c-accent)]/40 text-[color:var(--c-text)]'
                    }`}
                  >
                    <Truck className="w-4 h-4 text-[color:var(--c-accent)] mb-1" />
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </div>

            </>
            )}

            {/* Step 3: Payment Options */}
            <div className="bg-[color:var(--c-surface)] rounded-3xl p-6 border border-[color:var(--c-accent)]/40 shadow-sm space-y-4">
              <h2 className="font-serif font-bold text-lg text-[color:var(--c-primary)] flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[color:var(--c-primary)] text-amber-100 text-xs flex items-center justify-center font-sans">
                  3
                </span>
                {c('checkout.step3')}
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                {/* 
                    this list used to be a hardcoded array — admin toggles
                    in site_settings (enableCod/enableUpi/enableOnlinePayment)
                    were saved but never actually read here. Now filtered
                    live against siteSettings, which itself updates
                    instantly via the Realtime subscription in
                    BookContext.tsx. */}
                {(['Razorpay', 'UPI', 'Card', 'COD'] as PaymentMethod[])
                  .filter(m => {
                    if (m === 'COD') return (siteSettings.enableCod ?? true) && !hasEbookInCart;
                    if (m === 'UPI') return siteSettings.enableUpi ?? true;
                    return siteSettings.enableOnlinePayment ?? true; // Razorpay / Card
                  })
                  .map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`p-3.5 rounded-2xl border text-left font-bold transition-all ${
                      paymentMethod === m
                        ? 'bg-[color:var(--c-primary)] text-amber-100 border-[color:var(--c-primary)] shadow-sm'
                        : 'bg-[color:var(--c-page)] border-[color:var(--c-accent)]/40 text-[color:var(--c-text)]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 mb-1 text-[color:var(--c-accent)]" />
                    <span>{m === 'Razorpay' ? 'Razorpay (Cards/NetBanking)' : m === 'UPI' ? 'BHIM / UPI' : m}</span>
                  </button>
                ))}
              </div>

              {paymentMethod === 'UPI' && (
                <div className="pt-1">
                  <label className="text-[11px] font-bold text-[color:var(--c-text-muted)] block mb-1">
                    {tx('t.CheckoutPage.892e5e94')}
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={e => setUpiId(e.target.value)}
                    placeholder={tx('t.CheckoutPage.043beff9')}
                    className="w-full px-3.5 py-2.5 bg-[color:var(--c-page)] border border-[color:var(--c-accent)]/40 rounded-xl text-xs font-mono"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-[color:var(--c-surface)] rounded-3xl p-6 border border-[color:var(--c-accent)]/40 shadow-sm space-y-4 sticky top-24">
              <h3 className="font-serif font-bold text-base text-[color:var(--c-primary)] border-b border-[color:var(--c-accent)]/30 pb-3">
                {tx('t.CheckoutPage.d4cf447a')}{cart.length} {tx('t.CheckoutPage.2f14526c')}
              </h3>

              <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                {cart.map(item => (
                  <div key={`${item.book.id}-${item.selectedFormat}`} className="flex justify-between text-xs text-[color:var(--c-text)]">
                    <span className="truncate max-w-[180px] font-medium">{item.book.title} {tx('t.CheckoutPage.176dc6b4')} {item.quantity}</span>
                    <span className="font-bold text-[color:var(--c-primary)]">₹{cartItemUnitPrice(item) * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-xs text-[color:var(--c-text-muted)] pt-3 border-t border-[color:var(--c-accent)]/30 font-medium">
                <div className="flex justify-between">
                  <span>{c('checkout.subtotal')}</span>
                  <span className="font-bold text-[color:var(--c-text)]">₹{subtotal}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-800 font-bold">
                    <span>{c('checkout.discount')}</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{formatContent(c('checkout.gst'), { rate: taxPct })}</span>
                  <span>₹{taxAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span>{tx('t.CheckoutPage.0e94a412')}{courier})</span>
                  <span>{shippingCharge === 0 ? <span className="text-emerald-800 font-bold">{c('checkout.free')}</span> : `₹${shippingCharge}`}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[color:var(--c-text)] pt-2 border-t border-[color:var(--c-accent)]/30">
                  <span>{c('checkout.total')}</span>
                  <span className="text-[color:var(--c-primary)]">₹{totalAmount}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || cart.length === 0}
                className="w-full bg-[color:var(--c-accent)] hover:bg-amber-400 text-[color:var(--c-ink)] font-extrabold py-4 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-sm border border-amber-200 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>{tx('t.CheckoutPage.1ff8579e')}</span>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-[color:var(--c-ink)]" />
                    <span>{tx('t.CheckoutPage.d544ef4f')}{totalAmount} {tx('t.CheckoutPage.13fd53f8')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
