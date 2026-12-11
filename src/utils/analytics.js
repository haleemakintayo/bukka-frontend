export const trackEvent = (name, props = {}) => {
  if (typeof window === 'undefined' || !name) return;

  try {
    if (typeof window.va === 'function') {
      window.va('event', { name, ...props });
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
