const collator = new Intl.Collator('uk-UA');

export function normalize(text) {
    return String(text).trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item, query) {
    const needle = normalize(query);
    if (needle === '') return true;
    return normalize(item.title).includes(needle)
        || normalize(item.description).includes(needle);
}

export function filterByQuery(items, query) {
    return items.filter((item) => matchesQuery(item, query));
}

export function filterByCategory(items, category) {
    if (category === 'all' || category === '') return items;
    return items.filter((item) => item.category === category);
}

export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}

export function compareByWeightAsc(a, b) {
    return a.weight - b.weight;
}

export function compareByWeightDesc(a, b) {
    return b.weight - a.weight;
}

export function compareByLifespanDesc(a, b) {
    return b.lifespan - a.lifespan;
}

export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}

const COMPARATORS = {
    'title-asc': compareByTitle,
    'weight-asc': compareByWeightAsc,
    'weight-desc': compareByWeightDesc,
    'lifespan-desc': compareByLifespanDesc,
    'date-desc': compareByDateDesc,
};

export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}

export function applyFilters(items, state) {
    return filterByCategory(filterByQuery(items, state.query), state.category)
        .toSorted(getComparator(state.sort));
}

export function calculateStats(items) {
    const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, hypo: 0 };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        total: result.total + item.weight,
        min: Math.min(result.min, item.weight),
        max: Math.max(result.max, item.weight),
        hypo: result.hypo + (item.hypoallergenic ? 1 : 0),
    }), initial);

    return {
        count: acc.count,
        average: acc.count === 0 ? null : acc.total / acc.count,
        min: acc.count === 0 ? null : acc.min,
        max: acc.count === 0 ? null : acc.max,
        hypo: acc.hypo,
    };
}

export function countByCategory(items) {
    return items.reduce((acc, item) => {
        acc[item.category] = (acc[item.category] || 0) + 1;
        return acc;
    }, {});
}