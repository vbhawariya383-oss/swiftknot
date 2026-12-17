import { useEffect } from 'react';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
}

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'tool';
  toolCategory?: string;
  breadcrumbs?: BreadcrumbItem[];
  faqs?: FaqEntry[];
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function SeoHead({
  title,
  description,
  path,
  type = 'website',
  toolCategory,
  breadcrumbs,
  faqs,
}: SeoHeadProps) {
  useEffect(() => {
    const origin = window.location.origin;
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = `${origin}${normalizedPath}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:site_name', 'SwiftKnot');
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setCanonicalLink(canonicalUrl);

    const schemas: Record<string, unknown>[] = [];

    if (type === 'tool') {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: title.split('–')[0]?.trim() || title,
        url: canonicalUrl,
        description,
        applicationCategory: toolCategory || 'UtilitiesApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: {
          '@type': 'Organization',
          name: 'SwiftKnot',
          url: origin,
        },
      });
    } else if (normalizedPath === '/') {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'SwiftKnot',
        alternateName: 'SwiftKnot Free Online Tools',
        url: origin,
        description,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${origin}/all-tools?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      });
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: `${origin}${item.path}`,
        })),
      });
    }

    if (faqs && faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    const scriptId = 'swiftknot-structured-data';
    const existing = document.getElementById(scriptId);
    if (existing) {
      existing.remove();
    }

    if (schemas.length > 0) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schemas);
      document.head.appendChild(script);
    }
  }, [title, description, path, type, toolCategory, breadcrumbs, faqs]);

  return null;
}
