import { PER_PAGE } from './types/catalog-query.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { parseList, parseOne, parsePageResponse, isBreed, isReview } from './parse.js';
import { normalize } from './collection.js';
import { buildCatalogParams } from './catalog-query.js';
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body === undefined) {
        return { method, headers, signal };
    }
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}
async function requestText(fetchFn, url, init) {
    let response;
    try {
        response = await fetchFn(url, init);
    }
    catch (error) {
        if (isAbortError(error))
            throw error;
        throw new NetworkError({ cause: error });
    }
    if (!response.ok) {
        throw new HttpError(response.status, url.pathname);
    }
    return response.text();
}
function parseOrThrow(fn) {
    try {
        return fn();
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        return parseOrThrow(() => parseList(text, isItem));
    }
    async function getOne(path, isItem, id, signal) {
        const url = buildUrl(baseUrl, path);
        let text;
        try {
            text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        }
        catch (error) {
            if (error instanceof HttpError && error.status === 404) {
                throw new NotFoundError(id);
            }
            throw error;
        }
        const item = parseOrThrow(() => parseOne(text, isItem));
        if (item === null)
            throw new ParseError();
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
            const params = needle === ''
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
        async getPage(query, signal) {
            const params = buildCatalogParams(query, PER_PAGE);
            const url = buildUrl(baseUrl, 'breeds', params);
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            const page = parseOrThrow(() => parsePageResponse(text, isBreed));
            if (page === null)
                throw new ParseError();
            return page;
        },
        async createItem(item, signal) {
            const url = buildUrl(baseUrl, 'breeds');
            const text = await requestText(fetchFn, url, createRequestInit('POST', item, signal));
            const created = parseOrThrow(() => parseOne(text, isBreed));
            if (created === null)
                throw new ParseError();
            return created;
        },
        async updateItem(id, patch, signal) {
            const url = buildUrl(baseUrl, `breeds/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('PATCH', patch, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
            const updated = parseOrThrow(() => parseOne(text, isBreed));
            if (updated === null)
                throw new ParseError();
            return updated;
        },
        async deleteItem(id, signal) {
            const url = buildUrl(baseUrl, `breeds/${encodeURIComponent(id)}`);
            try {
                await requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
        },
    };
}
//# sourceMappingURL=http-service.js.map