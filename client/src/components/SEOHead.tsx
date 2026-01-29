import { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product' | 'place';
  schema?: object;
}

/**
 * مكون SEO Head لتحديث Meta Tags ديناميكياً
 * يستخدم في الصفحات التي تحتاج meta tags مخصصة
 */
export function SEOHead({
  title = 'محفل® | منصة تنظيم المناسبات والحفلات الفاخرة',
  description = 'منصة محفل® لتنظيم المناسبات والحفلات. خطط، نظم، ونفذ مناسباتك الخاصة مع أفضل مقدمي الخدمات.',
  image = '/og-image.png',
  url,
  type = 'website',
  schema
}: SEOHeadProps) {
  useEffect(() => {
    // تحديث العنوان
    document.title = title;

    // تحديث Meta Tags
    updateMetaTag('description', description);
    updateMetaTag('og:title', title);
    updateMetaTag('og:description', description);
    updateMetaTag('og:image', image);
    updateMetaTag('og:type', type);
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', image);

    if (url) {
      updateMetaTag('og:url', url);
      updateMetaTag('twitter:url', url);
      updateLinkTag('canonical', url);
    }

    // إضافة Schema.org JSON-LD
    if (schema) {
      addSchemaScript(schema);
    }

    // تنظيف عند الخروج
    return () => {
      removeSchemaScript();
    };
  }, [title, description, image, url, type, schema]);

  return null;
}

function updateMetaTag(name: string, content: string) {
  const isProperty = name.startsWith('og:') || name.startsWith('twitter:');
  const selector = isProperty 
    ? `meta[property="${name}"]` 
    : `meta[name="${name}"]`;
  
  let element = document.querySelector(selector) as HTMLMetaElement;
  
  if (!element) {
    element = document.createElement('meta');
    if (isProperty) {
      element.setAttribute('property', name);
    } else {
      element.setAttribute('name', name);
    }
    document.head.appendChild(element);
  }
  
  element.setAttribute('content', content);
}

function updateLinkTag(rel: string, href: string) {
  let element = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement;
  
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  
  element.setAttribute('href', href);
}

function addSchemaScript(schema: object) {
  removeSchemaScript();
  
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = 'schema-org';
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
}

function removeSchemaScript() {
  const existing = document.getElementById('schema-org');
  if (existing) {
    existing.remove();
  }
}

/**
 * Schema.org للمنشأة/المكان
 */
export function createFacilitySchema(facility: {
  name: string;
  description: string;
  image: string;
  address: string;
  city: string;
  rating?: number;
  reviewCount?: number;
  priceRange?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: facility.name,
    description: facility.description,
    image: facility.image,
    address: {
      '@type': 'PostalAddress',
      streetAddress: facility.address,
      addressLocality: facility.city,
      addressCountry: 'SA'
    },
    ...(facility.rating && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: facility.rating,
        reviewCount: facility.reviewCount || 0
      }
    }),
    ...(facility.priceRange && { priceRange: facility.priceRange })
  };
}

/**
 * Schema.org للخدمة
 */
export function createServiceSchema(service: {
  name: string;
  description: string;
  provider: string;
  price: number;
  currency?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    provider: {
      '@type': 'Organization',
      name: service.provider
    },
    offers: {
      '@type': 'Offer',
      price: service.price,
      priceCurrency: service.currency || 'SAR'
    }
  };
}

/**
 * Schema.org للمناسبة
 */
export function createEventSchema(event: {
  name: string;
  description: string;
  startDate: Date;
  endDate?: Date;
  location?: string;
  image?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.name,
    description: event.description,
    startDate: event.startDate.toISOString(),
    ...(event.endDate && { endDate: event.endDate.toISOString() }),
    ...(event.location && {
      location: {
        '@type': 'Place',
        name: event.location
      }
    }),
    ...(event.image && { image: event.image }),
    organizer: {
      '@type': 'Organization',
      name: 'محفل®',
      url: 'https://mahfal.sa'
    }
  };
}

/**
 * Schema.org للموقع الرئيسي
 */
export function createWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'محفل®',
    alternateName: 'Mahfal',
    url: 'https://mahfal.sa',
    description: 'منصة محفل® لتنظيم المناسبات والحفلات الفاخرة في السعودية',
    inLanguage: 'ar',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://mahfal.sa/marketplace?search={search_term_string}'
      },
      'query-input': 'required name=search_term_string'
    }
  };
}

/**
 * Schema.org للمؤسسة
 */
export function createOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'محفل®',
    alternateName: 'Mahfal',
    url: 'https://mahfal.sa',
    logo: 'https://mahfal.sa/logo.png',
    description: 'منصة محفل® لتنظيم المناسبات والحفلات الفاخرة',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'SA'
    },
    sameAs: [
      'https://twitter.com/mahfal_sa',
      'https://instagram.com/mahfal_sa'
    ]
  };
}

export default SEOHead;
