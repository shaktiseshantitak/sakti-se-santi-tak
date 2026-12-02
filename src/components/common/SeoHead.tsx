import { getBrandName, getDefaultSupportEmail } from '../../utils/siteDomain';
import { getMainBook, bookPath } from '../../utils/mainBook';
import React, { useEffect } from 'react';
import { useBooks } from '../../context/BookContext';
import { Book, BlogPost } from '../../types';

interface SeoHeadProps {
  currentPage?: string;
  currentBook?: Book | null;
  currentBlog?: BlogPost | null;
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  canonicalUrl?: string;
  schemaJson?: object;
  type?: 'website' | 'book' | 'article' | 'product';
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  currentPage,
  currentBook,
  currentBlog,
  title,
  description,
  keywords,
  ogImage,
  canonicalUrl,
  schemaJson,
  type = 'website',
}) => {
  const { siteSettings, books } = useBooks();
  const seoDefaults = siteSettings.seo;

  let calculatedTitle = title;
  let calculatedDesc = description;
  let calculatedKeywords = keywords;
  let calculatedOgImage = ogImage;
  let calculatedCanonical = canonicalUrl;
  let calculatedType = type;
  let calculatedSchema = schemaJson;

  if (currentPage === 'book-details' && currentBook) {
    calculatedTitle = currentBook.seo?.metaTitle || `${currentBook.title} ${currentBook.originalTitle ? `(${currentBook.originalTitle})` : ''} - ${currentBook.authorName}`;
    calculatedDesc = currentBook.seo?.metaDescription || currentBook.description;
    calculatedKeywords = currentBook.seo?.metaKeywords || (currentBook.tags ? currentBook.tags.join(', ') : `${currentBook.title}, Sanskrit books`);
    calculatedOgImage = currentBook.seo?.ogImage || currentBook.coverImage;
    calculatedCanonical = currentBook.seo?.canonicalUrl || `${seoDefaults?.canonicalUrl || 'https://shaktiseshantitak.com'}${bookPath(currentBook, getMainBook(books, siteSettings))}`;
    calculatedType = 'book';
    calculatedSchema = schemaJson || {
      '@context': 'https://schema.org',
      '@type': 'Book',
      'name': currentBook.title,
      'alternateName': currentBook.originalTitle,
      'description': calculatedDesc,
      'image': calculatedOgImage,
      'isbn': currentBook.isbn,
      'author': { '@type': 'Person', 'name': currentBook.authorName },
      'publisher': { '@type': 'Organization', 'name': currentBook.publisher },
      'offers': {
        '@type': 'Offer',
        'price': currentBook.offerPrice,
        'priceCurrency': 'INR',
        'availability': currentBook.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
      }
    };
  } else if (currentPage === 'blog-post' && currentBlog) {
    calculatedTitle = `${currentBlog.title} | ${siteSettings.siteName || 'शक्ति से शांति तक'}`;
    calculatedDesc = currentBlog.excerpt;
    calculatedOgImage = currentBlog.coverImage;
    calculatedType = 'article';
  }

  // Plain pages get their own title; a book or blog post already set one above.
  const STATIC_TITLES: Record<string, string> = {
    books: 'पुस्तकें | Books', authors: 'लेखक | Authors', blog: 'ब्लॉग | Blog', gallery: 'गैलरी | Gallery',
    faq: 'अक्सर पूछे जाने वाले प्रश्न | FAQ', about: 'हमारे बारे में | About Us', contact: 'संपर्क | Contact',
    reviews: 'पाठक समीक्षाएं | Reviews', 'privacy-policy': 'गोपनीयता नीति | Privacy Policy', terms: 'नियम एवं शर्तें | Terms',
    'shipping-policy': 'शिपिंग नीति | Shipping Policy', 'return-policy': 'रिटर्न नीति | Return Policy',
    curiosity: 'जिज्ञासा | Curiosity', 'gayatri-secrets': 'गायत्री रहस्य | Gayatri Secrets', affiliate: 'अफिलिएट | Affiliate',
    affiliates: 'अफिलिएट | Affiliate', login: 'लॉगिन | Login', signup: 'साइन अप | Sign Up', cart: 'कार्ट | Cart',
  };
  if (!calculatedTitle && currentPage && STATIC_TITLES[currentPage]) calculatedTitle = STATIC_TITLES[currentPage];

  const finalTitle = calculatedTitle
    ? (calculatedTitle.includes(siteSettings.siteName || 'शक्ति') ? calculatedTitle : `${calculatedTitle} | ${siteSettings.siteName || 'शक्ति से शांति तक'}`)
    : (seoDefaults?.metaTitle || `${siteSettings.siteName} | Authentic Sacred Scriptures & Vedic Literature`);

  const finalDesc = calculatedDesc || seoDefaults?.metaDescription || siteSettings.siteTagline || 'शक्ति से शांति तक: गायत्री मंत्र और दुर्गा मंत्र का अंतर्यात्रा रहस्य।';
  const finalKeywords = calculatedKeywords || seoDefaults?.metaKeywords || 'शक्ति से शांति तक, गायत्री मंत्र, दुर्गा मंत्र, कुंजेश शर्मा, पूनम शर्मा';
  const finalOgImage = calculatedOgImage || seoDefaults?.ogImageUrl || 'https://shaktiseshantitak.com/images/shakti-se-shanti-tak-cover.jpg';
  const siteBase = (seoDefaults?.canonicalUrl || 'https://shaktiseshantitak.com').replace(/^(https?:\/\/[^/]+).*$/, '$1');
  const pagePath = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
  const finalCanonical = calculatedCanonical || `${siteBase}${pagePath}`;
  // Account / checkout / admin screens must never be indexed, whatever the
  // site-wide indexing switch says.
  const PRIVATE_PREFIXES = ['/admin', '/dashboard', '/checkout', '/cart', '/reset-password', '/login', '/signup', '/register', '/track-order', '/email-confirmed', '/wishlist'];
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const isPrivatePage = PRIVATE_PREFIXES.some(pre => currentPath === pre || currentPath.startsWith(pre + '/'));
  const enableIndex = seoDefaults?.enableIndexing !== false && !isPrivatePage;

  useEffect(() => {
    // 1. Update Document Title
    document.title = finalTitle;

    // Helper to update or create meta tag
    const setMetaTag = (selector: string, attrName: string, attrVal: string, contentVal: string) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrVal);
        document.head.appendChild(element);
      }
      element.setAttribute('content', contentVal);
    };

    // Helper to update or create link tag
    const setLinkTag = (relVal: string, hrefVal: string) => {
      let element = document.querySelector(`link[rel="${relVal}"]`);
      if (!element) {
        element = document.createElement('link');
        element.setAttribute('rel', relVal);
        document.head.appendChild(element);
      }
      element.setAttribute('href', hrefVal);
    };

    // 2. Standard SEO Meta Tags
    setMetaTag('meta[name="description"]', 'name', 'description', finalDesc);
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', finalKeywords);
    setMetaTag('meta[name="robots"]', 'name', 'robots', enableIndex ? 'index, follow' : 'noindex, nofollow');
    if (seoDefaults?.googleSiteVerification) {
      setMetaTag('meta[name="google-site-verification"]', 'name', 'google-site-verification', seoDefaults.googleSiteVerification);
    }

    // 3. OpenGraph / Social Tags
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', finalTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', finalDesc);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', finalOgImage);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', type);
    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', siteSettings.siteName || 'शक्ति से शांति तक');

    // 4. Twitter Card Tags
    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', finalTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', finalDesc);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', finalOgImage);
    if (seoDefaults?.twitterHandle) {
      setMetaTag('meta[name="twitter:site"]', 'name', 'twitter:site', seoDefaults.twitterHandle);
    }

    // 5. Canonical Link
    setLinkTag('canonical', finalCanonical);

    // 6. Schema.org JSON-LD Injection
    const existingScript = document.getElementById('seo-jsonld-schema');
    if (existingScript) {
      existingScript.remove();
    }

    const defaultSchema = calculatedSchema || {
      '@context': 'https://schema.org',
      '@type': 'BookStore',
      'name': getBrandName(siteSettings),
      'description': finalDesc,
      'url': finalCanonical,
      'image': finalOgImage,
      ...(siteSettings.contactPhone ? { 'telephone': siteSettings.contactPhone } : {}),
      'email': siteSettings.contactEmail || getDefaultSupportEmail(siteSettings),
      ...(siteSettings.address ? { 'address': { '@type': 'PostalAddress', 'streetAddress': siteSettings.address, 'addressCountry': 'India' } } : {}),
    };

    const script = document.createElement('script');
    script.id = 'seo-jsonld-schema';
    script.type = 'application/ld+json';
    script.text = JSON.stringify(defaultSchema);
    document.head.appendChild(script);

  }, [finalTitle, finalDesc, finalKeywords, finalOgImage, finalCanonical, enableIndex, type, schemaJson, siteSettings, seoDefaults]);

  return null;
};
