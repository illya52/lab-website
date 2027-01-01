import { toSafeUrl } from './safe-url.js';
import type { Breed } from './types/breed.js';

const BASE_URL = 'https://illya52.github.io/lab-website/';

export function updatePageMeta(item: Breed): void {
    const title = `${item.title}: опис і характеристики породи`;
    const url = `${BASE_URL}details.html?id=${encodeURIComponent(item.id)}`;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', item.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
}

export function createBreedJsonLd(item: Breed): void {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Thing',
        name: item.title,
        description: item.description,
        image: toSafeUrl(item.image, BASE_URL) ?? undefined,
        url: `${BASE_URL}details.html?id=${encodeURIComponent(item.id)}`,
    });
    document.head.append(script);
}
