import { useEffect } from 'react';

interface SEOProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  author?: string;
  publishedTime?: string;
  schema?: Record<string, any>;
}

export const useSEO = (props: SEOProps | string, description?: string) => {
  useEffect(() => {
    let title: string;
    let desc: string;
    let keywords: string | undefined;
    let image = "https://genzverse.space/og-image.jpg";
    let url = window.location.href;
    let type = "website";
    let author = "Genzverse";
    let publishedTime: string | undefined;
    let schema: Record<string, any> | undefined;

    if (typeof props === 'string') {
      title = props;
      desc = description || "";
    } else {
      title = props.title;
      desc = props.description;
      keywords = props.keywords;
      image = props.image || image;
      url = props.url || url;
      type = props.type || type;
      author = props.author || author;
      publishedTime = props.publishedTime;
      schema = props.schema;
    }

    document.title = title;
    
    const updateMeta = (name: string, content: string, attr: string = "name") => {
      let element = document.querySelector(`meta[${attr}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    updateMeta("description", desc);
    if (keywords) updateMeta("keywords", keywords);
    updateMeta("author", author);
    
    // OpenGraph Tags
    updateMeta("og:title", title, "property");
    updateMeta("og:description", desc, "property");
    updateMeta("og:image", image, "property");
    updateMeta("og:url", url, "property");
    updateMeta("og:type", type, "property");
    updateMeta("og:site_name", "Genzverse", "property");
    updateMeta("og:locale", "en_US", "property");

    if (type === "article") {
      if (publishedTime) updateMeta("article:published_time", publishedTime, "property");
      updateMeta("article:author", author, "property");
      if (keywords) updateMeta("article:tag", keywords, "property");
    }

    // Twitter Tags
    updateMeta("twitter:title", title);
    updateMeta("twitter:description", desc);
    updateMeta("twitter:image", image);
    updateMeta("twitter:card", "summary_large_image");
    updateMeta("twitter:site", "@genzverse");
    updateMeta("twitter:creator", "@genzverse");

    // Canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

    // JSON-LD Structured Data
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
