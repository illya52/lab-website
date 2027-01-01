import type { Breed, NewBreed, SizeGroup } from './types/breed.js';
import type { BreedPatch } from './types/breed-patch.js';
import type { Review } from './types/review.js';
import type { BreedService } from './menu-service.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import { PER_PAGE } from './types/catalog-query.js';
import { dogs as defaultDogs } from './data.js';
import { reviews as defaultReviews } from './reviews-data.js';
import { delay } from './delay.js';
import { ServiceError, NotFoundError } from './errors.js';
import { parseList, parseOne, isBreed, isReview } from './parse.js';
import { applyFilters } from './collection.js';
import { paginate } from './paginate.js';

export interface MockOptions {
    minDelayMs: number;
    maxDelayMs: number;
    failureRate: number;
    random: () => number;
    newId?: () => string;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};

function pickDelay(options: MockOptions): number {
    const span = options.maxDelayMs - options.minDelayMs;
    return options.minDelayMs + Math.floor(options.random() * span);
}

async function respond(body: unknown, options: MockOptions, signal?: AbortSignal): Promise<string> {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}

function normalize(text: string): string {
    return text.trim().toLocaleLowerCase('uk-UA');
}

export function createMockService(options: MockOptions): BreedService {
    const items: Breed[] = [...defaultDogs];
    const reviews: readonly Review[] = defaultReviews;
    const newId = options.newId ?? (() => crypto.randomUUID());

    return {
        async getBreeds(signal) {
            return parseList(await respond(items, options, signal), isBreed);
        },
        async getBreed(id, signal) {
            const found = items.find((d) => d.id === id);
            if (found === undefined) throw new NotFoundError(id);
            const parsed = parseOne(await respond(found, options, signal), isBreed);
            if (parsed === null) throw new ServiceError('Некоректна відповідь');
            return parsed;
        },
        async getBreedsByGroup(group, signal) {
            const filtered = items.filter((d) => d.category === group);
            return parseList(await respond(filtered, options, signal), isBreed);
        },
        async searchBreeds(query, signal) {
            const needle = normalize(query);
            const filtered =
                needle === ''
                    ? items
                    : items.filter(
                          (d) =>
                              normalize(d.title).includes(needle) ||
                              normalize(d.description).includes(needle),
                      );
            return parseList(await respond(filtered, options, signal), isBreed);
        },
        async getReviews(breedId, signal) {
            const filtered = reviews.filter((r) => r.breedId === breedId);
            return parseList(await respond(filtered, options, signal), isReview);
        },

        async getPage(query: CatalogQuery, signal): Promise<Page<Breed>> {
            await delay(pickDelay(options), signal);
            if (options.random() < options.failureRate) {
                throw new ServiceError('Сервіс тимчасово недоступний');
            }
            const filtered = applyFilters(items, {
                query: query.query,
                category: query.category,
                sort: query.sort,
            });
            return paginate(filtered, query.page, PER_PAGE);
        },

        async createItem(item: NewBreed, signal): Promise<Breed> {
            await delay(pickDelay(options), signal);
            if (options.random() < options.failureRate) {
                throw new ServiceError('Сервіс тимчасово недоступний');
            }
            const created: Breed = { ...item, id: newId() };
            items.push(created);
            return created;
        },

        async updateItem(id: string, patch: BreedPatch, signal): Promise<Breed> {
            await delay(pickDelay(options), signal);
            if (options.random() < options.failureRate) {
                throw new ServiceError('Сервіс тимчасово недоступний');
            }
            const idx = items.findIndex((d) => d.id === id);
            if (idx === -1) throw new NotFoundError(id);
            const original = items[idx];
            if (original === undefined) throw new NotFoundError(id);
            const updated: Breed = { ...original, ...patch, id };
            items[idx] = updated;
            return updated;
        },

        async deleteItem(id: string, signal): Promise<void> {
            await delay(pickDelay(options), signal);
            if (options.random() < options.failureRate) {
                throw new ServiceError('Сервіс тимчасово недоступний');
            }
            const idx = items.findIndex((d) => d.id === id);
            if (idx === -1) throw new NotFoundError(id);
            items.splice(idx, 1);
        },
    };
}
