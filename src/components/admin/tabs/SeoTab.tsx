import React from 'react';
import { ImageUrlField } from '../../../components/admin/ImageUrlField';
import { BookOpen, Tag, Check, Search, Globe, CheckCircle2, Image as ImageIcon, Save } from 'lucide-react';
import { Book } from '../../../types';

// Rendered by AdminPage; every value below comes from AdminPage state and handlers.
type SeoTabProps = { [key: string]: any };

export const SeoTab: React.FC<SeoTabProps> = (props) => {
  const { books, handleSaveSeo, isUploading, openEditBookModal, processFileUpload, seoCanonical, seoDesc, seoIndexing, seoKeywords, seoOgImage, seoRobots, seoTitle, seoVerification, setSeoCanonical, setSeoDesc, setSeoIndexing, setSeoKeywords, setSeoOgImage, setSeoRobots, setSeoTitle, setSeoVerification, triggerToast } = props;
  return (
    <>
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-mono font-bold text-[10px] px-2.5 py-0.5 rounded-md border border-amber-300 dark:border-amber-800">
                    SEO ENGINE ACTIVE
                  </span>
                  <h3 className="font-serif font-bold text-xl text-zinc-900 dark:text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-amber-600" /> Inbuilt Search Engine Optimization (SEO) Suite
                  </h3>
                </div>
                <p className="text-xs text-zinc-500 mt-1">
                  Customize meta titles, meta descriptions, canonical links, Open Graph share image, Google Search Console tags, and automated Schema.org markup.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setSeoTitle('Shakti Se Shanti Tak | Authentic Sacred Scriptures & Vedic Literature');
                    setSeoDesc('शक्ति से शांति तक: गायत्री मंत्र और दुर्गा मंत्र का अंतर्यात्रा रहस्य। लेखक कुंजेश शर्मा एवं पूनम शर्मा।');
                    setSeoKeywords('शक्ति से शांति तक, गायत्री मंत्र, दुर्गा मंत्र, कुंजेश शर्मा, पूनम शर्मा');
                    setSeoCanonical('https://shaktiseshantitak.com');
                    triggerToast('Reset to High-Rank SEO Defaults!');
                  }}
                  className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-semibold rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  Reset Defaults
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveSeo} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Form Inputs */}
              <div className="lg:col-span-7 space-y-5 text-xs">
                {/* 1. Global Meta Title */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-bold text-zinc-800 dark:text-zinc-200">
                      SEO Meta Title (`&lt;title&gt;`) *
                    </label>
                    <span className={`text-[10px] font-mono ${seoTitle.length > 60 ? 'text-rose-500 font-bold' : 'text-emerald-600'}`}>
                      {seoTitle.length} / 60 chars {seoTitle.length > 60 ? '(Too Long)' : '(Optimal)'}
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    value={seoTitle}
                    onChange={e => setSeoTitle(e.target.value)}
                    placeholder="e.g. Shakti Se Shanti Tak | Authentic Sacred Scriptures & Vedic Literature"
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-medium focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                  <p className="text-[10px] text-zinc-400 mt-1">Appears as the main blue link title on Google and Bing search results.</p>
                </div>

                {/* 2. Global Meta Description */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-bold text-zinc-800 dark:text-zinc-200">
                      SEO Meta Description (`&lt;meta name="description"&gt;`) *
                    </label>
                    <span className={`text-[10px] font-mono ${seoDesc.length > 160 ? 'text-rose-500 font-bold' : 'text-emerald-600'}`}>
                      {seoDesc.length} / 160 chars {seoDesc.length > 160 ? '(Too Long)' : '(Optimal)'}
                    </span>
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={seoDesc}
                    onChange={e => setSeoDesc(e.target.value)}
                    placeholder="Enter meta description that summarizes the store offerings, Sanskrit scriptures, and delivery features..."
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                  <p className="text-[10px] text-zinc-400 mt-1">Crucial for search CTR. Google highlights matching search terms from this text.</p>
                </div>

                {/* 3. Meta Keywords */}
                <div>
                  <label className="block font-bold text-zinc-800 dark:text-zinc-200 mb-1">
                    Meta Keywords (`&lt;meta name="keywords"&gt;`)
                  </label>
                  <textarea
                    rows={2}
                    value={seoKeywords}
                    onChange={e => setSeoKeywords(e.target.value)}
                    placeholder="शक्ति से शांति तक, गायत्री मंत्र, दुर्गा मंत्र..."
                    className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                  <p className="text-[10px] text-zinc-400 mt-1">Comma-separated target search phrases for internal search crawlers.</p>
                </div>

                {/* 4. Canonical URL & Social OG Image */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-zinc-800 dark:text-zinc-200 mb-1">
                      Canonical Site Base URL
                    </label>
                    <input
                      type="url"
                      value={seoCanonical}
                      onChange={e => setSeoCanonical(e.target.value)}
                      placeholder="https://shaktiseshantitak.com"
                      className="w-full px-3.5 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-zinc-800 dark:text-zinc-200 mb-1">
                      Social Share Image (`og:image`) — अपलोड करें या link डालें
                    </label>
                    <ImageUrlField
                      value={seoOgImage}
                      busy={isUploading}
                      onChange={setSeoOgImage}
                      onUploadFile={file => processFileUpload(file, 'seo', url => setSeoOgImage(url))}
                    />
                  </div>
                </div>

                {/* 5. Google Site Verification & Search Engine Indexing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-zinc-800 dark:text-zinc-200 mb-1">
                      Google Search Console Tag
                    </label>
                    <input
                      type="text"
                      value={seoVerification}
                      onChange={e => setSeoVerification(e.target.value)}
                      placeholder="google-site-verification-code..."
                      className="w-full px-3.5 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-zinc-800 dark:text-zinc-200 mb-1">
                      Search Engine Robots Indexing
                    </label>
                    <button
                      type="button"
                      onClick={() => setSeoIndexing(!seoIndexing)}
                      className={`w-full py-2 px-3.5 rounded-xl font-bold flex items-center justify-between border transition-all ${
                        seoIndexing
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                          : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        {seoIndexing ? 'INDEX, FOLLOW (Public)' : 'NOINDEX (Private)'}
                      </span>
                      <span className="text-[10px] underline">Click to toggle</span>
                    </button>
                  </div>
                </div>

                {/* 6. Custom Robots.txt Rules */}
                <div>
                  <label className="block font-bold text-zinc-800 dark:text-zinc-200 mb-1">
                    Virtual `robots.txt` & Sitemap Definition
                  </label>
                  <textarea
                    rows={3}
                    value={seoRobots}
                    onChange={e => setSeoRobots(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-zinc-900 text-amber-400 font-mono border border-zinc-800 rounded-xl text-xs outline-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Global Inbuilt SEO Configuration</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Live Search Snippet & Schema Inspector */}
              <div className="lg:col-span-5 space-y-6">
                {/* Simulated Google Search Result */}
                <div className="p-5 bg-zinc-50 dark:bg-zinc-800/80 rounded-2xl border border-zinc-200 dark:border-zinc-700 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider flex items-center gap-1">
                      <Search className="w-3 h-3 text-amber-600" /> Live Google Search Result Preview
                    </span>
                    <span className="text-[9px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">
                      Desktop / Mobile View
                    </span>
                  </div>

                  <div className="p-4 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-4 h-4 rounded-full bg-amber-600 text-white font-serif font-bold text-[9px] flex items-center justify-center">
                        ॐ
                      </div>
                      <span className="text-zinc-800 dark:text-zinc-200 font-medium text-[11px]">
                        {seoCanonical}
                      </span>
                      <span className="text-zinc-400 text-[10px]">› books</span>
                    </div>

                    <h4 className="font-sans font-semibold text-base text-blue-700 dark:text-blue-400 hover:underline cursor-pointer leading-tight pt-0.5">
                      {seoTitle || 'Shakti Se Shanti Tak'}
                    </h4>

                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1">
                      {seoDesc || 'No meta description set.'}
                    </p>
                  </div>

                  <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-900/60 text-[11px] text-amber-900 dark:text-amber-300 space-y-1">
                    <p className="font-bold flex items-center gap-1">
Automated Schema.org Structured Data
                    </p>
                    <p className="text-[10px] text-zinc-600 dark:text-zinc-400">
                      Injected dynamically into document head as `application/ld+json` (Type: `BookStore`, `Book`, `BreadcrumbList`).
                    </p>
                  </div>
                </div>

                {/* Social OpenGraph Image Card Preview */}
                <div className="p-5 bg-zinc-50 dark:bg-zinc-800/80 rounded-2xl border border-zinc-200 dark:border-zinc-700 space-y-3 shadow-xs">
                  <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider flex items-center gap-1">
                    <ImageIcon className="w-3 h-3 text-amber-600" /> OpenGraph Social Share Card Preview
                  </span>

                  <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900">
                    <div className="h-32 bg-zinc-200 dark:bg-zinc-800 relative overflow-hidden">
                      <img
                        src={seoOgImage}
                        alt="Social Share"
                        className="w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80';
                        }}
                      />
                    </div>
                    <div className="p-3">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase">SHAKTI SE SHANTI TAK</span>
                      <p className="font-bold text-xs text-zinc-900 dark:text-white line-clamp-1">{seoTitle}</p>
                      <p className="text-[11px] text-zinc-500 line-clamp-2 mt-0.5">{seoDesc}</p>
                    </div>
                  </div>
                </div>
              </div>
            </form>

            {/* Book-Specific SEO Metadata Catalog Manager */}
            <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-serif font-bold text-lg text-zinc-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-amber-600" /> Scripture-by-Scripture SEO Metadata Manager
                  </h4>
                  <p className="text-xs text-zinc-500">
                    Inspect, customize, and save individual search titles, meta descriptions, and OpenGraph social cards for each scripture title.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-100 dark:bg-zinc-800/60 text-zinc-700 dark:text-zinc-300 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Book Scripture</th>
                      <th className="p-3">SEO Title Status</th>
                      <th className="p-3">Meta Description</th>
                      <th className="p-3">OG Image</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
                    {books.map(b => (
                      <tr key={b.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            <img src={b.coverImage} alt={b.title} className="w-8 h-10 object-cover rounded-md border border-zinc-200 shrink-0"  loading="lazy" decoding="async" />
                            <div>
                              <p className="font-bold text-zinc-900 dark:text-white text-xs">{b.title}</p>
                              <p className="text-[10px] text-zinc-400 font-mono">/book/{b.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          {b.seo?.metaTitle ? (
                            <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 rounded-full font-bold text-[10px]">
                              Custom SEO Tag
                            </span>
                          ) : (
                            <span className="bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 px-2 py-0.5 rounded-full text-[10px]">
                              Default Title
                            </span>
                          )}
                        </td>
                        <td className="p-3 max-w-xs truncate text-zinc-600 dark:text-zinc-400">
                          {b.seo?.metaDescription || b.description}
                        </td>
                        <td className="p-3">
                          <span className="font-mono text-[10px] text-zinc-500 truncate block max-w-[120px]">
                            {b.seo?.ogImage ? 'Custom OG' : 'Default Cover'}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => openEditBookModal(b)}
                            className="px-3 py-1 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 rounded-lg font-bold text-[11px] hover:bg-amber-600 hover:text-white transition-all shadow-2xs"
                          >
                            Manage SEO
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
