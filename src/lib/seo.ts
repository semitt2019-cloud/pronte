import type { Pkg } from '../data/ais';
import { SITE } from '../config';

/** รูปที่ใช้ใน schema Product (Google บังคับช่อง image) */
export const PRODUCT_IMAGE = new URL('/og/default.jpg', SITE.url).href;

export function faqSchema(items: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

export function offersSchema(name: string, items: Pkg[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: items.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        image: PRODUCT_IMAGE,
        name: `เน็ต AIS ${p.net} ${p.mbps < 1 ? Math.round(p.mbps * 1024) + ' Kbps' : p.mbps + ' Mbps'} ไม่อั้น ${p.days} วัน`,
        brand: { '@type': 'Brand', name: 'AIS' },
        url: new URL(`/packages/${p.code}/`, SITE.url).href,
        offers: {
          '@type': 'Offer',
          url: new URL(`/packages/${p.code}/`, SITE.url).href,
          price: p.price,
          priceCurrency: 'THB',
          availability: 'https://schema.org/InStock',
        },
      },
    })),
  };
}

const TITLE_LIMIT = 65;
const DESC_LIMIT = 160;
const DANGLING = new Set(['และ', 'หรือ', 'ที่', 'กับ', 'จาก', 'ใน', 'บน', 'ของ', 'เพื่อ', 'สำหรับ', 'พร้อม', 'รวม', 'แล้ว', '+', '|', '·', '/', ':']);

/** ตัดข้อความที่ขอบคำหรือวรรค ไม่ให้ขาดกลางคำ และไม่ให้ลงท้ายด้วยคำเชื่อมหรือเลขลอย */
export function clipText(input: string, max: number): string {
  const s = input.replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const window = s.slice(0, max);
  const breaks: number[] = [];
  for (let i = 0; i < window.length; i++) {
    if (' +|·–—'.includes(window[i] ?? '')) breaks.push(i);
  }
  for (let k = breaks.length - 1; k >= 0; k--) {
    const at = breaks[k] ?? -1;
    if (at < 24) break;
    let cut = window.slice(0, at).replace(/[\s+|·–—:/]+$/u, '').trim();
    const parts = cut.split(' ');
    while (parts.length > 2 && DANGLING.has(parts[parts.length - 1] ?? '')) parts.pop();
    cut = parts.join(' ').replace(/[\s+|·–—:/]+$/u, '').trim();
    const last = cut.split(' ').pop() ?? '';
    if (/^\d+[.?]?$/.test(last)) continue;
    if (cut.length >= 24) return cut;
  }
  return window.replace(/[\s+|·–—:/]+$/u, '').trim();
}

/** ชื่อแท็บ: ต่อชื่อเว็บเมื่อยังไม่เกิน 65 ตัว ถ้าเกินคงข้อความของหน้าไว้ แล้วตัดที่ขอบคำ */
export function documentTitle(title: string, pathname: string): string {
  const clean = title.replace(/\s+/g, ' ').trim();
  if (pathname === '/') return clipText(clean, TITLE_LIMIT);
  const branded = `${clean} | ${SITE.name}`;
  if (branded.length <= TITLE_LIMIT) return branded;
  if (clean.length <= TITLE_LIMIT) return clean;
  return clipText(clean, TITLE_LIMIT);
}

/** meta description ไม่เกิน 160 ตัว โดยคงช่วงต้นที่เป็นคีย์เวิร์ด */
export function metaDescription(description: string): string {
  return clipText(description, DESC_LIMIT);
}

export function breadcrumb(pairs: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: pairs.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: new URL(path.replace(/#.*$/, '') || '/', SITE.url).href,
    })),
  };
}
