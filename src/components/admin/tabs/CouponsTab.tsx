import React from 'react';
import { Trash2 } from 'lucide-react';
import { Order } from '../../../types';

// Rendered by AdminPage; every value below comes from AdminPage state and handlers.
type CouponsTabProps = { [key: string]: any };

export const CouponsTab: React.FC<CouponsTabProps> = (props) => {
  const { books, coupons, deleteCoupon, handleCreateCoupon, newCode, newCouponBookId, newDiscount, newDiscountType, newExpiryDate, newMinOrder, setNewCode, setNewCouponBookId, setNewDiscount, setNewDiscountType, setNewExpiryDate, setNewMinOrder } = props;
  return (
    <>
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-white">Active Discount Vouchers</h3>
            <form onSubmit={handleCreateCoupon} className="space-y-3 max-w-2xl">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <input
                  type="text"
                  value={newCode}
                  onChange={e => setNewCode(e.target.value)}
                  placeholder="Voucher Code (e.g. SHIVA20)"
                  className="col-span-2 px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border rounded-xl text-xs uppercase font-mono"
                />
                <select
                  value={newDiscountType}
                  onChange={e => setNewDiscountType(e.target.value as 'percentage' | 'fixed')}
                  className="px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border rounded-xl text-xs font-bold"
                >
                  <option value="percentage">% Off (percent)</option>
                  <option value="fixed">₹ Flat Off (rupaye)</option>
                </select>
                <input
                  type="number"
                  value={newDiscount || ''}
                  min={1}
                  max={newDiscountType === 'percentage' ? 100 : undefined}
                  onChange={e => setNewDiscount(Number(e.target.value))}
                  placeholder={newDiscountType === 'percentage' ? '% Discount' : '₹ Discount'}
                  className="px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border rounded-xl text-xs font-bold"
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 block mb-1">Min. Order Value (₹)</label>
                  <input
                    type="number"
                    value={newMinOrder}
                    onChange={e => setNewMinOrder(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 block mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={newExpiryDate}
                    onChange={e => setNewExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-zinc-500 block mb-1">Applies To</label>
                  <select
                    value={newCouponBookId}
                    onChange={e => setNewCouponBookId(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border rounded-xl text-xs font-bold"
                  >
                    <option value="">Whole Order (any book)</option>
                    {books.map(b => (
                      <option key={b.id} value={b.id}>{b.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="bg-amber-600 text-white font-bold text-xs px-4 py-2 rounded-xl">
                Add Voucher
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {coupons.map(c => (
                <div key={c.id} className="p-4 bg-zinc-50 dark:bg-zinc-800/40 rounded-2xl border border-zinc-200 dark:border-zinc-700 flex justify-between items-center">
                  <div>
                    <span className="font-mono font-bold text-sm text-amber-800 dark:text-amber-300">{c.code}</span>
                    <p className="text-xs text-zinc-500">
                      {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `₹${c.discountValue} FLAT OFF`} • Min ₹{c.minOrderValue}
                      {c.applicableBookId && (
                        <> • {books.find(b => b.id === c.applicableBookId)?.title || 'specific book'} only</>
                      )}
                      {' '}• Expires {c.expiryDate}
                    </p>
                  </div>
                  <button onClick={() => deleteCoupon(c.id)} className="text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
    </>
  );
};
