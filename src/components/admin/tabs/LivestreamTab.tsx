import React from 'react';
import { Settings, X, Save } from 'lucide-react';
import { Radio, Video } from 'lucide-react';

// Rendered by AdminPage; every value below comes from AdminPage state and handlers.
type LivestreamTabProps = { [key: string]: any };

export const LivestreamTab: React.FC<LivestreamTabProps> = (props) => {
  const { currentStream, handleStartLiveStreamSubmit, isLive, lsDesc, lsEmbedUrl, lsSpeaker, lsTitle, onOpenLiveStudio, setLsDesc, setLsEmbedUrl, setLsSpeaker, setLsTitle, siteSettings, stopStream, triggerToast } = props;
  return (
    <>
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`font-mono font-bold text-[10px] px-2.5 py-0.5 rounded-md border ${
                    isLive ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse' : 'bg-zinc-100 text-zinc-600 border-zinc-300'
                  }`}>
                    {isLive ? 'LIVE BROADCASTING' : 'OFFLINE'}
                  </span>
                  <h3 className="font-serif font-bold text-xl text-zinc-900 dark:text-white flex items-center gap-2">
                    <Radio className="w-5 h-5 text-rose-600" /> Live Studio & Broadcast Master Control
                  </h3>
                </div>
                <p className="text-xs text-zinc-500 mt-1">
                  Manage live spiritual discourse, stream title, YouTube live embed link, and audience interactions.
                </p>
                <p className={`text-[11px] font-bold mt-1 ${siteSettings.liveStreamEnabled === true ? 'text-emerald-700' : 'text-rose-700'}`}>
                  वेबसाइट पर लाइव सत्संग अभी: {siteSettings.liveStreamEnabled === true ? 'चालू' : 'बंद'} — बदलने के लिए Settings टैब में "लाइव सत्संग वेबसाइट पर दिखाएं" चुनकर Save करें।
                </p>
              </div>

              {onOpenLiveStudio && (
                <button
                  type="button"
                  onClick={onOpenLiveStudio}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow flex items-center gap-2"
                >
                  <Video className="w-4 h-4" />
                  <span>Launch Live Studio Screen</span>
                </button>
              )}
            </div>

            <form onSubmit={handleStartLiveStreamSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              <div className="space-y-4 bg-zinc-50 dark:bg-zinc-800/40 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700">
                <h4 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                  <Settings className="w-4 h-4 text-amber-600" /> Stream Parameters & Embed
                </h4>

                <div>
                  <label className="block font-semibold mb-1 text-zinc-700 dark:text-zinc-300">Live Session Title *</label>
                  <input
                    type="text"
                    required
                    value={lsTitle}
                    onChange={e => setLsTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-zinc-700 dark:text-zinc-300">Revered Speaker / Acharya *</label>
                  <input
                    type="text"
                    required
                    value={lsSpeaker}
                    onChange={e => setLsSpeaker(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-zinc-700 dark:text-zinc-300">YouTube / Stream URL</label>
                  <input
                    type="text"
                    value={lsEmbedUrl}
                    onChange={e => setLsEmbedUrl(e.target.value)}
                    placeholder="Koi bhi YouTube link paste karein, ya HLS/Drive embed URL"
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl font-mono"
                  />
                  <p className="text-[10px] text-zinc-500 mt-1">
                    Ab koi bhi YouTube link format chalega (watch, youtu.be, shorts) — automatically embed format mein convert ho jayega.
                  </p>
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-zinc-700 dark:text-zinc-300">Session Description</label>
                  <textarea
                    rows={3}
                    value={lsDesc}
                    onChange={e => setLsDesc(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  />
                </div>

                <div className="pt-2 flex gap-3">
                  {isLive ? (
                    <button
                      type="button"
                      onClick={() => {
                        stopStream();
                        triggerToast('Live Broadcast Stopped');
                      }}
                      className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 rounded-xl shadow text-xs flex items-center justify-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      <span>End Live Broadcast</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow text-xs flex items-center justify-center gap-2"
                    >
                      <Radio className="w-4 h-4" />
                      <span>Start Live Broadcast Now</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Active Stream Details Preview */}
              <div className="bg-zinc-50 dark:bg-zinc-800/40 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700 space-y-4">
                <h4 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
                  <Radio className="w-4 h-4 text-rose-500" /> Active Audience Screen Status
                </h4>

                {currentStream ? (
                  <div className="space-y-3">
                    <div className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-1">
                      <span className="text-[10px] font-mono text-emerald-600 font-bold uppercase">LIVE SESSION ACTIVE</span>
                      <h5 className="font-bold text-sm text-zinc-900 dark:text-white">{currentStream.title}</h5>
                      <p className="text-xs text-zinc-500">Speaker: {currentStream.speaker}</p>
                      <p className="text-xs text-zinc-400 mt-2">{currentStream.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-center font-mono">
                      <div className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <span className="text-[10px] text-zinc-400 uppercase block">Live Viewers</span>
                        <span className="font-bold text-lg text-amber-600">{currentStream.viewerCount || 1}</span>
                      </div>
                      <div className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <span className="text-[10px] text-zinc-400 uppercase block">Live Hearts</span>
                        <span className="font-bold text-lg text-rose-600">{currentStream.likesCount || 0}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center text-zinc-400 space-y-2">
                    <Radio className="w-8 h-8 mx-auto text-zinc-300 dark:text-zinc-600" />
                    <p className="text-xs">No active live stream. Fill parameters and click Start to go live.</p>
                  </div>
                )}
              </div>
            </form>
          </div>
    </>
  );
};
