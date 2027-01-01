import type { Breed, SizeGroup } from './types/breed.js';
import type { FilterState, SortKey } from './types/filter-state.js';

const collator = new Intl.Collator('uk-UA');

export type Comparator<T> = (a: T, b: T) => number;

export function normalize(text: string): string {
    return text.trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(item: Breed, query: string): boolean {
    const needle = normalize(query);
    if (needle === '') return true;
    return normalize(item.title).includes(needle) || normalize(item.description).includes(needle);
}

export function filterByQuery(items: readonly Breed[], query: string): Breed[] {
    return items.filter((item) => matchesQuery(item, query));
}

export function filterByCategory(items: readonly Breed[], category: SizeGroup | 'all'): Breed[] {
    if (category === 'all') return [...items];
    return items.filter((item) => item.category === category);
}

export function compareByTitle(a: Breed, b: Breed): number {
    return collator.compare(a.title, b.title);
}

export function compareByWeightAsc(a: Breed, b: Breed): number {
    return a.weight - b.weight;
}

export function compareByLifespanDesc(a: Breed, b: Breed): number {
    return b.lifespan - a.lifespan;
}

export function compareByDateDesc(a: Breed, b: Breed): number {
    return b.addedAt.localeCompare(a.addedAt);
}

const COMPARATORS = {
    'title-asc': compareByTitle,
    'weight-asc': compareByWeightAsc,
    'weight-desc': (a: Breed, b: Breed) => compareByWeightAsc(b, a),
    'lifespan-desc': compareByLifespanDesc,
    'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<Breed>>;

export function getComparator(sortKey: SortKey): Comparator<Breed> {
    return COMPARATORS[sortKey];
}

export function applyFilters(items: readonly Breed[], state: FilterState): Breed[] {
    return filterByCategory(filterByQuery(items, state.query), state.category).toSorted(
        getComparator(state.sort),
    );
}

export function calculateStats(items: readonly Breed[]): {
    count: number;
    average: number | null;
    min: number | null;
    max: number | null;
    hypo: number;
} {
    const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, hypo: 0 };
    const acc = items.reduce(
        (result, item) => ({
            count: result.count + 1,
            total: result.total + item.weight,
            min: Math.min(result.min, item.weight),
            max: Math.max(result.max, item.weight),
            hypo: result.hypo + (item.hypoallergenic ? 1 : 0),
        }),
        initial,
    );

    return {
        count: acc.count,
        average: acc.count === 0 ? null : acc.total / acc.count,
        min: acc.count === 0 ? null : acc.min,
        max: acc.count === 0 ? null : acc.max,
        hypo: acc.hypo,
    };
}

function createEmptyCounts(): Record<SizeGroup, number> {
    return { Мала: 0, Середня: 0, Велика: 0, Гігантська: 0 };
}

export function countByCategory(items: readonly Breed[]): Record<SizeGroup, number> {
    const counts = createEmptyCounts();
    for (const item of items) {
        counts[item.category] += 1;
    }
    return counts;
}

export function findById<T extends { id: string }>(items: readonly T[], id: string): T | undefined {
    return items.find((item) => item.id === id);
}

export type LookupResult =
    { status: 'found'; item: Breed } | { status: 'not-found'; id: string | null };

export function lookupItem(items: readonly Breed[], id: string | null): LookupResult {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined ? { status: 'not-found', id } : { status: 'found', item };
}
