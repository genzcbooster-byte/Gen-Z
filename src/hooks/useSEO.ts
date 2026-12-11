import { useEffect } from 'react';
import { SITE_BASE_URL } from '../data/communities';

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
  canonicalPath?: string;
  type?: 'website' | 'article';
  author?: string;
  publishedTime?: string;
  noIndex?: boolean;
  schema?: Record<string, any> | Record<string, any>[];
}

const buildCleanCanonical = (explicitUrl?: string, canonicalPath?: string): string => {
  const base = SITE_BASE_URL.replace(/\/+$/, '');
  if (explicitUrl) {
    try {
      const parsed = new URL(explicitUrl);
      const cleanPath = parsed.pathname === '/' ? '/' : parsed.pathname.replace(/\/+$/, '');
      return `${base}${cleanPath}`;
    } catch {
      return `${base}/`;
    }
  }
  if (canonicalPath) {
    const normalized = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    return normalized === '/' ? `${base}/` : `${base}${normalized.replace(/\/+$/, '')}`;
  }
  if (typeof window !== 'undefined') {
    const cleanPath = window.location.pathname === '/' ? '/' : window.location.pathname.replace(/\/+$/, '');
    return `${base}${cleanPath}`;
  }
  return `${base}/`;
};

export const useSEO = (props: SEOProps | string, description?: string) => {
  useEffect(() => {
    const base = SITE_BASE_URL.replace(/\/+$/, '');
    let title: string;
    let desc: string;
    let keywords: string | undefined;
    let image = `${base}/logo.png`;
    let canonicalUrl: string;
    let type: 'website' | 'article' = 'website';
    let author = 'Genzverse';
    let publishedTime: string | undefined;
    let noIndex = false;
    let schema: Record<string, any> | Record<string, any>[] | undefined;

    if (typeof props === 'string') {
      title = props;
      desc = description || '';
      canonicalUrl = buildCleanCanonical();
    } else {
      title = props.title;
      desc = props.description;
      keywords = props.keywords;
      image = props.image || image;
      canonicalUrl = buildCleanCanonical(props.url, props.canonicalPath);
      type = props.type || type;
      author = props.author || author;
      publishedTime = props.publishedTime;
      noIndex = Boolean(props.noIndex);
      schema = props.schema;
    }

    document.title = title;

    const updateMeta = (name: string, content: string, attr: string = 'name') => {
      let element = document.querySelector(`meta[${attr}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    updateMeta('description', desc);
    if (keywords) updateMeta('keywords', keywords);
    updateMeta('author', author);
    updateMeta('robots', noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');

    // OpenGraph Tags (en_IN for Indian youth market)
    updateMeta('og:title', title, 'property');
    updateMeta('og:description', desc, 'property');
    updateMeta('og:image', image, 'property');
    updateMeta('og:url', canonicalUrl, 'property');
    updateMeta('og:type', type, 'property');
    updateMeta('og:site_name', 'Genzverse', 'property');
    updateMeta('og:locale', 'en_IN', 'property');

    if (type === 'article') {
      if (publishedTime) updateMeta('article:published_time', publishedTime, 'property');
      updateMeta('article:author', author, 'property');
      if (keywords) updateMeta('article:tag', keywords, 'property');
    }

    // Twitter Tags
    updateMeta('twitter:title', title);
    updateMeta('twitter:description', desc);
    updateMeta('twitter:image', image);
    updateMeta('twitter:card', 'summary_large_image');
    updateMeta('twitter:site', '@genzverse');
    updateMeta('twitter:creator', '@genzverse');

    // Canonical Link (always strips query strings like ?utm_source or ?search)
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    // Dynamic JSON-LD Structured Data
    let scriptTag = document.querySelector('script[data-seo="dynamic-jsonld"]');
    if (schema) {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.setAttribute('type', 'application/ld+json');
        scriptTag.setAttribute('data-seo', 'dynamic-jsonld');
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(schema);
    } else if (scriptTag) {
      scriptTag.remove();
    }

    return () => {
      const dynamicScript = document.querySelector('script[data-seo="dynamic-jsonld"]');
      if (dynamicScript) dynamicScript.remove();
    };
  }, [props, description]);
};
