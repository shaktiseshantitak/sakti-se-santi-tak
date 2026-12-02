import React from 'react';
import { NewsletterManager } from '../../../components/admin/NewsletterManager';
import { BackupPanel } from '../../../components/admin/BackupPanel';
import { AlertCircle } from 'lucide-react';
import { Mail } from 'lucide-react';
import { Order } from '../../../types';

// Rendered by AdminPage; every value below comes from AdminPage state and handlers.
type DashboardTabProps = { [key: string]: any };

export const DashboardTab: React.FC<DashboardTabProps> = (props) => {
  const { books, categories, contactMessages, deleteContactMessage, lowStockBooks, markContactMessageRead, onNavigate, orders, sessionToken, setActiveTab, totalRevenue } = props;
  return (
    <>
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Gross Sales', value: `\u20B9${totalRevenue.toLocaleString()}`, note: `From ${orders.length} total orders`, tone: 'text-emerald-800' },
                { label: 'Pending Orders', value: String(orders.filter(o => o.orderStatus === 'Processing' && (o.paymentStatus === 'Paid' || o.paymentMethod === 'COD')).length), note: 'Paid or COD, need courier dispatch', tone: 'text-blue-700' },
                { label: 'Catalog Titles', value: String(books.length), note: `${categories.length} categories`, tone: 'text-[#6B1D3A]' },
                { label: 'Low Stock', value: String(lowStockBooks.length), note: lowStockBooks.length ? 'Titles need reprinting soon' : 'All titles well stocked', tone: lowStockBooks.length ? 'text-rose-700' : 'text-emerald-800' },
              ].map(card => (
                <div key={card.label} className="bg-[#FFFCF7] p-5 rounded-2xl border border-[#B8923A]/40 shadow-xs">
                  <span className="text-[11px] font-bold uppercase text-[#6B5748]">{card.label}</span>
                  <p className={`font-serif text-2xl font-bold mt-1 ${card.tone}`}>{card.value}</p>
                  <span className="text-[10px] text-[#6B5748]">{card.note}</span>
                </div>
              ))}
            </div>
            {lowStockBooks.length > 0 && (
              <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-900 rounded-2xl flex items-center justify-between text-xs text-rose-800 dark:text-rose-300">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>Low Inventory Warning: {lowStockBooks.map(b => b.title).join(', ')} need reprinting soon!</span>
                </div>
                <button onClick={() => setActiveTab('books')} className="font-bold underline">Manage Stock →</button>
              </div>
            )}

            {/* 
                the old card here read the ADMIN'S OWN browser tab's CPU/RAM/hardware-concurrency
                stats (performance.memory, navigator.hardwareConcurrency) and labelled them
                "REAL TELEMETRY" / "Real CPU Thread Load" / "Live Traffic" — none of which had
                anything to do with actual site visitors or server load; it was just the
                admin's own machine, dressed up to look like live server monitoring. There is no
                real visitor-analytics or server-metrics infrastructure in this stack to honestly
                back a widget like this (Netlify Functions don't expose live CPU/RAM, and there's
                no analytics/presence table), so it's removed rather than kept misleading. */}

            {/* Publishing Desk Inquiries — "Get in Touch with Our Publishing
                Desk" contact form submissions, previously invisible to
                admins (table existed via migration 008 but no admin UI
                ever read it). */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
              <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-white flex items-center gap-2">
                <Mail className="w-5 h-5 text-amber-600" /> Publishing Desk Inquiries
                {contactMessages.filter(m => !m.isRead).length > 0 && (
                  <span className="bg-rose-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                    {contactMessages.filter(m => !m.isRead).length} new
                  </span>
                )}
              </h3>
              {contactMessages.length === 0 ? (
                <p className="text-xs text-zinc-500">No inquiries yet.</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {contactMessages.map(m => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-xl border text-xs ${m.isRead ? 'bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-700' : 'bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-700'}`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <p className="font-bold">{m.name} <span className="font-normal text-zinc-500">&lt;{m.email}&gt;</span></p>
                          {m.subject && <p className="font-semibold text-amber-700 dark:text-amber-400">{m.subject}</p>}
                        </div>
                        <span className="text-[10px] text-zinc-400 shrink-0">{new Date(m.createdAt).toLocaleDateString('en-IN')}</span>
                      </div>
                      <p className="mt-1 text-zinc-600 dark:text-zinc-300">{m.message}</p>
                      <div className="flex items-center gap-3 mt-2">
                        {!m.isRead && (
                          <button onClick={() => markContactMessageRead(m.id)} className="text-[10px] font-bold text-amber-700 dark:text-amber-400">
                            Mark as read
                          </button>
                        )}
                        <button
                          onClick={() => { if (confirm('Delete this inquiry?')) deleteContactMessage(m.id); }}
                          className="text-[10px] font-bold text-rose-600 dark:text-rose-400"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <NewsletterManager />

            {/* Google Sheets Daily Backup — office/back-office data export,
                once a day automatically + on-demand here. */}            <BackupPanel sessionToken={sessionToken} />

            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
              <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-white">Recent Customer Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 uppercase font-semibold">
                    <tr>
                      <th className="p-3">Order Number</th>
                      <th className="p-3">Customer Name</th>
                      <th className="p-3">Total Amount</th>
                      <th className="p-3">Payment</th>
                      <th className="p-3">Fulfillment Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {orders.slice(0, 5).map(ord => (
                      <tr key={ord.id}>
                        <td className="p-3 font-mono font-bold text-amber-900 dark:text-amber-400">{ord.orderNumber}</td>
                        <td className="p-3 font-medium">{ord.shippingAddress.fullName}</td>
                        <td className="p-3 font-bold">₹{ord.totalAmount}</td>
                        <td className="p-3">{ord.paymentMethod} ({ord.paymentStatus})</td>
                        <td className="p-3">
                          <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {ord.orderStatus}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button onClick={() => onNavigate('order-success', { orderId: ord.id })} className="text-amber-600 font-bold hover:underline">
                            View Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
    </>
  );
};
