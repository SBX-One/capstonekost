const DEFAULT_DESCRIPTION = 'Find a comfortable boarding house room that fits your needs. Browse available rooms, compare facilities and book online with Kosanmu.';

const upsertMeta = (attr, key, content) => {
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
    }
    el.setAttribute('content', content);
};

const upsertCanonical = href => {
    let el = document.head.querySelector('link[rel="canonical"]');
    if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', 'canonical');
        document.head.appendChild(el);
    }
    el.setAttribute('href', href);
};

export const setPageMeta = ({ title, description, robots } = {}) => {
    const desc = description || DEFAULT_DESCRIPTION;

    if (title) document.title = title;

    upsertMeta('name', 'description', desc);
    upsertMeta('name', 'robots', robots || 'index, follow');
    upsertMeta('property', 'og:title', title || document.title);
    upsertMeta('property', 'og:description', desc);
    upsertMeta('property', 'og:url', window.location.origin + window.location.pathname);
    upsertCanonical(window.location.origin + window.location.pathname);
};
