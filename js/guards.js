import { SIZE_GROUPS } from './types/breed.js';
import { SORT_KEYS } from './types/filter-state.js';
export const CATEGORIES = SIZE_GROUPS;
export function isCategory(value) {
    return SIZE_GROUPS.some((g) => g === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isCategory(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
export const CARD_ACTIONS = ['favorite', 'toggle-description'];
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
//# sourceMappingURL=guards.js.map