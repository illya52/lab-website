import type { Breed, NewBreed, SizeGroup } from './types/breed.js';
import type { Review } from './types/review.js';
import type { BreedService } from './menu-service.js';
import type { BreedPatch } from './types/breed-patch.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import { PER_PAGE } from './types/catalog-query.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { parseList, parseOne, parsePageResponse, isBreed, isReview } from './parse.js';
import { normalize } from './collection.js';
import { buildCatalogParams } from './catalog-query.js';

export type FetchFn = typeof fetch;
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export function buildUrl(baseUrl: string, path: string, params: Record<string, string> = {}): URL {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}

export function createRequestInit(
    method: HttpMethod,
    body: unknown,
    signal?: AbortSignal,
): RequestInit {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body === undefined) {
        return { method, headers, signal };
    }
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}

async function requestText(fetchFn: FetchFn, url: URL, init: RequestInit): Promise<string> {
    let response: Response;
    try {
        response = await fetchFn(url, init);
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

export function createHttpService(baseUrl: string, fetchFn: FetchFn = fetch): BreedService {
    async function getList<T>(
        path: string,
        params: Record<string, string>,
        isItem: (value: unknown) => value is T,
        signal?: AbortSignal,
    ): Promise<T[]> {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        return parseOrThrow(() => parseList(text, isItem));
    }

    async function getOne<T>(
        path: string,
        isItem: (value: unknown) => value is T,
        id: string,
        signal?: AbortSignal,
    ): Promise<T> {
        const url = buildUrl(baseUrl, path);
        let text: string;
        try {
            text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        } catch (error) {
            if (error instanceof HttpError && error.status === 404) {
                throw new NotFoundError(id);
            }
            throw error;
        }
        const item = parseOrThrow(() => parseOne(text, isItem));
        if (item === null) throw new ParseError();
        return item;
    }

    return {
        getBreeds(signal) {
            return getList('breeds', {}, isBreed, signal);
        },
        getBreed(id, signal) {
            return getOne(`breeds/${encodeURIComponent(id)}`, isBreed, id, signal);
        },
        getBreedsByGroup(group, signal) {
            return getList('breeds', { category: group }, isBreed, signal);
        },
        searchBreeds(query, signal) {
            const needle = normalize(query);
            const params: Record<string, string> =
                needle === ''
                    ? {}
                    : {
                          _where: JSON.stringify({
                              or: [
                                  { title: { contains: needle } },
                                  { description: { contains: needle } },
                              ],
                          }),
                      };
            return getList('breeds', params, isBreed, signal);
        },
        getReviews(breedId, signal) {
            return getList('tips', { breedId }, isReview, signal);
        },

        async getPage(query: CatalogQuery, signal): Promise<Page<Breed>> {
            const params = buildCatalogParams(query, PER_PAGE);
            const url = buildUrl(baseUrl, 'breeds', params);
            const text = await requestText(
                fetchFn,
                url,
                createRequestInit('GET', undefined, signal),
            );
            const page = parseOrThrow(() => parsePageResponse(text, isBreed));
            if (page === null) throw new ParseError();
            return page;
        },

        async createItem(item: NewBreed, signal): Promise<Breed> {
            const url = buildUrl(baseUrl, 'breeds');
            const text = await requestText(fetchFn, url, createRequestInit('POST', item, signal));
            const created = parseOrThrow(() => parseOne(text, isBreed));
            if (created === null) throw new ParseError();
            return created;
        },

        async updateItem(id: string, patch: BreedPatch, signal): Promise<Breed> {
            const url = buildUrl(baseUrl, `breeds/${encodeURIComponent(id)}`);
            let text: string;
            try {
                text = await requestText(fetchFn, url, createRequestInit('PATCH', patch, signal));
            } catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
            const updated = parseOrThrow(() => parseOne(text, isBreed));
            if (updated === null) throw new ParseError();
            return updated;
        },

        async deleteItem(id: string, signal): Promise<void> {
            const url = buildUrl(baseUrl, `breeds/${encodeURIComponent(id)}`);
            try {
                await requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal));
            } catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
        },
    };
}
