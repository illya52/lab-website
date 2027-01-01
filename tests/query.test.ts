import { describe, expect, it } from 'vitest';
import {
    buildCatalogParams,
    parsePage,
    readCatalogQuery,
    writeCatalogQuery,
} from '../src/catalog-query.js';
import { paginate } from '../src/paginate.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';

describe('paginate', () => {
    const items = [1, 2, 3, 4, 5];

    it.each([
        [1, 1, [1, 2]],
        [3, 3, [5]],
        [99, 3, [5]],
        [0, 1, [1, 2]],
    ])('запит сторінки %i дає сторінку %i', (page, actual, data) => {
        expect(paginate(items, page, 2)).toEqual({ data, page: actual, pages: 3, total: 5 });
    });

    it('порожній список має одну сторінку', () => {
        expect(paginate([], 1, 6).pages).toBe(1);
    });
});

describe('параметри каталогу', () => {
    it.each([null, '0', '-1', '1.5', 'abc'])('некоректна сторінка %s стає першою', (raw) => {
        expect(parsePage(raw)).toBe(1);
    });

    it('читає невідомі значення як типові', () => {
        const params = new URLSearchParams('category=x&sort=y');
        expect(readCatalogQuery(params)).toEqual(DEFAULT_QUERY);
    });

    it('записує лише значення, відмінні від типових', () => {
        expect(writeCatalogQuery(DEFAULT_QUERY)).toBe('');
        expect(writeCatalogQuery({ ...DEFAULT_QUERY, query: 'a', page: 2 })).toBe('?q=a&page=2');
    });

    it('будує параметри запиту з фільтром', () => {
        const params = buildCatalogParams(
            { query: 'Пес', category: 'Мала', sort: 'weight-desc', page: 2 },
            6,
        );
        expect(params).toMatchObject({ _sort: '-weight', _page: '2', _per_page: '6' });
        expect(params._where).toContain('"eq":"Мала"');
        expect(params._where).toContain('пес');
    });
});
