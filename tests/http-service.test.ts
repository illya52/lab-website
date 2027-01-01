import { describe, expect, it, vi, type Mock } from 'vitest';
import { HttpError, NetworkError, NotFoundError, ParseError } from '../src/errors.js';
import { createHttpService, type FetchFn } from '../src/http-service.js';
import { retry } from '../src/retry.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import { makeBreed } from './fixtures.js';

const BASE = 'http://api.test/';

function respond(body: unknown, status = 200): Response {
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
}

function requestedUrl(fetchFn: Mock<FetchFn>): string {
    const input = fetchFn.mock.calls[0]?.[0];
    return input instanceof URL ? input.href : '';
}

const serviceWith = (fetchFn: FetchFn) => createHttpService(BASE, fetchFn);

describe('клієнт API', () => {
    it('повертає породу за успішної відповіді', async () => {
        const fetchFn = vi.fn<FetchFn>().mockResolvedValue(respond(makeBreed()));
        await expect(serviceWith(fetchFn).getBreed('beagle')).resolves.toEqual(makeBreed());
        expect(requestedUrl(fetchFn)).toBe('http://api.test/breeds/beagle');
    });

    it('перетворює 404 на NotFoundError', async () => {
        const service = serviceWith(() => Promise.resolve(respond('', 404)));
        await expect(service.getBreed('x9')).rejects.toBeInstanceOf(NotFoundError);
        await expect(service.deleteItem('x9')).rejects.toBeInstanceOf(NotFoundError);
        await expect(service.updateItem('x9', {})).rejects.toBeInstanceOf(NotFoundError);
    });

    it('перетворює збій мережі на NetworkError', async () => {
        const service = serviceWith(() => Promise.reject(new TypeError('offline')));
        await expect(service.getBreeds()).rejects.toBeInstanceOf(NetworkError);
    });

    it.each(['не JSON', '{}'])('некоректне тіло «%s» дає ParseError', async (body) => {
        const service = serviceWith(() => Promise.resolve(respond(body)));
        await expect(service.getBreed('beagle')).rejects.toBeInstanceOf(ParseError);
    });

    it('кидає HttpError для 500', async () => {
        const service = serviceWith(() => Promise.resolve(respond('', 500)));
        await expect(service.getBreeds()).rejects.toBeInstanceOf(HttpError);
    });

    it('повторює запит після 503', async () => {
        vi.useFakeTimers();
        const page = { first: 1, prev: null, next: null, last: 1, pages: 1, items: 0, data: [] };
        const fetchFn = vi
            .fn<FetchFn>()
            .mockResolvedValueOnce(respond('', 503))
            .mockResolvedValueOnce(respond(page));
        const service = serviceWith(fetchFn);
        const result = retry(() => service.getPage(DEFAULT_QUERY), {
            attempts: 3,
            baseDelayMs: 500,
            random: () => 0,
        });
        await vi.advanceTimersByTimeAsync(250);
        await expect(result).resolves.toMatchObject({ total: 0 });
        expect(fetchFn).toHaveBeenCalledTimes(2);
    });

    it.each([
        ['getBreedsByGroup', 'category=', 'Мала'],
        ['searchBreeds', '_where=', 'пес'],
        ['getReviews', 'breedId=', 'beagle'],
    ] as const)('%s додає параметр %s', async (method, param, value) => {
        const fetchFn = vi.fn<FetchFn>().mockResolvedValue(respond([]));
        const service = serviceWith(fetchFn);
        if (method === 'getBreedsByGroup') await service.getBreedsByGroup('Мала');
        else await service[method](value);
        expect(requestedUrl(fetchFn)).toContain(param);
    });

    it('створює та оновлює породу', async () => {
        const service = serviceWith(() => Promise.resolve(respond(makeBreed())));
        await expect(service.createItem(makeBreed())).resolves.toMatchObject({ id: 'beagle' });
        await expect(service.updateItem('beagle', { weight: 13 })).resolves.toBeDefined();
    });
});
