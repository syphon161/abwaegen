import { useEffect } from 'react';
import seo from '../data/seo-routes.json';

type RouteSeo = {
  path: string;
  label: string;
  title: string;
  description: string;
  noindex?: boolean;
};

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

/**
 * Keeps title, description, canonical and social meta in sync with the
 * client-side route. The static per-route HTML is generated at build time;
 * this is the runtime counterpart for in-app navigation.
 */
export function usePageMeta(path: string) {
  useEffect(() => {
    const routes = seo.routes as RouteSeo[];
    const route = routes.find((r) => r.path === path) ?? routes[0];
    const origin = window.location.origin;
    const url = origin + (route.path === '/' ? '/' : route.path);
    const image = origin + seo.image;

    document.title = route.title;
    setMeta('name', 'description', route.description);
    setMeta('name', 'robots', route.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
    setCanonical(url);
    setMeta('property', 'og:title', route.title);
    setMeta('property', 'og:description', route.description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:alt', route.title);
    setMeta('name', 'twitter:title', route.title);
    setMeta('name', 'twitter:description', route.description);
    setMeta('name', 'twitter:image', image);
  }, [path]);
}
