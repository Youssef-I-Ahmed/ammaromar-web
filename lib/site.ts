/**
 * One place for every piece of site-wide data, in both languages.
 */
export type Lang = 'en' | 'ar';
export const LANGS: Lang[] = ['en', 'ar'];

export const SITE = {
  name: 'Ammar Omar',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ammaromar.com').replace(/\/$/, ''),
  contact: {
    phone: '+971 54 447 7308',
    phoneHref: '+971544477308',
    email: 'Connect@ammaromar.com', // shown (and mailto) on the Contact page; the form sends here too
  },
  social: {
    instagram: 'https://www.instagram.com/ammaromar1/',
    linkedin: 'https://www.linkedin.com/in/ammar-omar2222/',
    facebook: 'https://www.facebook.com/ammar1omar/',
    youtube: 'https://www.youtube.com/channel/UCXlvtxb1L99pQ9ZA_jkmhmA',
  },
} as const;

/** Every Connected company's own site: the footer and the Companies page link here. */
export const COMPANY_SITES = {
  group: 'https://www.connected.group',
  capital: 'https://www.connected-capital.co',
  ventures: 'https://www.connected-ventures.co',
  systems: 'https://www.connected-systems.co',
  identity: 'https://www.connected-identity.co',
  potential: 'https://www.connected-potential.co',
  conversions: 'https://www.connectedconversions.co',
  knowledge: 'https://www.connectedknowledge.co',
  flow: 'https://www.connectedflow.co',
} as const;

export type PageKey = 'home' | 'about' | 'story' | 'companies' | 'offerings' | 'contact';
export const PAGE_KEYS: PageKey[] = ['home', 'about', 'story', 'companies', 'offerings', 'contact'];

/** URL of a page in a language: /about, /ar/about, /, /ar */
export function pathOf(page: PageKey, lang: Lang): string {
  const base = page === 'home' ? '' : `/${page}`;
  return lang === 'ar' ? `/ar${base}` : base || '/';
}

const LABELS: Record<Lang, Record<PageKey, string>> = {
  en: {
    home: 'Home',
    about: 'About',
    story: 'Story',
    companies: 'Companies',
    offerings: 'Offerings',
    contact: 'Contact Us',
  },
  ar: {
    home: 'الرئيسية',
    about: 'عن د. Ammar',
    story: 'القصة',
    companies: 'الشركات',
    offerings: 'الخدمات',
    contact: 'تواصل معنا',
  },
};

export const nav = (lang: Lang) => PAGE_KEYS.map((key) => ({ key, href: pathOf(key, lang), label: LABELS[lang][key] }));

export const UI = {
  en: {
    home: 'Ammar Omar — Home',
    main: 'Main',
    mobile: 'Mobile',
    open: 'Open menu',
    close: 'Close menu',
    switchTo: 'العربية',
    switchLabel: 'اقرأ الموقع بالعربية',
  },
  ar: {
    home: 'Ammar Omar — الرئيسية',
    main: 'القائمة الرئيسية',
    mobile: 'قائمة الموبايل',
    open: 'فتح القائمة',
    close: 'إغلاق القائمة',
    switchTo: 'EN',
    switchLabel: 'View the site in English',
  },
} as const;

/**
 * Where the two "Read More" buttons on the Offerings page go.
 * Until there are real book pages or store links, they open the contact form
 * with the book already filled in "What are you interested in?".
 */
export const BOOK_LINKS = {
  en: {
    secrets: '/contact?interest=' + encodeURIComponent('The 7 Secrets to Wealth (book)'),
    best: '/contact?interest=' + encodeURIComponent('Your Best Version (book)'),
  },
  ar: {
    secrets: '/ar/contact?interest=' + encodeURIComponent('كتاب أسرار الثروة السبعة'),
    best: '/ar/contact?interest=' + encodeURIComponent('كتاب أفضل نسخة منك'),
  },
} as const;

type PageInfo = { title: string; description: string };
export const PAGES: Record<PageKey, { bg: string; className: string } & Record<Lang, PageInfo>> = {
  home: {
    bg: '#f1ede4',
    className: 'ao-site ao-page',
    en: {
      title: 'Ammar Omar — Decode Life, Connect to More',
      description:
        'Dr. Ammar Omar — entrepreneur, coach and author. Decode life, connect to more: his story, the Connected group of companies, coaching programs and books.',
    },
    ar: {
      title: 'Ammar Omar — فُكّ شفرة الحياة، واتصل بالمزيد',
      description: 'د. Ammar Omar، رائد أعمال ومدرب ومؤلف. قصته، ومجموعة شركات Connected، وبرامج التدريب والكتب.',
    },
  },
  about: {
    bg: '#ece7df',
    className: 'ao-site ao-page',
    en: {
      title: 'About Dr. Ammar Omar',
      description:
        'Who Dr. Ammar Omar is: a life decoder and business, executive and wealth coach with 14 years of experience.',
    },
    ar: {
      title: 'عن د. Ammar Omar',
      description: 'من هو د. Ammar Omar: مُفكِّك شفرات الحياة ومدرب أعمال وقيادة وثروة بخبرة 14 عاماً.',
    },
  },
  story: {
    bg: '#ece7df',
    className: 'ao-site ao-page',
    en: {
      title: 'Story — Ammar Omar',
      description:
        'The story of Dr. Ammar Omar, from a first course of 68 people to a mission of helping people decode life.',
    },
    ar: {
      title: 'القصة — Ammar Omar',
      description: 'قصة د. Ammar Omar، من أول دورة حضرها 68 شخصاً إلى رسالة لمساعدة الناس على فك شفرة الحياة.',
    },
  },
  companies: {
    bg: '#ece7df',
    className: 'ao-site ao-page aoc-page',
    en: {
      title: 'Companies — Ammar Omar',
      description:
        'The Connected group: Connected Capital, Ventures, Systems, Identity, Potential, Conversions, Knowledge and Flow.',
    },
    ar: {
      title: 'الشركات — Ammar Omar',
      description:
        'مجموعة Connected: Connected Capital وVentures وSystems وIdentity وPotential وConversions وKnowledge وFlow.',
    },
  },
  offerings: {
    bg: '#ece7df',
    className: 'ao-site ao-page',
    en: {
      title: 'Offerings — Ammar Omar',
      description:
        'Courses, coaching, done-for-you and done-with-you e-commerce, digital innovations, The Connected Coach program and books by Dr. Ammar Omar.',
    },
    ar: {
      title: 'الخدمات — Ammar Omar',
      description: 'دورات وتدريب ومتاجر إلكترونية وابتكارات رقمية وبرنامج المدرب المتصل وكتب د. Ammar Omar.',
    },
  },
  contact: {
    bg: '#ece7df',
    className: 'ao-site ao-page',
    en: { title: 'Contact — Ammar Omar', description: 'Get in touch with Dr. Ammar Omar and his team.' },
    ar: { title: 'تواصل — Ammar Omar', description: 'تواصل مع د. Ammar Omar وفريقه.' },
  },
};
