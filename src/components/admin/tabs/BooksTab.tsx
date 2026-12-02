import React from 'react';
import { Edit3, Trash2 } from 'lucide-react';
import { Book, Category, Author } from '../../../types';

// Rendered by AdminPage; every value below comes from AdminPage state and handlers.
type BooksTabProps = { [key: string]: any };

export const BooksTab: React.FC<BooksTabProps> = (props) => {
  const { books, deleteBook, openAddBookModal, openEditBookModal, siteSettings, updateSiteSettings } = props;
  return (
    <>
          <div className="space-y-6">
            {/* Featured Hero Banner Book Management Card */}
            {(() => {
              const currentHeroBookId = siteSettings?.featuredHeroBookId || 'book-shakti';
              const currentHeroBook = books.find(b => b.id === currentHeroBookId) || books[0];
              return (
                <div className="bg-gradient-to-r from-red-950 via-red-900 to-amber-950 text-amber-50 rounded-3xl p-6 border-2 border-[#B8923A]/60 shadow-md space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-amber-500/30 pb-3">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-extrabold uppercase border border-amber-400/40 mb-1">
                        <span>Main Website Hero Banner Control</span>
                      </div>
                      <h3 className="font-serif font-bold text-xl text-amber-200">
                        मुख्य बैनर पुस्तक नियंत्रण (Featured Hero Book)
                      </h3>
                      <p className="text-xs text-amber-200/80">
                        वेबसाइट के मुख्य होमपेज बैनर पर दिखने वाली पुस्तक को यहाँ से चुनें और तुरंत अपडेट करें।
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => currentHeroBook && openEditBookModal(currentHeroBook)}
                      className="bg-amber-400 hover:bg-amber-300 text-red-950 font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 border border-amber-200 shrink-0"
                    >
                      <Edit3 className="w-4 h-4 text-red-950" />
                      <span>Edit Hero Book Details</span>
                    </button>
                  </div>

                  {currentHeroBook && (
                    <div className="bg-red-900/60 p-4 rounded-2xl border border-amber-500/30 flex flex-col md:flex-row items-center gap-4">
                      <img
                        src={currentHeroBook.coverImage}
                        alt={currentHeroBook.title}
                        className="w-16 h-24 object-cover rounded-xl border border-amber-400/50 shadow-sm shrink-0"
                      />

                      <div className="flex-1 space-y-1 text-center md:text-left">
                        <span className="text-[10px] bg-amber-500/30 text-amber-300 font-extrabold px-2 py-0.5 rounded border border-amber-400/40 uppercase">
                          Active Hero Banner Title
                        </span>
                        <h4 className="font-serif font-bold text-base text-amber-100">
                          {currentHeroBook.title}
                        </h4>
                        <p className="text-xs text-amber-200/80 line-clamp-1">
                          {currentHeroBook.subtitle || currentHeroBook.description}
                        </p>
                        <div className="text-xs font-bold text-amber-300 flex items-center justify-center md:justify-start gap-3">
                          <span>Price: ₹{currentHeroBook.offerPrice} (MRP: ₹{currentHeroBook.mrp})</span>
                          <span>•</span>
                          <span>Author: {currentHeroBook.authorName}</span>
                          <span>•</span>
                          <span>Stock: {currentHeroBook.stock} left</span>
                        </div>
                      </div>

                      <div className="w-full md:w-auto shrink-0 space-y-1">
                        <label className="block text-[11px] font-bold text-amber-300 uppercase">
                          Change Active Hero Book:
                        </label>
                        <select
                          value={currentHeroBook.id}
                          onChange={(e) => updateSiteSettings({ featuredHeroBookId: e.target.value })}
                          className="w-full md:w-64 bg-red-950 border border-amber-400/60 rounded-xl px-3 py-2 text-xs font-bold text-amber-200 focus:outline-none focus:border-amber-300"
                        >
                          {books.map((b) => (
                            <option key={b.id} value={b.id} className="bg-red-950 text-amber-100">
                              {b.title} (₹{b.offerPrice})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800">
                <div>
                  <h3 className="font-serif font-bold text-lg text-zinc-900 dark:text-white">Scripture Catalog & Stock Control</h3>
                  <p className="text-xs text-zinc-500">Manage all books, update prices, change cover photos, and toggle hero banner.</p>
                </div>
                <button onClick={openAddBookModal} className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-xs">
                  + Add New Title
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-zinc-100 dark:bg-zinc-800 uppercase font-semibold">
                    <tr>
                      <th className="p-3">Cover</th>
                      <th className="p-3">Book Title & Hero Status</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">MRP / Offer</th>
                      <th className="p-3">Stock Level</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {books.map(b => {
                      const isHero = b.id === (siteSettings?.featuredHeroBookId || 'book-shakti');
                      return (
                        <tr key={b.id} className={isHero ? 'bg-amber-50/50 dark:bg-amber-950/20' : ''}>
                          <td className="p-3">
                            <img src={b.coverImage} alt="" className="w-9 h-13 object-cover rounded-lg shadow-xs border border-zinc-200 dark:border-zinc-700" loading="lazy" decoding="async" />
                          </td>
                          <td className="p-3 font-bold text-zinc-900 dark:text-white">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span>{b.title}</span>
                              {b.isBestSeller && <span className="text-[9px] bg-amber-500 text-white px-1.5 py-0.5 rounded font-bold">BESTSELLER</span>}
                              {isHero ? (
                                <span className="text-[9px] bg-red-900 text-amber-300 font-extrabold px-2 py-0.5 rounded border border-amber-400/40">
                                  ACTIVE HERO BANNER
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => updateSiteSettings({ featuredHeroBookId: b.id })}
                                  className="text-[9px] bg-zinc-200 hover:bg-amber-500 hover:text-white text-zinc-700 font-bold px-2 py-0.5 rounded transition-colors"
                                  title="Set this book as the main homepage hero banner"
                                >
                                  Make Hero
                                </button>
                              )}
                            </div>
                            <span className="text-[10px] text-zinc-400 font-normal block mt-0.5">{b.authorName}</span>
                          </td>
                          <td className="p-3 text-zinc-500">{b.categoryName}</td>
                          <td className="p-3 font-bold text-amber-900 dark:text-amber-400">
                            <span className="line-through text-zinc-400 mr-1">₹{b.mrp}</span> ₹{b.offerPrice}
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${b.stock <= 10 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                              {b.stock} left
                            </span>
                          </td>
                          <td className="p-3 text-right space-x-2">
                            <button onClick={() => openEditBookModal(b)} className="text-blue-600 hover:text-blue-800 font-bold px-2 py-1 bg-blue-50 dark:bg-blue-950/40 rounded-lg">
                              <Edit3 className="w-3.5 h-3.5 inline mr-1" /> Edit
                            </button>
                            <button onClick={() => deleteBook(b.id)} className="text-rose-600 hover:text-rose-800 font-bold px-2 py-1 bg-rose-50 dark:bg-rose-950/40 rounded-lg">
                              <Trash2 className="w-3.5 h-3.5 inline mr-1" /> Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
    </>
  );
};
