import React from 'react';
import { Order, OrderStatus } from '../../../types';

// Rendered by AdminPage; every value below comes from AdminPage state and handlers.
type OrdersTabProps = { [key: string]: any };

export const OrdersTab: React.FC<OrdersTabProps> = (props) => {
  const { expandedOrderId, onNavigate, orders, sessionToken, setExpandedOrderId, setPrintLabelOrderId, updateOrderDetails, updateOrderStatus } = props;
  return (
    <>
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-white">Orders Fulfillment & Tracking Update</h3>
            {/* This table
                used to show only order#, a name+city sliver, and courier
                inputs — no email/phone/full address, no way to print an
                invoice, no shipping label at all. Each row now expands to
                a full detail panel, and both print actions are real:
                Print Invoice reuses the exact same invoice OrderSuccessPage
                already generates (admin can view/print any order's real
                invoice, not a duplicate second invoice implementation),
                and Print Shipping Label is a genuinely new printable view. */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-zinc-100 dark:bg-zinc-800 uppercase font-semibold">
                  <tr>
                    <th className="p-3">Order Number</th>
                    <th className="p-3">Customer & Address</th>
                    <th className="p-3">Courier Partner</th>
                    <th className="p-3">Update Order Status</th>
                    <th className="p-3">Documents</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {orders.map(o => (
                    <React.Fragment key={o.id}>
                    <tr>
                      <td className="p-3 font-mono font-bold text-amber-900 dark:text-amber-400 align-top">
                        {o.orderNumber}
                        <button
                          type="button"
                          onClick={() => setExpandedOrderId(expandedOrderId === o.id ? null : o.id)}
                          className="block mt-1 text-[10px] font-bold text-sky-600 dark:text-sky-400 normal-case"
                        >
                          {expandedOrderId === o.id ? '▲ Hide details' : '▼ Full customer details'}
                        </button>
                      </td>
                      <td className="p-3 align-top">
                        <div className="font-bold">{o.shippingAddress.fullName}</div>
                        <div className="text-[10px] text-zinc-500">{o.shippingAddress.city}, {o.shippingAddress.state} - {o.shippingAddress.pincode}</div>
                        <div className="mt-1 flex flex-wrap gap-1 text-[10px] font-bold">
                          <span>₹{o.totalAmount}</span>
                          <span className={`px-2 py-0.5 rounded-full ${o.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : o.orderStatus === 'Cancelled' || (o.orderStatus as string) === 'Awaiting Payment' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                            {o.paymentMethod}: {o.paymentStatus}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 align-top">
                        <input
                          type="text"
                          defaultValue={o.courierName}
                          onBlur={e => e.target.value !== o.courierName && updateOrderDetails(o.id, { courierName: e.target.value })}
                          placeholder="Courier"
                          className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2 py-1 text-[11px] mb-1"
                        />
                        <input
                          type="text"
                          defaultValue={o.trackingNumber}
                          onBlur={e => e.target.value !== o.trackingNumber && updateOrderDetails(o.id, { trackingNumber: e.target.value })}
                          placeholder="Tracking Number"
                          className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2 py-1 text-[11px] font-mono"
                        />
                      </td>
                      <td className="p-3 align-top">
                        <select
                          value={o.orderStatus}
                          onChange={async e => {
                            const newStatus = e.target.value as OrderStatus;
                            const resp = await fetch('/api/admin/update-order-status', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}` },
                              body: JSON.stringify({ orderId: o.id, newStatus }),
                            });
                            if (resp.ok) {
                              updateOrderStatus(o.id, newStatus); // local optimistic mirror
                            } else {
                              const d = await resp.json().catch(() => ({}));
                              alert(d.error || 'Failed to update order status.');
                            }
                          }}
                          className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg px-2 py-1 font-bold text-xs"
                        >
                          {(o.orderStatus as string) === 'Awaiting Payment' && (
                            <option value="Awaiting Payment" disabled>Awaiting Payment (unpaid)</option>
                          )}
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        <p className="text-[9px] text-zinc-400 mt-1">
                          Shipped/Cancelled auto-updates stock
                        </p>
                      </td>
                      <td className="p-3 align-top space-y-1">
                        <button
                          type="button"
                          onClick={() => onNavigate('order-success', { orderId: o.id })}
                          className="block w-full text-[10px] font-bold bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 px-2 py-1.5 rounded-lg"
                        >
                          Print Invoice
                        </button>
                        <button
                          type="button"
                          onClick={() => setPrintLabelOrderId(o.id)}
                          className="block w-full text-[10px] font-bold bg-sky-100 dark:bg-sky-900/40 text-sky-800 dark:text-sky-300 px-2 py-1.5 rounded-lg"
                        >
                          Shipping Label
                        </button>
                      </td>
                    </tr>
                    {expandedOrderId === o.id && (
                      <tr>
                        <td colSpan={5} className="p-4 bg-zinc-50 dark:bg-zinc-800/40">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[11px]">
                            <div>
                              <p className="font-bold text-zinc-700 dark:text-zinc-300 mb-1">Customer Contact</p>
                              <p>{o.shippingAddress.email || '—'}</p>
                              <p>{o.shippingAddress.phone || '—'}</p>
                            </div>
                            <div>
                              <p className="font-bold text-zinc-700 dark:text-zinc-300 mb-1">Full Shipping Address</p>
                              <p>{o.shippingAddress.addressLine1}</p>
                              {o.shippingAddress.addressLine2 && <p>{o.shippingAddress.addressLine2}</p>}
                              <p>{o.shippingAddress.city}, {o.shippingAddress.state} - {o.shippingAddress.pincode}</p>
                              <p>{o.shippingAddress.country}</p>
                            </div>
                            <div>
                              <p className="font-bold text-zinc-700 dark:text-zinc-300 mb-1">Payment & Items</p>
                              <p>{o.paymentMethod} — {o.paymentStatus}</p>
                              <p>Total: ₹{o.totalAmount.toLocaleString('en-IN')}</p>
                              <p>{o.items.length} item(s): {o.items.map(it => it.bookTitle).join(', ')}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
    </>
  );
};
