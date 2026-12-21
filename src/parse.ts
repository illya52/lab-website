import type { Breed, BreedStat } from './types/breed.js';
import type { SizeGroup } from './types/breed.js';
import type { Review } from './types/review.js';
import { SIZE_GROUPS } from './types/breed.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSizeGroup(value: unknown): value is SizeGroup {
    return typeof value === 'string'
        && SIZE_GROUPS.some((g) => g === value);
}

function isBreedStat(value: unknown): value is BreedStat {
    if (!isRecord(value)) return false;
    return typeof value.label === 'string'
        && typeof value.male === 'string'
        && typeof value.female === 'string';
}

export function isBreed(value: unknown): value is Breed {
    if (!isRecord(value)) return false;
    return typeof value.id === 'string'
        && typeof value.title === 'string'
        && isSizeGroup(value.category)
        && typeof value.weight === 'number'
        && typeof value.lifespan === 'number'
        && typeof value.addedAt === 'string'
        && typeof value.description === 'string'
        && typeof value.inStock === 'boolean'
        && typeof value.hypoallergenic === 'boolean'
        && typeof value.image === 'string'
        && typeof value.imageAlt === 'string'
        && Array.isArray(value.stats)
        && value.stats.every(isBreedStat);
}

export function isReview(value: unknown): value is Review {
    if (!isRecord(value)) return false;
    return typeof value.id === 'string'
        && typeof value.breedId === 'string'
        && typeof value.author === 'string'
        && typeof value.rating === 'number'
        && typeof value.text === 'string'
        && typeof value.createdAt === 'string';
}

export function parseList<T>(
    json: string,
    isItem: (value: unknown) => value is T,
): T[] {
    const data: unknown = JSON.parse(json);
    if (!Array.isArray(data)) return [];
    const values: readonly unknown[] = data;
    return values.filter(isItem);
}

export function parseOne<T>(
    json: string,
    isItem: (value: unknown) => value is T,
): T | null {
    const data: unknown = JSON.parse(json);
    return isItem(data) ? data : null;
}