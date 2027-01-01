import type { Breed, NewBreed } from './types/breed.js';
import type { BreedPatch } from './types/breed-patch.js';

export const EDITABLE_FIELDS: readonly (keyof NewBreed)[] = [
    'title',
    'category',
    'weight',
    'lifespan',
    'addedAt',
    'description',
    'inStock',
    'hypoallergenic',
    'image',
    'imageAlt',
];

function isSameValue(a: unknown, b: unknown): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
}

export function diffItem(original: Breed, edited: NewBreed): BreedPatch {
    const patch: BreedPatch = {};
    for (const key of EDITABLE_FIELDS) {
        if (!isSameValue(original[key], edited[key])) {
            Object.assign(patch, { [key]: edited[key] });
        }
    }
    return patch;
}

export function isEmptyPatch(patch: BreedPatch): boolean {
    return Object.keys(patch).length === 0;
}
