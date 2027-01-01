import type { SizeGroup } from './types/breed.js';

const priceFormatter = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
    maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'long',
    timeZone: 'UTC',
});

const pluralRules = new Intl.PluralRules('uk-UA');

export interface PluralForms {
    one: string;
    few: string;
    many: string;
    other: string;
}

export function formatPrice(value: number): string {
    return priceFormatter.format(value);
}

export function formatDate(isoDate: string): string {
    return dateFormatter.format(new Date(isoDate));
}

export function pluralize(count: number, forms: PluralForms): string {
    const rule = pluralRules.select(count);
    switch (rule) {
        case 'one':
        case 'few':
        case 'many':
            return forms[rule];
        default:
            return forms.other;
    }
}

export function buildDetailsUrl(id: string): string {
    const url = new URL('details.html', window.location.href);
    url.searchParams.set('id', id);
    const source = new URL(window.location.href).searchParams.get('source');
    if (source === 'mock' || source === 'api') url.searchParams.set('source', source);
    return url.pathname + url.search;
}

export function categoryLabel(category: SizeGroup): string {
    switch (category) {
        case 'Мала':
            return 'Мала порода';
        case 'Середня':
            return 'Середня порода';
        case 'Велика':
            return 'Велика порода';
        case 'Гігантська':
            return 'Гігантська порода';
        default: {
            const neverValue: never = category;
            throw new Error(`Невідома категорія ${String(neverValue)}`);
        }
    }
}
