import { SIZE_GROUPS } from './types/breed.js';
import type { SizeGroup } from './types/breed.js';
import { SORT_KEYS } from './types/filter-state.js';
import type { SortKey } from './types/filter-state.js';

export const CATEGORIES = SIZE_GROUPS;
export type Category = SizeGroup;

export function isCategory(value: string): value is SizeGroup {
    return SIZE_GROUPS.some((g) => g === value);
}

export function isCategoryFilter(value: string): value is SizeGroup | 'all' {
    return value === 'all' || isCategory(value);
}

export function isSortKey(value: string): value is SortKey {
    return SORT_KEYS.some((key) => key === value);
}

export const CARD_ACTIONS = ['favorite', 'compare', 'toggle-description'] as const;
export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCardAction(value: string | undefined): value is CardAction {
    return CARD_ACTIONS.some((action) => action === value);
}
