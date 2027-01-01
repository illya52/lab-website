const collator = new Intl.Collator('uk-UA');
export function normalize(text) {
    return text.trim().toLocaleLowerCase('uk-UA');
}
export function matchesQuery(item, query) {
    const needle = normalize(query);
    if (needle === '')
        return true;
    return normalize(item.title).includes(needle)
        || normalize(item.description).includes(needle);
}
export function filterByQuery(items, query) {
    return items.filter((item) => matchesQuery(item, query));
}
export function filterByCategory(items, category) {
    if (category === 'all')
        return [...items];
    return items.filter((item) => item.category === category);
}
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByWeightAsc(a, b) {
    return a.weight - b.weight;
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
    'weight-desc': (a, b) => compareByWeightAsc(b, a),
    'lifespan-desc': compareByLifespanDesc,
    'date-desc': compareByDateDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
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
function createEmptyCounts() {
    return { 'Мала': 0, 'Середня': 0, 'Велика': 0, 'Гігантська': 0 };
}
export function countByCategory(items) {
    const counts = createEmptyCounts();
    for (const item of items) {
        counts[item.category] += 1;
    }
    return counts;
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupItem(items, id) {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
//# sourceMappingURL=collection.js.map