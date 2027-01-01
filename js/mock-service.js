import { PER_PAGE } from './types/catalog-query.js';
import { dogs as defaultDogs } from './data.js';
import { reviews as defaultReviews } from './reviews-data.js';
import { delay } from './delay.js';
import { ServiceError, NotFoundError } from './errors.js';
import { parseList, parseOne, isBreed, isReview } from './parse.js';
import { applyFilters } from './collection.js';
import { paginate } from './paginate.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};
function pickDelay(options) {
    const span = options.maxDelayMs - options.minDelayMs;
    return options.minDelayMs + Math.floor(options.random() * span);
}
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
function normalize(text) {
    return text.trim().toLocaleLowerCase('uk-UA');
}
export function createMockService(options) {
    const items = [...defaultDogs];
    const reviews = defaultReviews;
    const newId = options.newId ?? (() => crypto.randomUUID());
    return {
        async getBreeds(signal) {
            return parseList(await respond(items, options, signal), isBreed);
        },
        async getBreed(id, signal) {
            const found = items.find((d) => d.id === id);
            if (found === undefined)
                throw new NotFoundError(id);
            const parsed = parseOne(await respond(found, options, signal), isBreed);
            if (parsed === null)
                throw new ServiceError('Некоректна відповідь');
            return parsed;
        },
        async getBreedsByGroup(group, signal) {
            const filtered = items.filter((d) => d.category === group);
            return parseList(await respond(filtered, options, signal), isBreed);
        },
        async searchBreeds(query, signal) {
            const needle = normalize(query);
            const filtered = needle === ''
                ? items
                : items.filter((d) => normalize(d.title).includes(needle)
                    || normalize(d.description).includes(needle));
            return parseList(await respond(filtered, options, signal), isBreed);
        },
        async getReviews(breedId, signal) {
            const filtered = reviews.filter((r) => r.breedId === breedId);
            return parseList(await respond(filtered, options, signal), isReview);
        },
        async getPage(query, signal) {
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
        async createItem(item, signal) {
            await delay(pickDelay(options), signal);
            if (options.random() < options.failureRate) {
                throw new ServiceError('Сервіс тимчасово недоступний');
            }
            const created = { ...item, id: newId() };
            items.push(created);
            return created;
        },
        async updateItem(id, patch, signal) {
            await delay(pickDelay(options), signal);
            if (options.random() < options.failureRate) {
                throw new ServiceError('Сервіс тимчасово недоступний');
            }
            const idx = items.findIndex((d) => d.id === id);
            if (idx === -1)
                throw new NotFoundError(id);
            const original = items[idx];
            if (original === undefined)
                throw new NotFoundError(id);
            const updated = { ...original, ...patch, id };
            items[idx] = updated;
            return updated;
        },
        async deleteItem(id, signal) {
            await delay(pickDelay(options), signal);
            if (options.random() < options.failureRate) {
                throw new ServiceError('Сервіс тимчасово недоступний');
            }
            const idx = items.findIndex((d) => d.id === id);
            if (idx === -1)
                throw new NotFoundError(id);
            items.splice(idx, 1);
        },
    };
}
//# sourceMappingURL=mock-service.js.map