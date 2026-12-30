import { COMPANY } from '@/lib/company';
import { founderSchema } from '@/lib/media';

export const ORG_ID = 'https://www.minghuiedu.com/#organization';
export const WEBSITE_ID = 'https://www.minghuiedu.com/#website';

/** 給搜尋引擎讀的機構資料，首頁與關於頁共用同一份，避免兩邊寫得不一樣。 */
export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  '@id': ORG_ID,
  name: '明慧教育',
  legalName: COMPANY.legalName,
  taxID: COMPANY.taxId,
  alternateName: ['Minghui Education', '明慧教育 Minghui Education'],
  url: 'https://www.minghuiedu.com',
  logo: { '@type': 'ImageObject', url: 'https://www.minghuiedu.com/logo.png', width: 512, height: 512 },
  image: 'https://www.minghuiedu.com/og-image.png',
  description:
    '明慧教育是台北的升學教育機構，由賴森奎創立，提供科系探索營隊、海外名校遊學、家教媒合、學測與會考筆記、論文顧問服務。旗下品牌 DELC 台大科系探索營由明慧教育主辦。',
  foundingDate: COMPANY.founded,
  areaServed: 'TW',
  address: { '@type': 'PostalAddress', addressCountry: 'TW', addressRegion: '臺北市', addressLocality: '中正區' },
  founder: founderSchema,
  knowsAbout: ['學測', '國中教育會考', '升學輔導', '科系探索', '海外遊學', '家教媒合'],
  sameAs: [
    'https://www.instagram.com/minghuiedu',
    'https://www.threads.com/@minghuiedu',
    'https://www.facebook.com/p/%E6%98%8E%E6%85%A7%E6%95%99%E8%82%B2-MinghuiEdu-61550710400929/',
    'https://www.youtube.com/@gotontu4507',
    COMPANY.line,
    'https://shopee.tw/b03502107',
  ],
  brand: {
    '@type': 'Brand',
    name: 'DELC 台大科系探索營',
    alternateName: ['DELC', 'DELC 科系探索營', 'Discover, Explore, Learn, Create'],
    url: 'https://www.minghuiedu.com/exploration',
    sameAs: ['https://www.facebook.com/delc2022', 'https://www.instagram.com/delc_2022'],
  },
  contactPoint: [
    { '@type': 'ContactPoint', email: COMPANY.email, contactType: 'customer service', availableLanguage: 'Chinese' },
    { '@type': 'ContactPoint', url: COMPANY.line, contactType: 'customer service', contactOption: 'LINE 官方帳號', availableLanguage: 'Chinese' },
  ],
};
