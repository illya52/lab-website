import type { Breed, SizeGroup } from './types/breed.js';
import type { Review } from './types/review.js';
import type { BreedService } from './menu-service.js';
import { dogs } from './data.js';
import { reviews } from './reviews-data.js';
import { delay } from './delay.js';
import { ServiceError, NotFoundError } from './errors.js';
import { parseList, parseOne, isBreed, isReview } from './parse.js';

export interface MockOptions {
    minDelayMs: number;
    maxDelayMs: number;
    failureRate: number;
    random: () => number;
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

async function respond(
    body: unknown,
    options: MockOptions,
    signal?: AbortSignal,
): Promise<string> {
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
    return {
        async getBreeds(signal?: AbortSignal): Promise<readonly Breed[]> {
            return parseList(await respond(dogs, options, signal), isBreed);
        },

        async getBreed(id: string, signal?: AbortSignal): Promise<Breed> {
            const found = dogs.find((d) => d.id === id);
            if (found === undefined) {
                throw new NotFoundError(id);
            }
            const parsed = parseOne(await respond(found, options, signal), isBreed);
            if (parsed === null) {
                throw new ServiceError('Некоректна відповідь сервісу');
            }
            return parsed;
        },

        async getBreedsByGroup(group: SizeGroup, signal?: AbortSignal): Promise<readonly Breed[]> {
            const filtered = dogs.filter((d) => d.category === group);
            return parseList(await respond(filtered, options, signal), isBreed);
        },

        async searchBreeds(query: string, signal?: AbortSignal): Promise<readonly Breed[]> {
            const needle = normalize(query);
            const filtered = needle === ''
                ? dogs
                : dogs.filter((d) => normalize(d.title).includes(needle)
                    || normalize(d.description).includes(needle));
            return parseList(await respond(filtered, options, signal), isBreed);
        },

        async getReviews(breedId: string, signal?: AbortSignal): Promise<readonly Review[]> {
            const filtered = reviews.filter((r) => r.breedId === breedId);
            return parseList(await respond(filtered, options, signal), isReview);
        },
    };
}

export function readMockOptions(search: string): MockOptions {
    const params = new URLSearchParams(search);
    const delayParam = params.get('delay');
    const failureParam = params.get('failureRate');

    let minDelayMs = DEFAULT_MOCK_OPTIONS.minDelayMs;
    let maxDelayMs = DEFAULT_MOCK_OPTIONS.maxDelayMs;
    let failureRate = DEFAULT_MOCK_OPTIONS.failureRate;

    if (delayParam !== null) {
        const parsed = Number(delayParam);
        if (Number.isFinite(parsed) && parsed >= 0) {
            minDelayMs = parsed;
            maxDelayMs = parsed;
        }
    }

    if (failureParam !== null) {
        const parsed = Number(failureParam);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
            failureRate = parsed;
        }
    }

    return { minDelayMs, maxDelayMs, failureRate, random: Math.random };
}