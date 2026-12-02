import { useSiteContent } from '../../lib/useSiteContent';
import React from 'react';
import { User, BookOpen, ShoppingCart, Heart, ArrowRight } from 'lucide-react';
import { Book } from '../../types';
import { useBooks } from '../../context/BookContext';
import { getSiteDomain } from '../../utils/siteDomain';

interface ShaktiAuthorsSectionProps {
  onBuyNow: (book?: Book) => void;
  shaktiBook?: Book;
}

// This is the EXACT original hardcoded text that used to live directly in
// this component's JSX (verified byte-identical). It's the DEFAULT for
// any field the admin hasn't edited in Control Panel yet — so nothing
// visually changes for a site that hasn't touched these new settings.
const DEFAULTS = {
  badgeText: 'लेखकों के बारे में',
  heading: 'कुंजेश शर्मा एवं पूनम शर्मा',
  subtitle: "‘शक्ति से शांति तक’ ग्रंथ के लेखक एवं लेखिका।",
  author1Name: 'कुंजेश शर्मा',
  author1Title: 'लेखक',
  author1Bio: 'इस ग्रंथ की आध्यात्मिक प्रेरणा और मार्गदर्शन में कुंजेश शर्मा (कुंज बिहारी शर्मा) का विशेष योगदान और आशीर्वाद रहा है। उनकी साधना-परंपरा, आध्यात्मिक अनुभव और देवी-उपासना से प्राप्त ज्ञान ने इस ग्रंथ को पूर्ण रूप देने में महत्वपूर्ण भूमिका निभाई है।',
  author1Image: '/images/shakti-se-shanti-tak-cover.webp',
  author1Role: 'लेखक, शक्ति से शांति तक',
  author2Name: 'पूनम शर्मा',
  author2Title: 'लेखिका',
  author2Bio: 'पूनम शर्मा शक्ति-साधना, मंत्र-साधना और आध्यात्मिक मार्ग के प्रति गहरी श्रद्धा रखने वाली साधिका हैं। उन्होंने साधना, अनुभव, अध्ययन और आध्यात्मिक प्रेरणा के आधार पर इस ग्रंथ का संकलन किया है।',
  author2Image: '/images/shakti-se-shanti-tak-cover.webp',
  author2Role: 'लेखिका, शक्ति से शांति तक',
  missionTitle: 'हमारा उद्देश्य',
  missionText: 'साधकों को सरल भाषा में साधना-मार्ग का ज्ञान देना, ताकि हर साधक देवी-कृपा और आध्यात्मिक उन्नति की दिशा में आगे बढ़ सके।',
  visionTitle: 'हमारा दृष्टिकोण',
  visionText: 'मंत्र जप को केवल उच्चारण से आगे ले जाकर साधक को भीतर के प्रकाश, संतुलन और मौन तक पहुँचाना।',
  ctaHeading: "लेखकों के इस पावन ग्रंथ 'शक्ति से शांति तक' को आज ही मंगवाएं",
  ctaSubtext: '{domain} से सीधे आर्डर करें।',
  ctaButtonText: 'अभी प्राप्त करें',
};

export const ShaktiAuthorsSection: React.FC<ShaktiAuthorsSectionProps> = ({
  onBuyNow,
  shaktiBook,
}) => {
  const tx = useSiteContent();

  const { siteSettings } = useBooks();
  const s = siteSettings.shaktiAuthorsSection || {};
  const t = (key: keyof typeof DEFAULTS) => (s[key] || DEFAULTS[key]).split('{domain}').join(getSiteDomain(siteSettings));

  const authors = [
    {
      id: 'kunjesh-sharma',
      name: t('author1Name'),
      title: t('author1Title'),
      bio: t('author1Bio'),
      image: t('author1Image'),
      role: t('author1Role'),
    },
    {
      id: 'poonam-sharma',
      name: t('author2Name'),
      title: t('author2Title'),
      bio: t('author2Bio'),
      image: t('author2Image'),
      role: t('author2Role'),
    }
  ];

  return (
    <section className="py-16 bg-[color:var(--c-page)] text-[color:var(--c-text)] relative overflow-hidden border-t border-[color:var(--c-accent)]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[color:var(--c-accent)]/20 border border-[color:var(--c-accent)]/50 text-[color:var(--c-primary)] text-xs font-extrabold uppercase tracking-wider">

            <span>{t('badgeText')}</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-[color:var(--c-primary)] leading-tight">
            {tx('t.ShaktiAuthorsSection.527fb9bc')} <span className="text-[color:var(--c-primary)]">{t('heading')}</span>
          </h2>

          <p className="text-xs sm:text-base text-[color:var(--c-text)] max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
        </div>

        {/* 2 Authors Profile Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {authors.map(author => (
            <div
              key={author.id}
              className="bg-[color:var(--c-surface)] rounded-3xl p-6 sm:p-8 border-2 border-[color:var(--c-accent)]/40 shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-6 hover:border-[color:var(--c-accent)] transition-all"
            >
              {/* Image */}
              <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-2 border-[color:var(--c-accent)] shadow-sm shrink-0">
                <img
                  src={author.image}
                  alt={author.name}
                  className="w-full h-full object-cover"
                 loading="lazy" decoding="async" />
                <span className="absolute bottom-0 inset-x-0 bg-[color:var(--c-primary)] text-amber-100 text-[10px] font-bold text-center py-0.5">
                  {author.role}
                </span>
              </div>

              {/* Bio & Details */}
              <div className="space-y-3 text-center sm:text-left">
                <div>
                  <h3 className="font-serif font-bold text-xl text-[color:var(--c-primary)]">
                    {author.name}
                  </h3>
                  <p className="text-xs text-[color:var(--c-text-muted)] font-semibold mt-0.5">
                    {author.title}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-[color:var(--c-text)] leading-relaxed font-medium">
                  "{author.bio}"
                </p>

                <div className="pt-1 flex items-center justify-center sm:justify-start gap-2 text-xs font-bold text-[color:var(--c-primary)]">

                  <span>{tx('t.ShaktiAuthorsSection.c5518664')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mission & Vision Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <div className="p-6 rounded-3xl bg-[color:var(--c-surface)] border border-[color:var(--c-accent)]/40 text-[color:var(--c-text)] shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-[color:var(--c-primary)] font-serif font-bold text-lg">

              <span>{t('missionTitle')}</span>
            </div>
            <p className="text-xs sm:text-sm text-[color:var(--c-text)] leading-relaxed">
              {t('missionText')}
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-[color:var(--c-surface)] border border-[color:var(--c-accent)]/40 text-[color:var(--c-text)] shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-[color:var(--c-primary)] font-serif font-bold text-lg">
              <BookOpen className="w-5 h-5 text-[color:var(--c-primary)]" />
              <span>{t('visionTitle')}</span>
            </div>
            <p className="text-xs sm:text-sm text-[color:var(--c-text)] leading-relaxed">
              {t('visionText')}
            </p>
          </div>
        </div>

        {/* Bottom CTA Box */}
        <div className="bg-[color:var(--c-primary-deep)] text-amber-50 p-6 sm:p-8 rounded-3xl border border-[color:var(--c-accent)]/50 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="font-serif font-bold text-xl text-white">
              {t('ctaHeading')}
            </h4>
            <p className="text-xs text-amber-100/90">
              {t('ctaSubtext')}
            </p>
          </div>

          <button
            onClick={() => onBuyNow(shaktiBook)}
            className="bg-[color:var(--c-accent)] hover:bg-amber-300 text-[color:var(--c-ink)] font-extrabold text-sm px-7 py-3.5 rounded-2xl shadow-sm flex items-center gap-2 shrink-0 transition-transform active:scale-95 border border-amber-200"
          >
            <ShoppingCart className="w-4 h-4 text-[color:var(--c-ink)]" />
            <span>{t('ctaButtonText')}</span>
            <ArrowRight className="w-4 h-4 ml-1 text-[color:var(--c-ink)]" />
          </button>
        </div>

      </div>
    </section>
  );
};
