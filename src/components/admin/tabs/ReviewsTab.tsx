import React from 'react';
import { isSupabaseConfigured } from '../../../lib/supabase';
import { Plus, Trash2, Database, Image as ImageIcon, Star } from 'lucide-react';
import { Video } from 'lucide-react';
import { isDbReviewId } from '../../../lib/reviewsApi';
import { getYoutubeEmbedUrl, extractYoutubeVideoId } from '../../../utils/youtube';

// Rendered by AdminPage; every value below comes from AdminPage state and handlers.
type ReviewsTabProps = { [key: string]: any };

export const ReviewsTab: React.FC<ReviewsTabProps> = (props) => {
  const { books, deleteReview, refreshReviews, revMediaFilter, reviews, setRevMediaFilter, setShowReviewModal, toggleReviewApproval, triggerToast } = props;
  return (
    <>
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <h3 className="font-serif font-bold text-xl text-zinc-900 dark:text-white flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-500" /> Reader Reviews & Photo/Video Testimonials ({reviews.length})
                </h3>
                <p className="text-xs text-zinc-500">
                  Inspect reader feedback, publish official reviews with photos & videos, and manage public visibility.
                </p>
                {isSupabaseConfigured && reviews.some(r => !isDbReviewId(r.id)) && (
                  <p role="alert" className="mt-2 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-300 rounded-lg px-3 py-2">
                    {reviews.filter(r => !isDbReviewId(r.id)).length} review सिर्फ़ इस ब्राउज़र में हैं — <u>website पर नहीं दिखेंगे</u>। नीचे उस review पर <b>“Website पर Publish करें”</b> दबाएँ।
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await refreshReviews();
                    triggerToast(res.ok === true ? `Database से ${res.count ?? 0} review लोड हुए` : `लोड नहीं हुआ: ${(res as { ok: false; error: string }).error}`);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800"
                >
                  Database से दोबारा लोड
                </button>
                {/* Media Filter Pills */}
                <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setRevMediaFilter('all')}
                    className={`px-3 py-1 rounded-lg transition-colors ${revMediaFilter === 'all' ? 'bg-white dark:bg-zinc-700 text-amber-600 shadow-2xs' : 'text-zinc-500'}`}
                  >
                    All ({reviews.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevMediaFilter('photo')}
                    className={`px-3 py-1 rounded-lg transition-colors flex items-center gap-1 ${revMediaFilter === 'photo' ? 'bg-white dark:bg-zinc-700 text-amber-600 shadow-2xs' : 'text-zinc-500'}`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" /> Photos ({reviews.filter(r => Boolean(r.photoUrl)).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRevMediaFilter('video')}
                    className={`px-3 py-1 rounded-lg transition-colors flex items-center gap-1 ${revMediaFilter === 'video' ? 'bg-white dark:bg-zinc-700 text-amber-600 shadow-2xs' : 'text-zinc-500'}`}
                  >
                    <Video className="w-3.5 h-3.5" /> Videos ({reviews.filter(r => Boolean(r.videoUrl)).length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowReviewModal(true)}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add Review with Photo/Video</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews
                .filter(r => {
                  if (revMediaFilter === 'photo') return Boolean(r.photoUrl);
                  if (revMediaFilter === 'video') return Boolean(r.videoUrl);
                  return true;
                })
                .map(r => {
                  const book = books.find(b => b.id === r.bookId);
                  return (
                    <div key={r.id} className="p-4 bg-zinc-50 dark:bg-zinc-800/40 rounded-2xl border border-zinc-200 dark:border-zinc-700 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1 text-amber-500">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-amber-500 text-amber-500' : 'text-zinc-300 dark:text-zinc-600'}`}
                              />
                            ))}
                          </div>
                          <h4 className="font-bold text-sm text-zinc-900 dark:text-white mt-1">{r.title}</h4>
                          <p className="text-[11px] text-zinc-500">By <strong className="text-zinc-700 dark:text-zinc-300">{r.userName}</strong> • {r.date}
                            {isSupabaseConfigured && !isDbReviewId(r.id) && (
                              <span className="ml-2 text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-1.5 py-0.5 rounded">सिर्फ़ इस ब्राउज़र में</span>
                            )}
                          </p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {book && (
                              <span className="text-[10px] font-mono bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-md">
                                Scripture: {book.title}
                              </span>
                            )}
                            {r.photoUrl && (
                              <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-md flex items-center gap-1">
                                <ImageIcon className="w-3 h-3 text-emerald-600" /> Photo Attached
                              </span>
                            )}
                            {r.videoUrl && (
                              <span className="text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded-md flex items-center gap-1">
                                <Video className="w-3 h-3 text-blue-600" /> Video Review
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await toggleReviewApproval(r.id);
                              triggerToast(res.ok === true
                                ? (r.approved ? 'Review website से हटा दिया' : 'Review website पर publish हो गया!')
                                : `बदलाव database में नहीं हुआ: ${(res as { ok: false; error: string }).error}`);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                              r.approved
                                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 border-zinc-300'
                            }`}
                          >
                            {r.approved ? 'Approved' : (isSupabaseConfigured && !isDbReviewId(r.id) ? 'Website पर Publish करें' : 'Hidden')}
                          </button>
                          <button type="button" aria-label="Review हटाएँ" onClick={async () => {
                            if (!window.confirm('यह review हटाएँ?')) return;
                            const res = await deleteReview(r.id);
                            triggerToast(res.ok === true ? 'Review हटा दिया' : `हटा नहीं: ${(res as { ok: false; error: string }).error}`);
                          }} className="text-rose-600 p-1 hover:bg-rose-50 rounded">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-600 dark:text-zinc-300 italic bg-white dark:bg-zinc-900 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                        "{r.comment}"
                      </p>

                      {/* Photo Attachment Display */}
                      {r.photoUrl && (
                        <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-black/5 relative group">
                          <img src={r.photoUrl} alt="Review attachment" className="w-full h-44 object-cover"  loading="lazy" decoding="async" />
                          <div className="absolute top-2 right-2 bg-black/70 text-white text-[10px] px-2 py-0.5 rounded-md font-mono">
                            Reader Photo
                          </div>
                        </div>
                      )}

                      {/* Video Attachment Display — YouTube link embeds as an iframe, an
                          uploaded/Cloudinary file plays as a normal <video> */}
                      {r.videoUrl && (
                        <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-black relative">
                          {extractYoutubeVideoId(r.videoUrl) ? (
                            <iframe
                              src={getYoutubeEmbedUrl(r.videoUrl)}
                              className="w-full h-48"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          ) : (
                            <video src={r.videoUrl} controls className="w-full h-48 object-cover" />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
    </>
  );
};
