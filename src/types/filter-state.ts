import type { SizeGroup } from './breed.js';

export const SORT_KEYS = [
    'title-asc',
    'weight-asc',
    'weight-desc',
    'lifespan-desc',
    'date-desc',
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
    query: string;
    category: SizeGroup | 'all';
    sort: SortKey;
}

export const DEFAULT_STATE: FilterState = {
    query: '',
    category: 'all',
    sort: 'title-asc',
};
