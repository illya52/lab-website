import { DEFAULT_QUERY } from './types/catalog-query.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { normalize } from './collection.js';
const SORT_PARAMS = {
    'title-asc': 'title',
    'weight-asc': 'weight',
    'weight-desc': '-weight',
    'lifespan-desc': '-lifespan',
    'date-desc': '-addedAt',
};
function toSortKey(value) {
    if (isSortKey(value))
        return value;
    return DEFAULT_QUERY.sort;
}
export function parsePage(raw) {
    if (raw === null)
        return 1;
    const n = Number(raw);
    return Number.isInteger(n) && n >= 1 ? n : 1;
}
export function readCatalogQuery(params) {
    const category = params.get('category') ?? '';
    const sort = params.get('sort') ?? '';
    return {
        query: params.get('q') ?? DEFAULT_QUERY.query,
        category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
        sort: toSortKey(sort),
        page: parsePage(params.get('page')),
    };
}
export function writeCatalogQuery(query) {
    const params = new URLSearchParams();
    if (query.query !== '')
        params.set('q', query.query);
    if (query.category !== DEFAULT_QUERY.category)
        params.set('category', query.category);
    if (query.sort !== DEFAULT_QUERY.sort)
        params.set('sort', query.sort);
    if (query.page !== DEFAULT_QUERY.page)
        params.set('page', String(query.page));
    const s = params.toString();
    return s === '' ? '' : `?${s}`;
}
export function buildWhere(query) {
    const where = {};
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
export function buildCatalogParams(query, perPage) {
    const params = {
        _sort: SORT_PARAMS[toSortKey(query.sort)],
        _page: String(query.page),
        _per_page: String(perPage),
    };
    const where = buildWhere(query);
    if (where !== null)
        params._where = JSON.stringify(where);
    return params;
}
//# sourceMappingURL=catalog-query.js.map