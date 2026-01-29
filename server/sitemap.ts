/**
 * توليد Sitemap.xml ديناميكياً
 * محفل® - منصة تنظيم المناسبات
 */

import { getDb } from './db';
import { facilities, services } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

const BASE_URL = process.env.SITE_URL || 'https://mahfal.sa';

interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

/**
 * توليد Sitemap XML
 */
export async function generateSitemap(): Promise<string> {
  const urls: SitemapUrl[] = [];
  const now = new Date().toISOString().split('T')[0];

  // الصفحات الثابتة
  const staticPages: SitemapUrl[] = [
    { loc: '/', changefreq: 'daily', priority: 1.0 },
    { loc: '/marketplace', changefreq: 'daily', priority: 0.9 },
    { loc: '/about', changefreq: 'monthly', priority: 0.6 },
    { loc: '/nasaq', changefreq: 'weekly', priority: 0.8 },
    { loc: '/faq', changefreq: 'monthly', priority: 0.5 },
    { loc: '/privacy', changefreq: 'yearly', priority: 0.3 },
    { loc: '/terms', changefreq: 'yearly', priority: 0.3 },
    { loc: '/provider-guide', changefreq: 'monthly', priority: 0.6 },
    { loc: '/marketplace/offers', changefreq: 'daily', priority: 0.8 },
  ];

  urls.push(...staticPages.map(page => ({
    ...page,
    loc: `${BASE_URL}${page.loc}`,
    lastmod: now
  })));

  try {
    const db = await getDb();
    if (!db) return urls.map(u => u).join('');
    
    // المنشآت النشطة
    const activeFacilities = await db
      .select({ id: facilities.id, updatedAt: facilities.updatedAt })
      .from(facilities)
      .limit(1000);

    for (const facility of activeFacilities) {
      urls.push({
        loc: `${BASE_URL}/facility/${facility.id}`,
        lastmod: facility.updatedAt ? new Date(facility.updatedAt).toISOString().split('T')[0] : now,
        changefreq: 'weekly',
        priority: 0.7
      });
    }

    // الخدمات النشطة
    const activeServices = await db
      .select({ id: services.id, updatedAt: services.updatedAt })
      .from(services)
      .limit(1000);

    for (const service of activeServices) {
      urls.push({
        loc: `${BASE_URL}/service/${service.id}`,
        lastmod: service.updatedAt ? new Date(service.updatedAt).toISOString().split('T')[0] : now,
        changefreq: 'weekly',
        priority: 0.6
      });
    }
  } catch (error) {
    console.error('[Sitemap] Error fetching dynamic content:', error);
  }

  // توليد XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urls.map(url => `  <url>
    <loc>${escapeXml(url.loc)}</loc>
    ${url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : ''}
    ${url.changefreq ? `<changefreq>${url.changefreq}</changefreq>` : ''}
    ${url.priority !== undefined ? `<priority>${url.priority.toFixed(1)}</priority>` : ''}
  </url>`).join('\n')}
</urlset>`;

  return xml;
}

/**
 * توليد Sitemap Index للمواقع الكبيرة
 */
export async function generateSitemapIndex(): Promise<string> {
  const now = new Date().toISOString().split('T')[0];
  
  const sitemaps = [
    { loc: `${BASE_URL}/sitemap-static.xml`, lastmod: now },
    { loc: `${BASE_URL}/sitemap-facilities.xml`, lastmod: now },
    { loc: `${BASE_URL}/sitemap-services.xml`, lastmod: now },
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps.map(s => `  <sitemap>
    <loc>${escapeXml(s.loc)}</loc>
    <lastmod>${s.lastmod}</lastmod>
  </sitemap>`).join('\n')}
</sitemapindex>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export default generateSitemap;
