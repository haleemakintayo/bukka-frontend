import { useEffect } from 'react';

const SITE_ORIGIN = 'https://www.bukkaai.com';

const upsertMeta = (selector, attrName, attrValue, content) => {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
  return el;
};

export const usePageMeta = ({
  title,
  description,
  canonicalPath,
  noIndex = false,
}) => {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    if (description) {
      upsertMeta('meta[name="description"]', 'name', 'description', description);
    }

    if (canonicalPath) {
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      const normalizedPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
      canonical.setAttribute('href', `${SITE_ORIGIN}${normalizedPath}`);
    }

    const robotsMeta = upsertMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow'
    );

    return () => {
      if (noIndex && robotsMeta) {
        robotsMeta.setAttribute('content', 'index, follow');
      }
    };
  }, [title, description, canonicalPath, noIndex]);
};

export default usePageMeta;
