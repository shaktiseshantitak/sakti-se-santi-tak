import React from 'react';
import { isEssentialSection } from '../../../lib/homepageSections';
import { SettingsSubNav } from '../../../components/admin/settings/SettingsSubNav';
import { SettingsSaveBar } from '../../../components/admin/settings/SettingsSaveBar';
import { TextOverridesEditor } from '../../../components/admin/TextOverridesEditor';
import { SiteContentEditor } from '../../../components/admin/SiteContentEditor';
import { ContentListEditor } from '../../../components/admin/ContentListEditor';
import { ThemeColorEditor } from '../../../components/admin/ThemeColorEditor';
import { ImageUrlField } from '../../../components/admin/ImageUrlField';
import { Users, Plus, Trash2, Settings, Download, Upload, X, Save, Pencil } from 'lucide-react';
import { Video } from 'lucide-react';
import { Order, Author } from '../../../types';

// Rendered by AdminPage; every value below comes from AdminPage state and handlers.
type SettingsTabProps = { [key: string]: any };

export const SettingsTab: React.FC<SettingsTabProps> = (props) => {
  const { textOverrides, setTextOverrides, aboutPage, authors, books, contentLists, contentText, customPagesList, editingPageIdx, facebookPixelId, faqItems, footerColumns, gallery, googleAnalyticsId, handleExportBackupJson, handleSaveSettings, headerFaviconUrl, headerLogoUrl, homepageSections, isUploading, legalPages, mediaList, navLabels, newMediaTitle, newMediaUrl, newPageContent, newPageTitle, onNavigate, orders, pageBanners, popupsList, processFileUpload, reviews, setAboutPage, setContentLists, setContentText, setCustomPagesList, setEditingPageIdx, setFacebookPixelId, setFaqItems, setFooterColumns, setGoogleAnalyticsId, setHeaderFaviconUrl, setHeaderLogoUrl, setHomepageSections, setLegalPages, setMediaList, setNavLabels, setNewMediaTitle, setNewMediaUrl, setNewPageContent, setNewPageTitle, setPageBanners, setPopupsList, setSettingsAboutDesc, setSettingsAboutTitle, setSettingsAddress, setSettingsBuyCtaHeadline, setSettingsBuyCtaSubtitle, setSettingsCodEnabled, setSettingsEmail, setSettingsFlatShip, setSettingsFreeShip, setSettingsHeroBadge, setSettingsHeroRating, setSettingsHeroSubtitle, setSettingsHeroTagline, setSettingsHeroTitle, setSettingsLiveStreamEnabled, setSettingsNotice, setSettingsOnlinePaymentEnabled, setSettingsOrdersEmail, setSettingsPhone, setSettingsPrivacyEmail, setSettingsSiteDomain, setSettingsSiteName, setSettingsSiteTagline, setSettingsSubTab, setSettingsUpiEnabled, setSettingsWhatsapp, setShaktiAuthorsSection, setShowMediaModal, setShowPageModal, setSiteTexts, setStatsBand, setThemeColors, setThemeCustomCss, setThemeCustomJs, setThemeFont, setThemeRadius, settingsAboutDesc, settingsAboutTitle, settingsAddress, settingsBuyCtaHeadline, settingsBuyCtaSubtitle, settingsCodEnabled, settingsEmail, settingsFlatShip, settingsFreeShip, settingsHeroBadge, settingsHeroRating, settingsHeroSubtitle, settingsHeroTagline, settingsHeroTitle, settingsLiveStreamEnabled, settingsNotice, settingsOnlinePaymentEnabled, settingsOrdersEmail, settingsPhone, settingsPrivacyEmail, settingsSiteDomain, settingsSiteName, settingsSiteTagline, settingsSubTab, settingsUpiEnabled, settingsWhatsapp, shaktiAuthorsSection, showMediaModal, showPageModal, siteSettings, siteTexts, statsBand, themeColors, themeCustomCss, themeCustomJs, themeFont, themeRadius, triggerToast } = props;
  return (
    <>
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 border-zinc-200 dark:border-zinc-800 gap-4">
              <div>
                <h3 className="font-serif font-bold text-xl text-zinc-900 dark:text-white flex items-center gap-2">
                  <Settings className="w-6 h-6 text-amber-600" /> 100% डायनामिक एंटरप्राइज सीएमएस नियंत्रण
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  वेबसाइट का प्रत्येक भाग (थीम, हेडर, फुटर, कस्टम पेज, पॉपअप, मीडिया एवं एनालिटिक्स) बिना कोडिंग के प्रबंधित करें।
                </p>
              </div>

              <button
                type="button"
                onClick={handleSaveSettings}
                className="bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs px-6 py-2.5 rounded-2xl shadow-md transition-all flex items-center gap-2 shrink-0 self-start sm:self-auto"
              >
                <Save className="w-4 h-4" />
                <span>सुरक्षित करें</span>
              </button>
            </div>

            {/* Sub-Tab Navigation (grouped) */}
            <SettingsSubNav
              active={settingsSubTab}
              onChange={setSettingsSubTab}
              counts={{ popups: popupsList.length, custom_pages: customPagesList.length, media: mediaList.length }}
            />

            <form onSubmit={handleSaveSettings} className="space-y-8 text-xs">
              
              {/* SUB-TAB 1: General Info */}
              {settingsSubTab === 'brand' && (
                <div className="space-y-6">
                  <div className="p-5 bg-amber-500/5 dark:bg-zinc-800/50 rounded-2xl border border-amber-500/20 space-y-4">
                    <h4 className="font-bold text-sm text-amber-800 dark:text-amber-400 uppercase tracking-wider flex items-center gap-2">
                      वेबसाइट का नाम, डोमेन एवं घोषणा पट्टी
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold mb-1">वेबसाइट का नाम</label>
                        <input
                          type="text"
                          value={settingsSiteName}
                          onChange={e => setSettingsSiteName(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-bold"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">वेबसाइट टैगलाइन</label>
                        <input
                          type="text"
                          value={settingsSiteTagline}
                          onChange={e => setSettingsSiteTagline(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">वेबसाइट डोमेन</label>
                      <input
                        type="text"
                        value={settingsSiteDomain}
                        onChange={e => setSettingsSiteDomain(e.target.value)}
                        placeholder="shaktiseshantitak.com"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-mono"
                      />
                      <p className="text-[11px] text-zinc-500 mt-1">सिर्फ़ डोमेन लिखें (https:// के बिना)। यही नाम हेडर, मोबाइल पट्टी, फुटर और बैनर में दिखेगा। खाली = shaktiseshantitak.com</p>
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">हेडर टॉप अनाउंसमेंट टिकर टेक्स्ट</label>
                      <input
                        type="text"
                        value={settingsNotice}
                        onChange={e => setSettingsNotice(e.target.value)}
                        placeholder="e.g. विशेष ऑफर: ₹499+ के आर्डर पर मुफ्त डिलीवरी और 38% डिस्काउंट!"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              )}

              {settingsSubTab === 'contact' && (
                <div className="space-y-6">
                  <div className="p-5 bg-amber-500/5 dark:bg-zinc-800/50 rounded-2xl border border-amber-500/20 space-y-4">
                    <h4 className="font-bold text-sm text-amber-800 dark:text-amber-400 uppercase tracking-wider flex items-center gap-2">
                      संपर्क, ईमेल एवं पता
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block font-semibold mb-1">हेल्पलाइन फ़ोन नंबर</label>
                        <input
                          type="text"
                          value={settingsPhone}
                          onChange={e => setSettingsPhone(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">सपोर्ट ईमेल</label>
                        <input
                          type="email"
                          value={settingsEmail}
                          onChange={e => setSettingsEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">व्हाट्सएप नंबर</label>
                        <input
                          type="text"
                          value={settingsWhatsapp}
                          onChange={e => setSettingsWhatsapp(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-mono text-emerald-600 font-bold"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h5 className="font-bold text-xs text-zinc-700 dark:text-zinc-300">ईमेल पते</h5>
                      <p className="text-[11px] text-zinc-500">ये पते साइट पर दिखते हैं। खाली छोड़ने पर वह पंक्ति नहीं दिखेगी। सिर्फ़ अपना असली, चालू ईमेल लिखें।</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-semibold mb-1">ऑर्डर / बिलिंग ईमेल — वैकल्पिक</label>
                          <input type="email" maxLength={254} value={settingsOrdersEmail} onChange={e => setSettingsOrdersEmail(e.target.value)} placeholder="orders@yourdomain.com" className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-mono" />
                        </div>
                        <div>
                          <label className="block font-semibold mb-1">गोपनीयता / कानूनी ईमेल — वैकल्पिक</label>
                          <input type="email" maxLength={254} value={settingsPrivacyEmail} onChange={e => setSettingsPrivacyEmail(e.target.value)} placeholder="privacy@yourdomain.com" className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-mono" />
                        </div>
                      </div>
                      <p className="text-[11px] text-zinc-500">Policy पेजों के लेख में <code>{'{supportEmail}'}</code>, <code>{'{ordersEmail}'}</code>, <code>{'{privacyEmail}'}</code> लिखने पर यही पते अपने-आप जुड़ जाते हैं।</p>
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">प्रकाशन / कार्यालय पता</label>
                      <input
                        type="text"
                        value={settingsAddress}
                        onChange={e => setSettingsAddress(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              )}

              {settingsSubTab === 'store' && (
                <div className="space-y-6">
                  <div className="p-5 bg-emerald-500/5 dark:bg-zinc-800/50 rounded-2xl border border-emerald-500/20 space-y-4">
                    <h4 className="font-bold text-sm text-emerald-800 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                      डिलीवरी एवं भुगतान नियम (Shipping & COD Controls)
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                      <div>
                        <label className="block font-semibold mb-1">मुफ्त डिलीवरी न्यूनतम राशि</label>
                        <input
                          type="number"
                          value={settingsFreeShip}
                          onChange={e => setSettingsFreeShip(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-bold text-emerald-600"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold mb-1">डिलीवरी शुल्क (Shipping Charge in ₹, जब ऑर्डर मुफ्त-डिलीवरी राशि से कम हो)</label>
                        <input
                          type="number"
                          min={0}
                          value={settingsFlatShip}
                          onChange={e => setSettingsFlatShip(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-bold text-emerald-600"
                        />
                        <p className="text-[10px] text-zinc-500 mt-1">Cart, checkout aur payment — teeno jagah yahi charge lagega. 0 daalne par hamesha free.</p>
                      </div>

                      <div className="pt-4 space-y-3">
                        <label className="flex items-center gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={settingsLiveStreamEnabled}
                            onChange={e => setSettingsLiveStreamEnabled(e.target.checked)}
                            className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500"
                          />
                          <span className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                            लाइव सत्संग (Live Stream) वेबसाइट पर दिखाएं
                          </span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={settingsCodEnabled}
                            onChange={e => setSettingsCodEnabled(e.target.checked)}
                            className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500"
                          />
                          <span className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                            कैश ऑन डिलीवरी (COD) चालू रखें
                          </span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={settingsUpiEnabled}
                            onChange={e => setSettingsUpiEnabled(e.target.checked)}
                            className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500"
                          />
                          <span className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                            BHIM / UPI भुगतान चालू रखें
                          </span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={settingsOnlinePaymentEnabled}
                            onChange={e => setSettingsOnlinePaymentEnabled(e.target.checked)}
                            className="w-5 h-5 rounded text-amber-600 focus:ring-amber-500"
                          />
                          <span className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                            Card / NetBanking (Razorpay) चालू रखें
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {settingsSubTab === 'texts' && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 p-4 space-y-3">
                      <h4 className="font-bold text-sm">हेडर, टॉप-बार और फुटर के शब्द (Header, Top Bar &amp; Footer Texts)</h4>
                      <p className="text-[11px] text-zinc-500">खाली छोड़ने पर पहले जैसा डिफ़ॉल्ट शब्द दिखेगा। किसी शब्द को छुपाना हो तो उसमें एक space डालें। Save करना न भूलें।</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {([
                          ['topBadge', 'टॉप-बार बैज'],
                          ['helplineLabel', 'हेल्पलाइन शब्द'],
                          ['trackingLabel', 'ऑर्डर ट्रैकिंग लिंक'],
                          ['helpLabel', 'सहायता लिंक'],
                          ['currentPageLabel', 'मोबाइल पट्टी का शब्द (default: वर्तमान पेज:)'],
                          ['logoName', 'हेडर में साइट का नाम (खाली = ऊपर वाला Site Brand Name)'],
                          ['logoChip', 'नाम के बगल का छोटा टैग (खाली = Website Domain)'],
                          ['logoSubtitle', 'नाम के नीचे की पंक्ति (खाली = Site Subtitle/टैगलाइन)'],
                          ['searchPlaceholder', 'सर्च बॉक्स का सुझाव-शब्द'],
                          ['footerBrandSuffix', 'फुटर नाम के बाद (खाली = (Website Domain); छुपाने के लिए एक space)'],
                          ['footerHours', 'फुटर में फोन के बाद का समय (default: (Mon-Sat 9 AM - 7 PM IST))'],
                          ['vp1Title', 'फुटर खूबी 1 - शीर्षक'], ['vp1Text', 'फुटर खूबी 1 - विवरण'],
                          ['vp2Title', 'फुटर खूबी 2 - शीर्षक'], ['vp2Text', 'फुटर खूबी 2 - विवरण'],
                          ['vp3Title', 'फुटर खूबी 3 - शीर्षक'], ['vp3Text', 'फुटर खूबी 3 - विवरण'],
                          ['vp4Title', 'फुटर खूबी 4 - शीर्षक'], ['vp4Text', 'फुटर खूबी 4 - विवरण'],
                        ] as const).map(([key, label]) => (
                          <div key={key}>
                            <label className="block text-[11px] font-semibold mb-1">{label}</label>
                            <input
                              type="text"
                              maxLength={160}
                              value={siteTexts[key] || ''}
                              onChange={e => setSiteTexts(prev => ({ ...prev, [key]: e.target.value }))}
                              className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                  <SiteContentEditor value={contentText} onChange={setContentText} />

                  <TextOverridesEditor value={textOverrides} onChange={setTextOverrides} />

                  <ContentListEditor value={contentLists} onChange={setContentLists} />

                  <div className="p-5 bg-fuchsia-500/5 dark:bg-zinc-800/50 rounded-2xl border border-fuchsia-500/20 space-y-3">
                    <h4 className="font-bold text-sm text-fuchsia-800 dark:text-fuchsia-400 uppercase tracking-wider">
                      नेवबार लिंक लेबल (Navbar Link Labels)
                    </h4>
                    <p className="text-xs text-zinc-500">
                      खाली छोड़ने पर मौजूदा डिफ़ॉल्ट (हिंदी/English) टेक्स्ट ही दिखेगा। इमोजी बदलती नहीं।
                    </p>
                    {([
                      ['books', 'Books link ()'],
                      ['curiosity', 'Curiosity link ()'],
                      ['gayatriSecrets', 'Gayatri Secrets link ()'],
                      ['authors', 'Authors link (✍)'],
                      ['gallery', 'Gallery link ()'],
                      ['reviews', 'Reviews link ()'],
                    ] as const).map(([key, label]) => (
                      <div key={key}>
                        <label className="text-[11px] font-bold text-zinc-500 block mb-1">{label}</label>
                        <input
                          type="text"
                          value={navLabels[key] || ''}
                          onChange={e => setNavLabels(prev => ({ ...prev, [key]: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-mono"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {settingsSubTab === 'pagecontent' && (
                <div className="space-y-6">
                  <div className="p-5 bg-emerald-500/5 dark:bg-zinc-800/50 rounded-2xl border border-emerald-500/20 space-y-3">
                    <h4 className="font-bold text-sm text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
                      About Page (हमारे बारे में)
                    </h4>
                    <p className="text-xs text-zinc-500">
                      खाली छोड़ने पर मौजूदा डिफ़ॉल्ट टेक्स्ट ही दिखेगा।
                    </p>
                    {([
                      ['eyebrow', 'Eyebrow Label (top small text)'],
                      ['heading', 'Main Heading'],
                      ['subtitle', 'Subtitle'],
                      ['breadcrumb', 'Breadcrumb Label (पेज के ऊपर रास्ते वाला नाम)'],
                      ['visionTitle', 'Vision Section Title'],
                      ['visionParagraph1', 'Vision Paragraph 1'],
                      ['visionParagraph2', 'Vision Paragraph 2'],
                      ['feature1Title', 'Feature 1 Title'],
                      ['feature1Text', 'Feature 1 Text'],
                      ['feature2Title', 'Feature 2 Title'],
                      ['feature2Text', 'Feature 2 Text'],
                      ['feature3Title', 'Feature 3 Title'],
                      ['feature3Text', 'Feature 3 Text'],
                      ['imageUrl', 'Main Photo Link (image URL)'],
                      ['credit', 'Bottom Credit Line (खाली छोड़ने पर डिफ़ॉल्ट; छुपाने के लिए एक space डालें)'],
                    ] as const).map(([key, label]) => (
                      <div key={key}>
                        <label className="text-[11px] font-bold text-zinc-500 block mb-1">{label}</label>
                        {key === 'imageUrl' ? (
                          <ImageUrlField
                            value={aboutPage[key] || ''}
                            busy={isUploading}
                            onChange={url => setAboutPage(prev => ({ ...prev, [key]: url }))}
                            onUploadFile={file => processFileUpload(file, 'about-page', url => setAboutPage(prev => ({ ...prev, imageUrl: url })))}
                          />
                        ) : (
                          <textarea
                            rows={key.includes('Paragraph') || key === 'subtitle' ? 3 : 1}
                            value={aboutPage[key] || ''}
                            onChange={e => setAboutPage(prev => ({ ...prev, [key]: e.target.value }))}
                            className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-mono"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="p-5 bg-teal-500/5 dark:bg-zinc-800/50 rounded-2xl border border-teal-500/20 space-y-3">
                    <h4 className="font-bold text-sm text-teal-800 dark:text-teal-400 uppercase tracking-wider">
                      पेज बैनर (Gallery / Curiosity / Gayatri Secrets)
                    </h4>
                    <p className="text-xs text-zinc-500">
                      खाली छोड़ने पर मौजूदा डिफ़ॉल्ट टेक्स्ट ही दिखेगा।
                    </p>
                    {([
                      ['galleryTitle', 'Gallery: Title'],
                      ['gallerySubtitle', 'Gallery: Subtitle'],
                      ['curiosityTitle', 'Curiosity: Title'],
                      ['curiositySubtitle', 'Curiosity: Subtitle'],
                      ['gayatriTitle', 'Gayatri Secrets: Title'],
                      ['gayatriSubtitle', 'Gayatri Secrets: Subtitle'],
                      ['authorsBreadcrumb', 'Authors: Breadcrumb Label (default: Revered Authors & Translators)'],
                      ['authorsTitle', 'Authors: Title (आचार्यों की सूची के ऊपर)'],
                      ['authorsSubtitle', 'Authors: Subtitle'],
                      ['authorsPublicationsLabel', 'Authors: "Publications" शब्द'],
                      ['authorsCatalogLabel', 'Authors: "View Catalog →" बटन का शब्द'],
                      ['reviewsTitle', 'Reviews: Title'],
                      ['reviewsSubtitle', 'Reviews: Subtitle'],
                      ['gayatriVideoUrl', 'Home Gayatri Video: YouTube Link (खाली = वीडियो बॉक्स छुपा रहेगा)'],
                    ] as const).map(([key, label]) => (
                      <div key={key}>
                        <label className="text-[11px] font-bold text-zinc-500 block mb-1">{label}</label>
                        <textarea
                          rows={key.toLowerCase().includes('subtitle') ? 2 : 1}
                          value={pageBanners[key] || ''}
                          onChange={e => setPageBanners(prev => ({ ...prev, [key]: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-mono"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 p-4 space-y-3">
                      <h4 className="font-bold text-sm">होम पेज के 4 आंकड़े</h4>
                      <label className="flex items-center gap-2 text-xs font-bold cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={statsBand.enabled}
                          onChange={e => setStatsBand(prev => ({ ...prev, enabled: e.target.checked }))}
                          className="w-4 h-4 rounded"
                        />
                        यह आंकड़ों वाली पट्टी होम पेज पर दिखाएं
                      </label>
                      <p className="text-[11px] text-rose-700">खाली छोड़ने पर: ग्रंथों की संख्या और रेटिंग असली डेटा से अपने-आप आएंगे; पाठक/देशों की संख्या तभी दिखेगी जब आप खुद सच्चा आंकड़ा लिखें। ध्यान दें: यहां सिर्फ़ वही आंकड़े लिखें जो सच हों (जैसे पाठकों की संख्या, रेटिंग) — झूठे आंकड़े ग्राहकों का भरोसा और कानूनी जोखिम दोनों बिगाड़ते हैं।</p>
                      {statsBand.items.map((it, idx) => (
                        <div key={idx} className="grid grid-cols-3 gap-2">
                          <input
                            type="text" maxLength={20} placeholder={['500+', '150,000+', '85+', '4.95 / 5'][idx]}
                            value={it.number}
                            onChange={e => setStatsBand(prev => ({ ...prev, items: prev.items.map((x, i) => i === idx ? { ...x, number: e.target.value } : x) }))}
                            className="px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-bold"
                          />
                          <input
                            type="text" maxLength={70} placeholder={['Sacred Scripture Titles Published', 'Devout Readers & Homes Reached', 'Countries Delivered Worldwide', 'Verified Scholar & Reader Rating'][idx]}
                            value={it.label}
                            onChange={e => setStatsBand(prev => ({ ...prev, items: prev.items.map((x, i) => i === idx ? { ...x, label: e.target.value } : x) }))}
                            className="col-span-2 px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs"
                          />
                        </div>
                      ))}
                    </div>

                  <div className="p-5 bg-rose-500/5 dark:bg-zinc-800/50 rounded-2xl border border-rose-500/20 space-y-3">
                    <h4 className="font-bold text-sm text-rose-800 dark:text-rose-400 uppercase tracking-wider">
                      Revered Authors & Acharyas (Featured Section)
                    </h4>
                    <p className="text-xs text-zinc-500">
                      यह /authors पेज के ऊपर दिखने वाला मुख्य Kunjesh &amp; Poonam Sharma सेक्शन है
                      (नीचे की पूरी Acharyas सूची "Users" tab से अलग manage होती है)।
                      खाली छोड़ने पर मौजूदा डिफ़ॉल्ट टेक्स्ट ही दिखेगा।
                    </p>
                    {([
                      ['badgeText', 'Top Badge Text'],
                      ['heading', 'Heading (after "प्रेरणादायक लेखकद्वय:")'],
                      ['subtitle', 'Subtitle'],
                    ] as const).map(([key, label]) => (
                      <div key={key}>
                        <label className="text-[11px] font-bold text-zinc-500 block mb-1">{label}</label>
                        <textarea
                          rows={key === 'subtitle' ? 2 : 1}
                          value={shaktiAuthorsSection[key] || ''}
                          onChange={e => setShaktiAuthorsSection(prev => ({ ...prev, [key]: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-mono"
                        />
                      </div>
                    ))}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      {([1, 2] as const).map((n) => (
                        <div key={n} className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-700 space-y-2">
                          <p className="text-[11px] font-bold text-rose-700">Author {n}</p>
                          {([
                            [`author${n}Name`, 'Name'],
                            [`author${n}Title`, 'Title'],
                            [`author${n}Role`, 'Role (badge on photo)'],
                            [`author${n}Image`, 'Photo URL'],
                          ] as const).map(([key, label]) => (
                            <div key={key}>
                              <label className="text-[10px] font-bold text-zinc-500 block mb-1">{label}</label>
                              {key.endsWith('Image') ? (
                                <ImageUrlField
                                  value={(shaktiAuthorsSection as any)[key] || ''}
                                  busy={isUploading}
                                  onChange={url => setShaktiAuthorsSection(prev => ({ ...prev, [key]: url }))}
                                  onUploadFile={file => processFileUpload(file, 'authors', url => setShaktiAuthorsSection(prev => ({ ...prev, [key]: url })))}
                                />
                              ) : (
                                <input
                                  type="text"
                                  value={(shaktiAuthorsSection as any)[key] || ''}
                                  onChange={e => setShaktiAuthorsSection(prev => ({ ...prev, [key]: e.target.value }))}
                                  className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800 border rounded-lg text-xs font-mono"
                                />
                              )}
                            </div>
                          ))}
                          <div>
                            <label className="text-[10px] font-bold text-zinc-500 block mb-1">Bio</label>
                            <textarea
                              rows={3}
                              value={(shaktiAuthorsSection as any)[`author${n}Bio`] || ''}
                              onChange={e => setShaktiAuthorsSection(prev => ({ ...prev, [`author${n}Bio`]: e.target.value }))}
                              className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800 border rounded-lg text-xs"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {([
                      ['missionTitle', 'Mission: Title'],
                      ['missionText', 'Mission: Text'],
                      ['visionTitle', 'Vision: Title'],
                      ['visionText', 'Vision: Text'],
                      ['ctaHeading', 'Bottom CTA: Heading'],
                      ['ctaSubtext', 'Bottom CTA: Subtext'],
                      ['ctaButtonText', 'Bottom CTA: Button Text'],
                    ] as const).map(([key, label]) => (
                      <div key={key}>
                        <label className="text-[11px] font-bold text-zinc-500 block mb-1">{label}</label>
                        <textarea
                          rows={key.toLowerCase().includes('text') && !key.toLowerCase().includes('button') ? 2 : 1}
                          value={shaktiAuthorsSection[key] || ''}
                          onChange={e => setShaktiAuthorsSection(prev => ({ ...prev, [key]: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-mono"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="p-5 bg-orange-500/5 dark:bg-zinc-800/50 rounded-2xl border border-orange-500/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-orange-800 dark:text-orange-400 uppercase tracking-wider">
                        FAQ प्रश्न-उत्तर प्रबंधन
                      </h4>
                      <button
                        type="button"
                        onClick={() => setFaqItems(prev => [...prev, { q: 'New Question', a: 'New Answer' }])}
                        className="text-[11px] font-bold bg-orange-600 text-white px-3 py-1.5 rounded-lg"
                      >
                        + Add FAQ
                      </button>
                    </div>
                    <p className="text-xs text-zinc-500">
                      सूची खाली रहने पर मौजूदा डिफ़ॉल्ट FAQ दिखेंगे। यहाँ जोड़ते ही वही असली FAQ page पर दिखेगा।
                    </p>
                    {faqItems.length === 0 && <p className="text-xs text-zinc-500">No custom FAQs yet — default list is showing live.</p>}
                    {faqItems.map((item, idx) => (
                      <div key={idx} className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-700 space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={item.q}
                            onChange={e => setFaqItems(prev => prev.map((f, i) => i === idx ? { ...f, q: e.target.value } : f))}
                            placeholder="Question"
                            className="flex-1 px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border rounded-lg text-xs font-bold"
                          />
                          <button
                            type="button"
                            onClick={() => setFaqItems(prev => prev.filter((_, i) => i !== idx))}
                            className="text-rose-600 text-[11px] font-bold shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={item.a}
                          onChange={e => setFaqItems(prev => prev.map((f, i) => i === idx ? { ...f, a: e.target.value } : f))}
                          placeholder="Answer"
                          className="w-full px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border rounded-lg text-xs"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="p-5 bg-sky-500/5 dark:bg-zinc-800/50 rounded-2xl border border-sky-500/20 space-y-3">
                    <h4 className="font-bold text-sm text-sky-800 dark:text-sky-400 uppercase tracking-wider">
                      कानूनी पृष्ठ (Legal Pages: Privacy / Terms / Shipping / Return)
                    </h4>
                    <p className="text-xs text-zinc-500">
                      खाली छोड़ने पर मौजूदा डिफ़ॉल्ट टेक्स्ट ही दिखेगा। "## शीर्षक" से नया heading बनता है, खाली लाइन से नया paragraph।
                    </p>
                    {(['privacy', 'terms', 'shipping', 'return'] as const).map(key => (
                      <div key={key}>
                        <label className="text-[11px] font-bold text-zinc-500 block mb-1 capitalize">{key} Policy</label>
                        <textarea
                          rows={4}
                          value={legalPages[key] || ''}
                          onChange={e => setLegalPages(prev => ({ ...prev, [key]: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-mono"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUB-TAB 2: Theme Customizer */}
              {settingsSubTab === 'theme' && (
                <div className="p-5 bg-indigo-500/5 dark:bg-zinc-800/50 rounded-2xl border border-indigo-500/20 space-y-5">
                  <h4 className="font-bold text-sm text-indigo-800 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-2">
                    थीम रंग, फॉन्ट एवं कस्टम CSS/JS इंजनों की सेटिंग
                  </h4>

                  <ThemeColorEditor value={themeColors} onChange={setThemeColors} />

                  <div className="border-t border-indigo-500/20 pt-4"><h5 className="font-bold text-xs text-zinc-700 dark:text-zinc-300">फॉन्ट, कोने एवं कस्टम कोड</h5></div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold mb-1">फॉन्ट स्टाइल</label>
                      <input
                        type="text"
                        value={themeFont}
                        onChange={e => setThemeFont(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">कार्ड्स बॉर्डर रेडियस</label>
                      <input
                        type="number"
                        value={themeRadius}
                        onChange={e => setThemeRadius(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div>
                      <label className="block font-semibold mb-1">कस्टम CSS कोड</label>
                      <textarea
                        rows={3}
                        value={themeCustomCss}
                        onChange={e => setThemeCustomCss(e.target.value)}
                        placeholder="e.g. .bg-custom-hero { background: linear-gradient(135deg, #6B1D3A, #2B1B14); }"
                        className="w-full px-3.5 py-2.5 bg-zinc-900 text-amber-300 font-mono text-xs rounded-xl border border-zinc-700"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1">कस्टम जावास्क्रिप्ट कोड</label>
                      <textarea
                        rows={3}
                        value={themeCustomJs}
                        onChange={e => setThemeCustomJs(e.target.value)}
                        placeholder="// Write custom JS code to run on page load"
                        className="w-full px-3.5 py-2.5 bg-zinc-900 text-emerald-400 font-mono text-xs rounded-xl border border-zinc-700"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Logo/favicon URL inputs for the
                  header_footer sub-tab, plus a
                  direct file-upload option (reuses the same
                  processFileUpload helper already used for the book
                  trailer video upload elsewhere in this file — no new
                  upload mechanism invented). */}
              {settingsSubTab === 'header_footer' && (
                <div className="space-y-6">
                  <div className="p-5 bg-amber-500/5 dark:bg-zinc-800/50 rounded-2xl border border-amber-500/20 space-y-4">
                    <h4 className="font-bold text-sm text-amber-800 dark:text-amber-400 uppercase tracking-wider">
                      साइट लोगो (Site Logo)
                    </h4>
                    <p className="text-xs text-zinc-500">
                      Navbar mein logo ke jagah "ॐ" symbol ki jagah dikhega. Khaali chhodne par default "ॐ" symbol hi dikhega.
                    </p>
                    <div className="flex items-center gap-4">
                      {headerLogoUrl && (
                        <img src={headerLogoUrl} alt="Logo preview" className="w-14 h-14 rounded-xl object-cover border border-amber-300" />
                      )}
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={headerLogoUrl}
                          onChange={e => setHeaderLogoUrl(e.target.value)}
                          placeholder="https://... (logo image URL)"
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-mono"
                        />
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          onChange={async e => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            await processFileUpload(file, 'site-logo', (url) => setHeaderLogoUrl(url), {
                              maxSizeBytes: 2 * 1024 * 1024,
                              allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'],
                            });
                          }}
                          className="w-full text-xs"
                        />
                      </div>
                      {headerLogoUrl && (
                        <button type="button" onClick={() => setHeaderLogoUrl('')} className="text-[10px] font-bold text-rose-600 shrink-0">
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-5 bg-sky-500/5 dark:bg-zinc-800/50 rounded-2xl border border-sky-500/20 space-y-4">
                    <h4 className="font-bold text-sm text-sky-800 dark:text-sky-400 uppercase tracking-wider">
                      फ़ेविकॉन (Favicon)
                    </h4>
                    <p className="text-xs text-zinc-500">
                      Browser tab mein dikhne wala chhota icon. Recommended: 32x32px ya 64x64px .png/.ico
                    </p>
                    <div className="flex items-center gap-4">
                      {headerFaviconUrl && (
                        <img src={headerFaviconUrl} alt="Favicon preview" className="w-8 h-8 rounded object-cover border border-sky-300" />
                      )}
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={headerFaviconUrl}
                          onChange={e => setHeaderFaviconUrl(e.target.value)}
                          placeholder="https://... (favicon URL)"
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-mono"
                        />
                        <input
                          type="file"
                          accept="image/png,image/x-icon,image/vnd.microsoft.icon"
                          onChange={async e => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            await processFileUpload(file, 'site-favicon', (url) => setHeaderFaviconUrl(url), {
                              maxSizeBytes: 1 * 1024 * 1024,
                              allowedMimeTypes: ['image/png', 'image/x-icon', 'image/vnd.microsoft.icon'],
                            });
                          }}
                          className="w-full text-xs"
                        />
                      </div>
                      {headerFaviconUrl && (
                        <button type="button" onClick={() => setHeaderFaviconUrl('')} className="text-[10px] font-bold text-rose-600 shrink-0">
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl"
                  >
                    Save Header Settings
                  </button>
                </div>
              )}

              {/* SUB-TAB 3: Homepage Builder */}
              {settingsSubTab === 'homepage' && (
                <div className="space-y-6">
                  <div className="p-5 bg-red-500/5 dark:bg-zinc-800/50 rounded-2xl border border-red-500/20 space-y-4">
                    <h4 className="font-bold text-sm text-red-800 dark:text-red-400 uppercase tracking-wider flex items-center gap-2">
                      मुख्य होमपेज हीरो बैनर ओवरराइड्स (Hero Banner Editor)
                    </h4>

                    <div>
                      <label className="block font-semibold mb-1">मुख्य प्रश्न / हैडलाइन ओवरराइड</label>
                      <input
                        type="text"
                        value={settingsHeroTitle}
                        onChange={e => setSettingsHeroTitle(e.target.value)}
                        placeholder="रिक्त रखने पर चयनित पुस्तक का मुख्य शीर्षक प्रयोग होगा"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-serif font-bold text-amber-900 dark:text-amber-200"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold mb-1">मुख्य टैगलाइन</label>
                        <input
                          type="text"
                          value={settingsHeroTagline}
                          onChange={e => setSettingsHeroTagline(e.target.value)}
                          placeholder="e.g. शक्ति से शांति तक"
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">सब-हेडिंग</label>
                        <input
                          type="text"
                          value={settingsHeroSubtitle}
                          onChange={e => setSettingsHeroSubtitle(e.target.value)}
                          placeholder="e.g. गायत्री मंत्र और दुर्गा मंत्र का अंतर्यात्रा रहस्य"
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold mb-1">टॉप ब्रांड बैज टेक्स्ट</label>
                        <input
                          type="text"
                          value={settingsHeroBadge}
                          onChange={e => setSettingsHeroBadge(e.target.value)}
                          placeholder="e.g. शक्ति से शांति तक • shaktiseshantitak.com"
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">रेटिंग एवं समीक्षा बैज टेक्स्ट (खाली छोड़ें = असली रेटिंग अपने-आप दिखेगी)</label>
                        <input
                          type="text"
                          value={settingsHeroRating}
                          onChange={e => setSettingsHeroRating(e.target.value)}
                          placeholder="खाली = असली रेटिंग अपने-आप (समीक्षाओं से)"
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="p-5 bg-purple-500/5 dark:bg-zinc-800/50 rounded-2xl border border-purple-500/20 space-y-4">
                    <h4 className="font-bold text-sm text-purple-800 dark:text-purple-400 uppercase tracking-wider flex items-center gap-2">
                      विषय-वस्तु एवं बाई सेक्शन टेक्स्ट (Homepage Section Content)
                    </h4>

                    <div className="space-y-3">
                      <div>
                        <label className="block font-semibold mb-1">विषय-वस्तु सेक्शन मुख्य हेडिंग</label>
                        <input
                          type="text"
                          value={settingsAboutTitle}
                          onChange={e => setSettingsAboutTitle(e.target.value)}
                          placeholder="e.g. 'शक्ति से शांति तक' ग्रंथ में क्या सम्मिलित है?"
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">विषय-वस्तु विवरण</label>
                        <textarea
                          rows={2}
                          value={settingsAboutDesc}
                          onChange={e => setSettingsAboutDesc(e.target.value)}
                          placeholder="e.g. वैदिक परंपरा, मंत्र साधना और आधुनिक जीवन के परिप्रेक्ष्य में एक संतुलित आध्यात्मिक विमर्श।"
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div>
                        <label className="block font-semibold mb-1">अंतिम खरीद ऑफर सेक्शन हैडलाइन</label>
                        <input
                          type="text"
                          value={settingsBuyCtaHeadline}
                          onChange={e => setSettingsBuyCtaHeadline(e.target.value)}
                          placeholder="e.g. आज ही 'शक्ति से शांति तक' ग्रंथ अपने द्वार मंगवाएं"
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-bold"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">अंतिम खरीद ऑफर सेक्शन सबटाइटल</label>
                        <input
                          type="text"
                          value={settingsBuyCtaSubtitle}
                          onChange={e => setSettingsBuyCtaSubtitle(e.target.value)}
                          placeholder="e.g. गायत्री मंत्र और दुर्गा मंत्र की अंतर्यात्रा पर चलें।"
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl"
                        />
                      </div>
                    </div>
                  </div>

                  {/* homepage section visibility +
                      order manager — controls which of HomePage.tsx's
                      sections show, and in what order. */}
                  <div className="p-5 bg-emerald-500/5 dark:bg-zinc-800/50 rounded-2xl border border-emerald-500/20 space-y-3">
                    <h4 className="font-bold text-sm text-emerald-800 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                      होमपेज सेक्शन दृश्यता व क्रम (Section Visibility & Order)
                    </h4>
                    <p className="text-xs text-zinc-500">Toggle a section off to hide it, or use the arrows to reorder.</p>
                    <div className="space-y-2">
                      {[...homepageSections].sort((a, b) => a.order - b.order).map((sec, idx, sorted) => (
                        <div key={sec.id} className="flex items-center gap-3 p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-700">
                          <label className="flex items-center gap-2 flex-1 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={sec.enabled}
                              disabled={isEssentialSection(sec.type)}
                              title={isEssentialSection(sec.type) ? 'This section is required and cannot be hidden' : undefined}
                              onChange={e => setHomepageSections(prev => prev.map(s => s.id === sec.id ? { ...s, enabled: e.target.checked } : s))}
                              className="w-4 h-4 rounded text-amber-600"
                            />
                            <span className="text-xs font-bold">{sec.name}</span>
                          </label>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const prevSec = sorted[idx - 1];
                              setHomepageSections(prev => prev.map(s => {
                                if (s.id === sec.id) return { ...s, order: prevSec.order };
                                if (s.id === prevSec.id) return { ...s, order: sec.order };
                                return s;
                              }));
                            }}
                            className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30 text-xs font-bold"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === sorted.length - 1}
                            onClick={() => {
                              const nextSec = sorted[idx + 1];
                              setHomepageSections(prev => prev.map(s => {
                                if (s.id === sec.id) return { ...s, order: nextSec.order };
                                if (s.id === nextSec.id) return { ...s, order: sec.order };
                                return s;
                              }));
                            }}
                            className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 disabled:opacity-30 text-xs font-bold"
                          >
                            ↓
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* admin-managed footer columns —
                      extra link columns rendered below the 4 built-in ones
                      on every page's footer. */}
                  <div className="p-5 bg-sky-500/5 dark:bg-zinc-800/50 rounded-2xl border border-sky-500/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-sky-800 dark:text-sky-400 uppercase tracking-wider flex items-center gap-2">
                        अतिरिक्त फुटर कॉलम (Extra Footer Columns)
                      </h4>
                      <button
                        type="button"
                        onClick={() => setFooterColumns(prev => [...prev, { id: `fc-${Date.now()}`, title: 'New Column', links: [] }])}
                        className="text-[11px] font-bold bg-sky-600 text-white px-3 py-1.5 rounded-lg"
                      >
                        + Add Column
                      </button>
                    </div>
                    {footerColumns.length === 0 && <p className="text-xs text-zinc-500">No extra columns yet.</p>}
                    {footerColumns.map(col => (
                      <div key={col.id} className="p-3 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-700 space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={col.title}
                            onChange={e => setFooterColumns(prev => prev.map(c => c.id === col.id ? { ...c, title: e.target.value } : c))}
                            placeholder="Column Title"
                            className="flex-1 px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border rounded-lg text-xs font-bold"
                          />
                          <button
                            type="button"
                            onClick={() => setFooterColumns(prev => prev.filter(c => c.id !== col.id))}
                            className="text-rose-600 text-[11px] font-bold shrink-0"
                          >
                            Remove Column
                          </button>
                        </div>
                        {col.links.map(link => (
                          <div key={link.id} className="flex items-center gap-2 pl-3">
                            <input
                              type="text"
                              value={link.label}
                              onChange={e => setFooterColumns(prev => prev.map(c => c.id === col.id ? { ...c, links: c.links.map(l => l.id === link.id ? { ...l, label: e.target.value } : l) } : c))}
                              placeholder="Link text"
                              className="flex-1 px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border rounded-lg text-[11px]"
                            />
                            <input
                              type="text"
                              value={link.url || ''}
                              onChange={e => setFooterColumns(prev => prev.map(c => c.id === col.id ? { ...c, links: c.links.map(l => l.id === link.id ? { ...l, url: e.target.value } : l) } : c))}
                              placeholder="https:// (leave blank for internal page)"
                              className="flex-1 px-2.5 py-1.5 bg-zinc-100 dark:bg-zinc-800 border rounded-lg text-[11px] font-mono"
                            />
                            <button
                              type="button"
                              onClick={() => setFooterColumns(prev => prev.map(c => c.id === col.id ? { ...c, links: c.links.filter(l => l.id !== link.id) } : c))}
                              className="text-rose-600 text-[10px] font-bold shrink-0"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => setFooterColumns(prev => prev.map(c => c.id === col.id ? { ...c, links: [...c.links, { id: `fl-${Date.now()}`, label: 'New Link', page: 'home', url: '' }] } : c))}
                          className="text-[10px] font-bold text-sky-700 dark:text-sky-400 pl-3"
                        >
                          + Add Link
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUB-TAB 4: Popups Manager */}
              {settingsSubTab === 'popups' && (
                <div className="p-5 bg-amber-500/5 dark:bg-zinc-800/50 rounded-2xl border border-amber-500/20 space-y-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-amber-800 dark:text-amber-400 uppercase tracking-wider flex items-center gap-2">
                      ऑफर एवं स्वागत पॉपअप्स प्रबंधन (Promotional Popups)
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        // A new popup used to always default to a generic
                        // Unsplash stock photo, completely unrelated to any
                        // real book — admins who didn't notice/change the
                        // image field ended up publishing a popup showing a
                        // random stock image instead of their own book.
                        // Defaults to the site's actual featured book cover
                        // now (still fully editable below).
                        const defaultBook = books.find(b => b.id === siteSettings.featuredHeroBookId) || books[0];
                        const newP = {
                          id: 'popup-' + Date.now(),
                          title: 'विशेष फेस्टिवल डिस्काउंट',
                          headline: 'मुफ्त होम डिलीवरी एवं विशेष गिफ्ट पैक प्राप्त करें!',
                          bodyText: defaultBook?.description || 'गायत्री मंत्र और दुर्गा सप्तशती के अंतर्यात्रा रहस्यों पर आधारित प्रामाणिक ग्रंथ।',
                          imageUrl: defaultBook?.coverImage || '',
                          buttonText: 'अभी आर्डर करें',
                          buttonUrl: 'checkout',
                          active: true,
                        };
                        setPopupsList(prev => [...prev, newP]);
                      }}
                      className="bg-amber-600 text-white px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> नया पॉपअप जोड़ें
                    </button>
                  </div>

                  <div className="space-y-4">
                    {popupsList.map((pop, idx) => (
                      <div key={pop.id || idx} className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-amber-900 dark:text-amber-300">
                            पॉपअप #{idx + 1}: {pop.title}
                          </span>
                          <div className="flex items-center gap-3">
                            <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold">
                              <input
                                type="checkbox"
                                checked={pop.active}
                                onChange={e => {
                                  const updated = [...popupsList];
                                  updated[idx].active = e.target.checked;
                                  setPopupsList(updated);
                                }}
                                className="w-4 h-4 text-amber-600 rounded"
                              />
                              <span>सक्रिय</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => setPopupsList(prev => prev.filter((_, i) => i !== idx))}
                              className="text-red-500 hover:text-red-700 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold mb-1">टैग / टाइटल</label>
                            <input
                              type="text"
                              value={pop.title || ''}
                              onChange={e => {
                                const updated = [...popupsList];
                                updated[idx].title = e.target.value;
                                setPopupsList(updated);
                              }}
                              className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold mb-1">क्लिक पर कहाँ ले जाए</label>
                            <input
                              type="text"
                              value={pop.buttonUrl || ''}
                              onChange={e => {
                                const updated = [...popupsList];
                                updated[idx].buttonUrl = e.target.value;
                                setPopupsList(updated);
                              }}
                              placeholder="checkout / books / https://..."
                              className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border rounded-lg text-xs font-mono"
                            />
                          </div>
                        </div>

                        {/* imageUrl was part of the data
                            model and used when rendering the live popup,
                            but this form never exposed a field to view or
                            edit it — so a wrong/leftover image saved on an
                            older popup could never be fixed or removed
                            from here. Now editable + previewed + clearable. */}
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">तस्वीर — अपलोड करें या link डालें</label>
                          <ImageUrlField
                            value={pop.imageUrl || ''}
                            busy={isUploading}
                            onChange={url => { const updated = [...popupsList]; updated[idx].imageUrl = url; setPopupsList(updated); }}
                            onUploadFile={file => processFileUpload(file, 'popups', url => { const updated = [...popupsList]; updated[idx].imageUrl = url; setPopupsList(updated); })}
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold mb-1">मुख्य हैडलाइन</label>
                          <input
                            type="text"
                            value={pop.headline}
                            onChange={e => {
                              const updated = [...popupsList];
                              updated[idx].headline = e.target.value;
                              setPopupsList(updated);
                            }}
                            className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border rounded-lg text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">बटन का टेक्स्ट</label>
                          <input
                            type="text"
                            value={pop.buttonText}
                            onChange={e => {
                              const updated = [...popupsList];
                              updated[idx].buttonText = e.target.value;
                              setPopupsList(updated);
                            }}
                            className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border rounded-lg text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold mb-1">विवरण</label>
                          <textarea
                            rows={2}
                            value={pop.bodyText}
                            onChange={e => {
                              const updated = [...popupsList];
                              updated[idx].bodyText = e.target.value;
                              setPopupsList(updated);
                            }}
                            className="w-full px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border rounded-lg text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUB-TAB 5: Custom Pages CMS */}
              {settingsSubTab === 'custom_pages' && (
                <div className="p-5 bg-blue-500/5 dark:bg-zinc-800/50 rounded-2xl border border-blue-500/20 space-y-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-blue-800 dark:text-blue-400 uppercase tracking-wider flex items-center gap-2">
                      डायनामिक कस्टम पेज क्रिएटर (Unlimited Custom CMS Pages)
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowPageModal(true)}
                      className="bg-blue-600 text-white px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> नया कस्टम पृष्ठ बनाएं
                    </button>
                  </div>

                  <div className="space-y-4">
                    {customPagesList.map((pg, idx) => (
                      <div key={pg.id || idx} className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl flex items-center justify-between gap-4">
                        <div>
                          <h5 className="font-serif font-bold text-sm text-zinc-900 dark:text-white">
                            {pg.title}
                          </h5>
                          <code className="text-[11px] font-mono text-amber-600">
                            URL Slug: /{pg.slug}
                          </code>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onNavigate(pg.slug)}
                            className="px-3 py-1.5 bg-amber-500/20 text-amber-900 dark:text-amber-200 rounded-lg text-xs font-bold"
                          >
                            पृष्ठ देखें (View Page)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setNewPageTitle(pg.title);
                              setNewPageContent(pg.content || '');
                              setEditingPageIdx(idx);
                              setShowPageModal(true);
                            }}
                            className="text-sky-600 hover:text-sky-700 p-1.5"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCustomPagesList(prev => prev.filter((_, i) => i !== idx))}
                            className="text-red-500 hover:text-red-700 p-1.5"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {customPagesList.length === 0 && (
                    <p className="text-xs text-zinc-500">अभी कोई कस्टम पेज नहीं बना। ऊपर बटन से बनाएं।</p>
                  )}
                </div>
              )}

              {/* Add/Edit Custom Page modal — same "button existed, modal
                  never built" gap as Media Library above. */}
              {showPageModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                  <div className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 space-y-3 max-h-[85vh] overflow-y-auto">
                    <div className="flex justify-between items-center">
                      <h4 className="font-serif font-bold text-lg text-zinc-900 dark:text-white">
                        {editingPageIdx !== null ? 'पृष्ठ संपादित करें' : 'नया पृष्ठ बनाएं'}
                      </h4>
                      <button onClick={() => { setShowPageModal(false); setEditingPageIdx(null); }} className="text-zinc-400"><X className="w-5 h-5" /></button>
                    </div>
                    <input
                      type="text" value={newPageTitle} onChange={e => setNewPageTitle(e.target.value)}
                      placeholder="पृष्ठ का शीर्षक" className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border rounded-xl text-xs"
                    />
                    <textarea
                      value={newPageContent} onChange={e => setNewPageContent(e.target.value)}
                      placeholder="पृष्ठ की सामग्री" rows={8}
                      className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border rounded-xl text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newPageTitle.trim()) return;
                        const slug = 'page-' + newPageTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36);
                        if (editingPageIdx !== null) {
                          setCustomPagesList(prev => prev.map((p, i) => i === editingPageIdx ? { ...p, title: newPageTitle, content: newPageContent, updatedAt: new Date().toLocaleDateString('hi-IN') } : p));
                        } else {
                          setCustomPagesList(prev => [...prev, {
                            id: slug, slug, title: newPageTitle, content: newPageContent,
                            updatedAt: new Date().toLocaleDateString('hi-IN'),
                          }]);
                        }
                        setNewPageTitle(''); setNewPageContent(''); setEditingPageIdx(null); setShowPageModal(false);
                        triggerToast('Page Saved! अब नीचे Save Settings दबाएं।');
                      }}
                      className="w-full bg-blue-600 text-white font-bold text-xs py-2.5 rounded-xl"
                    >
                      सेव करें
                    </button>
                  </div>
                </div>
              )}

              {/* SUB-TAB 6: Media Library */}
              {settingsSubTab === 'media' && (
                <div className="p-5 bg-emerald-500/5 dark:bg-zinc-800/50 rounded-2xl border border-emerald-500/20 space-y-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-emerald-800 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                      मीडिया एवं प्रकाशन एसेट लाइब्रेरी (Media Library)
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowMediaModal(true)}
                      className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1"
                    >
                      <Upload className="w-4 h-4" /> नई इमेज/PDF लिंक जोड़ें
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {mediaList.map((m, idx) => (
                      <div key={m.id || idx} className="p-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl space-y-2">
                        {m.url && (
                          <div className="w-full h-32 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                            <img src={m.url} alt={m.title} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <p className="font-bold text-xs truncate">{m.title}</p>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-mono text-zinc-500">{m.sizeMB || '1 MB'}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(m.url);
                                triggerToast('Media URL Copied!');
                              }}
                              className="text-amber-600 font-bold hover:underline"
                            >
                              URL कॉपी करें
                            </button>
                            <button
                              type="button"
                              onClick={() => setMediaList(prev => prev.filter((_, i) => i !== idx))}
                              className="text-rose-600 font-bold hover:underline"
                            >
                              हटाएं
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {mediaList.length === 0 && (
                    <p className="text-xs text-zinc-500">अभी कोई मीडिया नहीं जोड़ी गई। ऊपर बटन से जोड़ें।</p>
                  )}
                </div>
              )}

              {/* Add Media modal — real add flow (URL or file upload,
                  reusing the same processFileUpload helper used elsewhere
                  in this file), previously the button existed but no
                  modal was ever built to actually add anything. */}
              {showMediaModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                  <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-serif font-bold text-lg text-zinc-900 dark:text-white">मीडिया जोड़ें</h4>
                      <button onClick={() => setShowMediaModal(false)} className="text-zinc-400"><X className="w-5 h-5" /></button>
                    </div>
                    <input
                      type="text" value={newMediaTitle} onChange={e => setNewMediaTitle(e.target.value)}
                      placeholder="शीर्षक" className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border rounded-xl text-xs"
                    />
                    <input
                      type="text" value={newMediaUrl} onChange={e => setNewMediaUrl(e.target.value)}
                      placeholder="https://... (image/PDF URL)" className="w-full px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border rounded-xl text-xs font-mono"
                    />
                    <p className="text-[10px] text-zinc-400 text-center">— या —</p>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={async e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        await processFileUpload(file, 'media-library', (url) => setNewMediaUrl(url), {
                          maxSizeBytes: 10 * 1024 * 1024,
                          allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'],
                        });
                      }}
                      className="w-full text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newMediaTitle.trim() || !newMediaUrl.trim()) return;
                        setMediaList(prev => [...prev, {
                          id: `media-${Date.now()}`, title: newMediaTitle, url: newMediaUrl,
                          type: newMediaUrl.endsWith('.pdf') ? 'pdf' : 'image', sizeMB: '—', folder: 'General',
                        }]);
                        setNewMediaTitle(''); setNewMediaUrl(''); setShowMediaModal(false);
                        triggerToast('Media Added! अब नीचे Save Settings दबाएं।');
                      }}
                      className="w-full bg-emerald-600 text-white font-bold text-xs py-2.5 rounded-xl"
                    >
                      जोड़ें
                    </button>
                  </div>
                </div>
              )}

              {/* SUB-TAB 7: Analytics */}
              {settingsSubTab === 'analytics' && (
                <div className="p-5 bg-teal-500/5 dark:bg-zinc-800/50 rounded-2xl border border-teal-500/20 space-y-4">
                  <h4 className="font-bold text-sm text-teal-800 dark:text-teal-400 uppercase tracking-wider flex items-center gap-2">
                    एनालिटिक्स, गूगल पिक्सल एवं ट्रैकिंग कोड्स
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold mb-1">गूगल एनालिटिक्स ID (Google Analytics Measurement ID)</label>
                      <input
                        type="text"
                        value={googleAnalyticsId}
                        onChange={e => setGoogleAnalyticsId(e.target.value)}
                        placeholder="e.g. G-XXXXXXXXXX"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">फेसबुक / मेटा पिक्सल ID (Facebook Pixel ID)</label>
                      <input
                        type="text"
                        value={facebookPixelId}
                        onChange={e => setFacebookPixelId(e.target.value)}
                        placeholder="e.g. 123456789012345"
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-TAB 8: Backup & Restore */}
              {settingsSubTab === 'backup' && (
                <div className="p-5 bg-purple-500/5 dark:bg-zinc-800/50 rounded-2xl border border-purple-500/20 space-y-4">
                  <h4 className="font-bold text-sm text-purple-800 dark:text-purple-400 uppercase tracking-wider flex items-center gap-2">
                    वन-क्लिक डेटाबेस बैकअप एवं सम्पूर्ण रीस्टोर
                  </h4>

                  <p className="text-xs text-zinc-600 dark:text-zinc-300">
                    वेबसाइट की सम्पूर्ण सेटिंग्स, पुस्तकें, आर्डर्स, कूपन तथा ब्लॉग्स का एक क्लिक में JSON बैकअप डाउनलोड करें या नए डोमेन पर तुरंत रीस्टोर करें।
                  </p>

                  <div className="flex flex-wrap gap-4 pt-2">
                    <button
                      type="button"
                      onClick={handleExportBackupJson}
                      className="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-6 py-3 rounded-2xl shadow-md flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>संपूर्ण बैकअप JSON डाउनलोड करें</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-zinc-500 font-medium">
                  बदलावों को तुरंत लाइव वेबसाइट पर लागू करने के लिए नीचे बटन पर क्लिक करें।
                </p>
                <button
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-500 text-white font-black text-sm px-8 py-3.5 rounded-2xl shadow-xl transition-all active:scale-95 flex items-center gap-2"
                >
                  <Save className="w-5 h-5 text-amber-200" />
                  <span>कंट्रोल पैनल सेटिंग्स सुरक्षित / अपडेट करें</span>
                </button>
              </div>
            <SettingsSaveBar />
            </form>

            {/* Floating Sticky Save Button for Control Panel */}
            <div className="fixed bottom-6 right-6 z-40 bg-zinc-900 text-amber-300 border-2 border-amber-500 rounded-2xl p-3 shadow-2xl flex items-center gap-3 animate-bounce">
              <div className="hidden sm:block text-xs font-bold">
                <p className="text-white">कंट्रोल पैनल अपडेट करें</p>
                <p className="text-[10px] text-zinc-400">Save changes instantly</p>
              </div>
              <button
                type="button"
                onClick={handleSaveSettings}
                className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs px-5 py-2.5 rounded-xl shadow-md flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>अपडेट करें</span>
              </button>
            </div>
          </div>
    </>
  );
};
