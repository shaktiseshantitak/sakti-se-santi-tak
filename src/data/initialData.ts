import { Book, Category, Author, BlogPost, VideoItem, GalleryItem, EventItem, FaqItem, Testimonial, Coupon, SiteSettings } from '../types';
import { NO_IMAGE_PLACEHOLDER } from '../lib/placeholderImage';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-8',
    name: 'Mantra & Puja',
    slug: 'mantra-puja',
    description: 'Pooja vidhi manuals, Vedic chants, yajna procedures, and daily prayers.',
    iconName: 'Heart',
    image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=600&q=80',
    bookCount: 11,
  },
];

export const INITIAL_AUTHORS: Author[] = [
  {
    id: 'auth-shakti',
    name: 'कुंजेश शर्मा एवं पूनम शर्मा',
    title: 'लेखक एवं लेखिका',
    bio: 'पूनम शर्मा शक्ति-साधना, मंत्र-साधना और आध्यात्मिक मार्ग के प्रति गहरी श्रद्धा रखने वाली साधिका हैं। इस ग्रंथ की आध्यात्मिक प्रेरणा और मार्गदर्शन में कुंजेश शर्मा (कुंज बिहारी शर्मा) का विशेष योगदान रहा है।',
    avatar: NO_IMAGE_PLACEHOLDER,
    booksPublished: 1,
    featured: true,
    location: 'राजस्थान, भारत',
  },
];

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'book-shakti',
    title: 'शक्ति से शांति तक',
    subtitle: 'गायत्री मंत्र और दुर्गा मंत्र का अंतर्यात्रा रहस्य',
    originalTitle: 'Shakti Se Shanti Tak',
    slug: 'shakti-se-shanti',
    authorId: 'auth-shakti',
    authorName: 'कुंजेश शर्मा एवं पूनम शर्मा',
    categoryId: 'cat-8',
    categoryName: 'Mantra & Puja',
    formats: ['Hardcover'],
    primaryFormat: 'Hardcover',
    languages: ['Hindi'],
    primaryLanguage: 'Hindi',
    mrp: 1999,
    offerPrice: 1999,
    discountPercent: 0,
    rating: 0,
    reviewCount: 0,
    stock: 0,
    isBestSeller: false,
    isFeatured: true,
    coverImage: '/images/shakti-se-shanti-tak-cover.webp',
    additionalImages: [],
    description: 'यह केवल एक ग्रंथ नहीं है, यह भीतर की यात्रा का दस्तावेज़ है। गुरु और शिष्य के संवाद के रूप में आगे बढ़ते हुए यह ग्रंथ गायत्री मंत्र और दुर्गा मंत्र को साधक के भीतर की अग्नि और प्रकाश के रूप में समझाता है।',
    longDescription: `यहाँ दुर्गा मंत्र को केवल जप नहीं, भीतर की अग्नि के रूप में समझाया गया है। यहाँ गायत्री को केवल बुद्धि की देवी नहीं, अंतर प्रकाश के रूप में अनुभव कराया गया है।

इस ग्रंथ में शक्ति का जागरण है, पतन है, संतुलन है, भय का सामना है, अहंकार का विघटन है और अंततः मौन में स्थिर होने की यात्रा है।

यह पुस्तक किसी सिद्धि या चमत्कार का वादा नहीं करती। यह उन पाठकों के लिए है जो श्रद्धा, धैर्य और विश्वास के साथ अपने भीतर के प्रश्नों के सामने खड़े होने का साहस रखते हैं।

ग्रंथ में 12 अध्याय हैं: आदि शक्ति का रहस्य से लेकर परम शांति की प्राप्ति और ईश्वरीय मिलन के अनुभव तक।`,
    isbn: '978-93-7821-070-9',
    publisher: 'अनंता प्रेस',
    publicationYear: 2026,
    edition: 'संस्करण 2026',
    pages: 333,
    weightGrams: 0,
    dimensionsCm: '12.7 x 20.3 cm',
    tableOfContents: [
      { chapter: 'अध्याय 1', title: 'आदि शक्ति का रहस्य', page: 1 },
      { chapter: 'अध्याय 2', title: 'माँ दुर्गा और गायत्री का अंतर्यात्रा रहस्य', page: 27 },
      { chapter: 'अध्याय 3', title: 'प्रकाश लोक का प्रथम द्वार', page: 74 },
      { chapter: 'अध्याय 4', title: 'अंतःकरण की पुकार और आत्मजागरण का प्रथम स्पंदन', page: 93 },
      { chapter: 'अध्याय 5', title: 'आंतरिक द्वार का उद्घाटन', page: 120 },
      { chapter: 'अध्याय 6', title: 'दीक्षा से पूर्व: चेतावनी, परीक्षा और मौन', page: 153 },
      { chapter: 'अध्याय 7', title: 'गुरुतत्व का प्रकट होना और दिव्य मार्ग का उद्घाटन', page: 173 },
      { chapter: 'अध्याय 8', title: 'वह ज्ञान जो गुरु भी धीरे देता है', page: 180 },
      { chapter: 'अध्याय 9', title: 'वह साधना, जिसे कोई सिखाता नहीं', page: 192 },
      { chapter: 'अध्याय 10', title: 'गायत्री और दुर्गा एक ही शक्ति के दो द्वार', page: 208 },
      { chapter: 'अध्याय 11', title: 'साधक की अग्नि परीक्षा और आत्मबल का उत्थान', page: 224 },
      { chapter: 'अध्याय 12', title: 'परम शांति की प्राप्ति और ईश्वरीय मिलन का अनुभव', page: 239 },
    ],
    frequentlyBoughtWithBookIds: [],
    tags: ['शक्ति से शांति तक', 'गायत्री मंत्र', 'दुर्गा मंत्र', 'कुंजेश शर्मा', 'पूनम शर्मा'],
    createdAt: '2026-01-01T00:00:00Z',
  },
];

export const INITIAL_BLOGS: BlogPost[] = [
  
];

export const INITIAL_VIDEOS: VideoItem[] = [
  
];

export const INITIAL_GALLERY: GalleryItem[] = [
  
];

export const INITIAL_EVENTS: EventItem[] = [
  
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Are all scripture editions authentic and verified by traditional scholars?',
    answer: 'Yes! Every text, verse translation, and commentary published by Shakti Se Shanti Tak undergoes rigorous peer review by traditional Sanskrit pundits, Acharyas, and Vedantic scholars to guarantee textual purity and fidelity.',
    category: 'Authenticity & Publishing',
  },
  {
    id: 'faq-2',
    question: 'How are physical books packaged for transit?',
    answer: 'We treat sacred books with utmost reverence. All hardbound volumes are wrapped in protective moisture-proof sealers, cushioned with eco-friendly bubble padding, and packed in heavy corrugated boxes marked "Handle with Respect".',
    category: 'Shipping & Delivery',
  },
  {
    id: 'faq-3',
    question: 'Do you ship internationally outside India?',
    answer: 'Yes! We ship physical books across the USA, UK, Canada, Australia, UAE, Europe, and over 80 countries via courier partners (DHL, FedEx, India Post EMS). E-books (PDFs) are available instantly worldwide.',
    category: 'Shipping & Delivery',
  },
  {
    id: 'faq-4',
    question: 'How can I access my purchased E-Books (PDFs)?',
    answer: 'Immediately after checkout, your E-Books appear in your Customer Dashboard under "My E-Library". You can read them directly in our interactive browser reader or download high-resolution PDF files.',
    category: 'E-Books & Digital',
  },
  {
    id: 'faq-5',
    question: 'What payment methods are supported on Shakti Se Shanti Tak?',
    answer: 'We support all major Indian & international payment gateways: UPI (GPay, PhonePe, Paytm, BHIM), Credit/Debit Cards (Visa, Mastercard, RuPay), Net Banking across 50+ banks, Wallets, and Cash on Delivery (COD within India).',
    category: 'Payments & Orders',
  },
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  
];

export const INITIAL_COUPONS: Coupon[] = [
  
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'शक्ति से शांति तक',
  siteTagline: 'गायत्री मंत्र और दुर्गा मंत्र का अंतर्यात्रा रहस्य',
  featuredHeroBookId: 'book-shakti',
  supportEmail: 'support@shaktiseshantitak.com',
  supportPhone: '',
  contactEmail: 'support@shaktiseshantitak.com',
  contactPhone: '',
  whatsappNumber: '',
  supportWhatsapp: '',
  address: '',
  announcementText: 'शक्ति से शांति तक — अब आपके लिए उपलब्ध',
  freeShippingMinAmount: 499,
  freeShippingThreshold: 499,
  taxPercentage: 5,
  enableCod: true,
  enableUpi: true,
  enableOnlinePayment: true,

  // Default Theme Settings
  theme: {
    primaryColor: '#57253C',
    secondaryColor: '#B18A45',
    fontFamily: 'serif',
    borderRadiusPx: 16,
    customCss: '/* Custom CSS styles applied across site */',
    customJs: '// Custom Analytics / Scripts',
    analyticsId: 'G-SHAKTI2026',
    facebookPixelId: '',
    googleMapsApiKey: '',
    darkModeEnabled: false,
  },

  // Default Header Config
  header: {
    logoUrl: '',
    faviconUrl: '',
    showAnnouncementBar: true,
    stickyHeader: true,
    navItems: [
      { id: 'nav-1', label: 'मुख्य पृष्ठ', page: 'home', order: 1, visible: true },
      { id: 'nav-2', label: 'पुस्तक विवरण', page: 'book-details', order: 2, visible: true },
      { id: 'nav-3', label: '24 अक्षर', page: 'gayatri-secrets', order: 3, visible: true },
      { id: 'nav-4', label: 'लेखक', page: 'authors', order: 4, visible: true },
      { id: 'nav-5', label: 'समीक्षाएं', page: 'reviews', order: 5, visible: true },
      { id: 'nav-6', label: 'लेख & ब्लॉग', page: 'blogs', order: 6, visible: true },
      { id: 'nav-7', label: 'संपर्क', page: 'contact', order: 7, visible: true },
    ],
  },

  // Default Footer Config
  footerColumns: [
    {
      id: 'fc-1',
      title: 'त्वरित लिंक्स',
      links: [
        { id: 'fl-1', label: 'मुख्य पृष्ठ', page: 'home' },
        { id: 'fl-2', label: 'शक्ति से शांति तक ग्रंथ', page: 'book-details' },
        { id: 'fl-3', label: 'लेखक परिचय', page: 'authors' },
        { id: 'fl-4', label: 'पाठक अनुभव', page: 'reviews' },
      ],
    },
    {
      id: 'fc-[#6B1D3A]',
      title: 'ज्ञान एवं साधना',
      links: [
        { id: 'fl-5', label: '24 अक्षर', page: 'gayatri-secrets' },
        { id: 'fl-6', label: 'जिज्ञासा व समाधान', page: 'curiosity' },
        { id: 'fl-7', label: 'ज्ञान ब्लॉग', page: 'blogs' },
        { id: 'fl-8', label: 'प्रश्नोत्तरी', page: 'faq' },
      ],
    },
    {
      id: 'fc-3',
      title: 'ग्राहक सेवा व नीतियां',
      links: [
        { id: 'fl-9', label: 'आर्डर ट्रैकिंग', page: 'order-tracking' },
        { id: 'fl-10', label: 'गोपनीयता नीति', page: 'policies' },
        { id: 'fl-11', label: 'नियम व शर्तें', page: 'policies' },
        { id: 'fl-12', label: 'साइटमैप', page: 'sitemap' },
      ],
    },
  ],

  // Default Homepage Sections
  homepageSections: [
    { id: 'sec-hero', name: '1. मुख्य हीरो बैनर', type: 'hero', enabled: true, order: 1 },
    { id: 'sec-nav', name: '2. विषयानुसार नेविगेशन कार्ड्स', type: 'nav_grid', enabled: true, order: 2 },
    { id: 'sec-trust', name: '3. विश्वास एवं विशेषताएं', type: 'trust', enabled: true, order: 3 },
    { id: 'sec-[#6B1D3A]', name: '4. ग्रंथ परिचय कार्ड', type: 'about_book', enabled: true, order: 4 },
    { id: 'sec-author', name: '5. लेखक परिचय कार्ड', type: 'authors', enabled: true, order: 5 },
    { id: 'sec-blogs', name: '6. नवीनतम आध्यात्मिक लेख', type: 'blogs', enabled: true, order: 6 },
    { id: 'sec-buy', name: '7. मुख्य आर्डर एवं व्हाट्सएप कार्ड', type: 'buy_cta', enabled: true, order: 7 },
  ],

  // Default Popups
  popups: [
    {
      id: 'pop-welcome',
      title: 'स्वागतम विशेष ऑफर',
      type: 'offer',
      active: true,
      headline: 'शक्ति से शांति तक',
      bodyText: 'गायत्री और दुर्गा मंत्र की साधना का गुप्त रहस्य उजागर करने वाला पावन ग्रंथ आज ही मंगवाएं।',
      imageUrl: NO_IMAGE_PLACEHOLDER,
      buttonText: 'अभी आर्डर करें',
      buttonUrl: 'checkout',
    },
  ],

  // Default Custom Pages
  customPages: [
    {
      id: 'page-about-institute',
      title: 'शक्ति से शांति तक संस्थान परिचय',
      slug: 'about-institute',
      content: 'शक्ति से शांति तक संस्थान सनातन धर्म, गायत्री महामंत्र और दुर्गा सप्तशती के आभ्यंतर आध्यात्मिक रहस्यों के प्रसार हेतु समर्पित एक प्रामाणिक शोध संस्थान है।',
      published: true,
      metaTitle: 'शक्ति से शांति तक संस्थान परिचय | shaktiseshantitak.com',
      metaDescription: 'शक्ति से शांति तक संस्थान का मुख्य उद्देश्य गायत्री और दुर्गा मंत्र के गुप्त आध्यात्मिक आयामों से साधकों को परिचित कराना है।',
      updatedAt: '2026-08-01',
    },
  ],

  // Default Media Library
  mediaLibrary: [
    {
      id: 'media-1',
      fileName: 'shakti-book-cover-hd.webp',
      url: NO_IMAGE_PLACEHOLDER,
      fileType: 'image',
      sizeKb: 245,
      createdAt: '2026-08-01',
      folder: 'Books',
    },
    {
      id: 'media-2',
      fileName: 'kunjesh-poonam-sharma-authors.jpg',
      url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
      fileType: 'image',
      sizeKb: 380,
      createdAt: '2026-08-01',
      folder: 'Authors',
    },
  ],

  socialLinks: {
    facebook: '',
    instagram: '',
    youtube: '',
    twitter: '',
  },
  seo: {
    metaTitle: 'शक्ति से शांति तक | shaktiseshantitak.com — गायत्री एवं दुर्गा मंत्र का गुप्त रहस्य',
    metaDescription: 'आधिकारिक वेबसाइट shaktiseshantitak.com। कुंजेश शर्मा एवं पूनम शर्मा द्वारा रचित "शक्ति से शांति तक" ग्रंथ प्राप्त करें। गायत्री मंत्र और दुर्गा मंत्र का अंतर्यात्रा रहस्य।',
    metaKeywords: 'shaktiseshantitak.com, शक्ति से शांति तक, गायत्री मंत्र, दुर्गा मंत्र, Kunjesh Sharma, Poonam Sharma, Gayatri Mantra, Durga Mantra, Antaryatra Rahasya',
    canonicalUrl: 'https://shaktiseshantitak.com',
    ogImageUrl: 'https://shaktiseshantitak.com/images/shakti-se-shanti-tak-cover.jpg',
    twitterHandle: '',
    googleSiteVerification: '',
    robotsTxtRules: 'User-agent: *\nAllow: /\nSitemap: https://shaktiseshantitak.com/sitemap.xml',
    enableIndexing: true,
    authorOrPublisherName: 'कुंजेश शर्मा एवं पूनम शर्मा, shaktiseshantitak.com',
  },
};
