import { track } from '@vercel/analytics';

export const trackEvent = (name, props = {}) => {
  if (typeof window === 'undefined' || !name) return;

  try {
    const vercelProps = Object.entries(props || {}).reduce((acc, [key, value]) => {
      if (
        value === null ||
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
      ) {
        acc[key] = value;
      }
      return acc;
    }, {});

    if (Object.keys(vercelProps).length > 0) {
      track(name, vercelProps);
    } else {
      track(name);
    }

    if (typeof window.gtag === 'function') {
      window.gtag('event', name, props);
    }
    if (window.posthog && typeof window.posthog.capture === 'function') {
      window.posthog.capture(name, props);
    }
    if (typeof window.plausible === 'function') {
      window.plausible(name, { props });
    }
    window.dispatchEvent(
      new CustomEvent('bukka:analytics', {
        detail: { name, props, ts: Date.now() },
      })
    );
  } catch {
    // Analytics must never interrupt user flows
  }
};

export default trackEvent;
