import type { Breed, NewBreed } from './types/breed.js';
import { isCategory } from './guards.js';
import { readText, parseOptionalNumber, normalizeSpaces } from './form-values.js';

export type ParseResult = { ok: true; item: NewBreed } | { ok: false; field: keyof NewBreed };

export function formDataToItem(data: FormData): ParseResult {
    const category = readText(data, 'category');
    if (!isCategory(category)) {
        return { ok: false, field: 'category' };
    }

    const weight = parseOptionalNumber(readText(data, 'weight'));
    if (weight === null) return { ok: false, field: 'weight' };

    const lifespan = parseOptionalNumber(readText(data, 'lifespan'));
    if (lifespan === null) return { ok: false, field: 'lifespan' };

    const item: NewBreed = {
        title: normalizeSpaces(readText(data, 'title')),
        category,
        weight,
        lifespan,
        addedAt: readText(data, 'addedAt'),
        description: normalizeSpaces(readText(data, 'description')),
        inStock: data.has('inStock'),
        hypoallergenic: data.has('hypoallergenic'),
        image: readText(data, 'image') || 'images/labrador-800.jpg',
        imageAlt:
            normalizeSpaces(readText(data, 'imageAlt')) || normalizeSpaces(readText(data, 'title')),
        stats: [],
    };
    return { ok: true, item };
}

function toText(value: unknown): string {
    return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
        ? String(value)
        : '';
}

export function fillForm(form: HTMLFormElement, item: Breed): void {
    const entries: [string, unknown][] = Object.entries(item);
    for (const [name, value] of entries) {
        const field = form.elements.namedItem(name);
        if (!field) continue;
        if (field instanceof HTMLInputElement) {
            if (field.type === 'checkbox') field.checked = Boolean(value);
            else if (field.type === 'radio') field.checked = field.value === toText(value);
            else field.value = toText(value);
        } else if (field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
            field.value = toText(value);
        }
    }
}
