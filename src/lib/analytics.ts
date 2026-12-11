// Google Tag (GTM-WK5GV76Q / GA4 G-PG6LSYLKFR) is loaded once in index.html immediately after <head>.
// This module handles SPA route page_view tracking, custom conversion events, and optional Microsoft Clarity.

declare global {
  interface Window {
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
    clarity?: (...args: any[]) => void;
  }
}

export const GA4_MEASUREMENT_ID = 'G-PG6LSYLKFR';

export const initAnalytics = () => {
  if (typeof window === 'undefined') return;

  // Optional Microsoft Clarity loader via Netlify env var VITE_CLARITY_ID
  const clarityId = (import.meta as any).env?.VITE_CLARITY_ID as string | undefined;
  if (clarityId && !document.getElementById('gv-clarity-script')) {
    const cScript = document.createElement('script');
    cScript.id = 'gv-clarity-script';
    cScript.async = true;
    cScript.text = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId.replace(/[^a-zA-Z0-9_-]/g, '')}");`;
    document.head.appendChild(cScript);
  }
};

export const trackPageView = (path: string) => {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
      send_to: GA4_MEASUREMENT_ID,
    });
  }
};

export const trackEvent = (eventName: string, params?: Record<string, any>) => {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params || {});
  }
};
