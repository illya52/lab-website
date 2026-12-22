import type { Breed, SizeGroup } from './types/breed.js';
import type { Review } from './types/review.js';
import type { BreedService } from './menu-service.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { parseList, parseOne, isBreed, isReview } from './parse.js';
import { normalize } from './collection.js';

export type FetchFn = typeof fetch;

export function buildUrl(
    baseUrl: string,
    path: string,
    params: Record<string, string> = {},
): URL {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}

export function buildSearchParams(query: string): Record<string, string> {
    const needle = normalize(query);
    if (needle === '') return {};
    const where = {
        or: [
            { title: { contains: needle } },
            { description: { contains: needle } },
        ],
    };
    return { _where: JSON.stringify(where) };
}

async function requestText(
    fetchFn: FetchFn,
    url: URL,
    signal?: AbortSignal,
): Promise<string> {
    let response: Response;
    try {
        response = await fetchFn(url, {
            headers: { Accept: 'application/json' },
            signal,
        });
    } catch (error) {
        if (isAbortError(error)) throw error;
        throw new NetworkError({ cause: error });
    }
    if (!response.ok) {
        throw new HttpError(response.status, url.pathname);
    }
    return response.text();
}

function parseOrThrow<T>(fn: () => T): T {
    try {
        return fn();
    } catch (error) {
        throw new ParseError({ cause: error });
    }
}

export function createHttpService(
    baseUrl: string,
    fetchFn: FetchFn = fetch,
): BreedService {
    async function getList<T>(
        path: string,
        params: Record<string, string>,
        isItem: (value: unknown) => value is T,
        signal?: AbortSignal,
    ): Promise<T[]> {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, signal);
        return parseOrThrow(() => parseList(text, isItem));
    }

    return {
        getBreeds(signal) {
            return getList('breeds', {}, isBreed, signal);
        },

        async getBreed(id, signal) {
            const url = buildUrl(baseUrl, `breeds/${encodeURIComponent(id)}`);
            let text: string;
            try {
                text = await requestText(fetchFn, url, signal);
            } catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
            const item = parseOrThrow(() => parseOne(text, isBreed));
            if (item === null) throw new ParseError();
            return item;
        },

        getBreedsByGroup(group: SizeGroup, signal) {
            return getList('breeds', { category: group }, isBreed, signal);
        },

        searchBreeds(query: string, signal) {
            return getList('breeds', buildSearchParams(query), isBreed, signal);
        },

        getReviews(breedId: string, signal) {
            return getList('tips', { breedId }, isReview, signal);
        },
    };
}