import { pluralize } from './format.js';
import {
    COMPARE_KEY,
    COMPARE_LIMIT,
    FAVORITES_KEY,
    loadCompare,
    loadFavorites,
    saveCompare,
    saveFavorites,
    toggleCompare,
    toggleFavorite,
} from './storage.js';

export const SAVE_FAILED = 'Не вдалося зберегти вибір: він зникне після перезавантаження.';
export const COMPARE_FULL = `Порівнювати можна не більше ${COMPARE_LIMIT} порід.`;

export function formatFavorites(count: number): string {
    const word = pluralize(count, { one: 'порода', few: 'породи', many: 'порід', other: 'породи' });
    return `У вибраному: ${count} ${word}`;
}

export function formatCompare(count: number): string {
    return `У порівнянні: ${count} з ${COMPARE_LIMIT}`;
}

export function applyPressed(
    root: ParentNode,
    favorites: ReadonlySet<string>,
    compare: readonly string[],
): void {
    for (const button of root.querySelectorAll<HTMLButtonElement>('button[data-action][data-id]')) {
        const id = button.dataset.id ?? '';
        if (button.dataset.action === 'favorite') {
            button.setAttribute('aria-pressed', String(favorites.has(id)));
        }
        if (button.dataset.action === 'compare') {
            button.setAttribute('aria-pressed', String(compare.includes(id)));
        }
    }
}

export interface SelectionElements {
    root: ParentNode;
    favoritesCounter: HTMLElement;
    compareCounter: HTMLElement;
    status: HTMLElement;
}

export interface Selection {
    toggleFavorite(id: string): void;
    toggleCompare(id: string): void;
    refresh(): void;
    compareIds(): readonly string[];
    onChange(listener: () => void): void;
    handleStorage(key: string | null): void;
}

export function createSelection(elements: SelectionElements, storage: Storage): Selection {
    let favorites = loadFavorites(storage);
    let compare = loadCompare(storage);
    const listeners: (() => void)[] = [];

    const refresh = (): void => {
        applyPressed(elements.root, favorites, compare);
        elements.favoritesCounter.textContent = formatFavorites(favorites.size);
        elements.compareCounter.textContent = formatCompare(compare.length);
    };

    const commit = (saved: boolean): void => {
        elements.status.textContent = saved ? '' : SAVE_FAILED;
        refresh();
        for (const listener of listeners) listener();
    };

    return {
        toggleFavorite(id) {
            favorites = toggleFavorite(favorites, id);
            commit(saveFavorites(storage, favorites));
        },
        toggleCompare(id) {
            const result = toggleCompare(compare, id);
            if (result.rejected) {
                elements.status.textContent = COMPARE_FULL;
                return;
            }
            compare = result.ids;
            commit(saveCompare(storage, compare));
        },
        refresh,
        compareIds: () => compare,
        onChange(listener) {
            listeners.push(listener);
        },
        // key === null означає, що інша вкладка очистила все сховище
        handleStorage(key) {
            if (key !== null && key !== FAVORITES_KEY && key !== COMPARE_KEY) return;
            favorites = loadFavorites(storage);
            compare = loadCompare(storage);
            refresh();
            for (const listener of listeners) listener();
        },
    };
}
