import { SITE_URL } from '../data/seoMetadata';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function syncRouteJsonLd(schemas: Record<string, unknown>[]) {
  const existing = document.querySelectorAll('script[type="application/ld+json"][data-route-seo="true"]');
  existing.forEach((node) => node.remove());

  for (const schema of schemas) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-route-seo', 'true');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

export interface UpdateSeoOptions {
  title: string;
  description: string;
  robots?: 'index, follow' | 'noindex, follow';
  ogType?: 'website' | 'article';
  canonicalPath?: string;
  schemas?: Record<string, unknown>[];
}

export function updateDocumentSeo({
  title,
  description,
  robots = 'index, follow',
  ogType = 'website',
  canonicalPath,
  schemas = [],
}: UpdateSeoOptions) {
  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', robots);
  upsertMeta('property', 'og:type', ogType);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);

  if (typeof window !== 'undefined') {
    const origin =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? SITE_URL
        : window.location.origin;
    const rawPath = canonicalPath ?? window.location.pathname;
    const normalizedPath = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '');
    const canonicalUrl = `${origin}${normalizedPath}`;
    const ogImageUrl = `${origin}/og-card.svg`;

    upsertCanonical(canonicalUrl);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImageUrl);
    upsertMeta('name', 'twitter:image', ogImageUrl);
  }

  syncRouteJsonLd(schemas);
}
