import type { CatalogQuery } from './types/catalog-query.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import type { SortKey } from './types/filter-state.js';
import { normalize } from './collection.js';

const SORT_PARAMS: Record<SortKey, string> = {
    'title-asc': 'title',
    'weight-asc': 'weight',
    'weight-desc': '-weight',
    'lifespan-desc': '-lifespan',
    'date-desc': '-addedAt',
};

function toSortKey(value: string): SortKey {
    if (isSortKey(value)) return value;
    return DEFAULT_QUERY.sort;
}

export function parsePage(raw: string | null): number {
    if (raw === null) return 1;
    const n = Number(raw);
    return Number.isInteger(n) && n >= 1 ? n : 1;
}

export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
    const category = params.get('category') ?? '';
    const sort = params.get('sort') ?? '';
    return {
        query: params.get('q') ?? DEFAULT_QUERY.query,
        category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
        sort: toSortKey(sort),
        page: parsePage(params.get('page')),
    };
}

export function writeCatalogQuery(query: CatalogQuery): string {
    const params = new URLSearchParams();
    if (query.query !== '') params.set('q', query.query);
    if (query.category !== DEFAULT_QUERY.category) params.set('category', query.category);
    if (query.sort !== DEFAULT_QUERY.sort) params.set('sort', query.sort);
    if (query.page !== DEFAULT_QUERY.page) params.set('page', String(query.page));
    const s = params.toString();
    return s === '' ? '' : `?${s}`;
}

export function buildWhere(query: CatalogQuery): Record<string, unknown> | null {
    const where: Record<string, unknown> = {};
    if (query.category !== 'all') {
        where.category = { eq: query.category };
    }
    const needle = normalize(query.query);
    if (needle !== '') {
        where.or = [
            { title: { contains: needle } },
            { description: { contains: needle } },
        ];
    }
    return Object.keys(where).length === 0 ? null : where;
}

export function buildCatalogParams(
    query: CatalogQuery,
    perPage: number,
): Record<string, string> {
    const params: Record<string, string> = {
        _sort: SORT_PARAMS[toSortKey(query.sort)],
        _page: String(query.page),
        _per_page: String(perPage),
    };
    const where = buildWhere(query);
    if (where !== null) params._where = JSON.stringify(where);
    return params;
} 