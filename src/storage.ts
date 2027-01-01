export const FAVORITES_KEY = 'dog-catalog:favorites:v1';
export const COMPARE_KEY = 'dog-catalog:compare:v1';
export const THEME_KEY = 'dog-catalog:theme:v1';
export const COMPARE_LIMIT = 3;

export const THEMES = ['system', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function parseStringArray(text: string | null): string[] {
    if (text === null) return [];
    try {
        const data: unknown = JSON.parse(text);
        return isStringArray(data) ? data : [];
    } catch {
        return [];
    }
}

export function parseFavorites(text: string | null): ReadonlySet<string> {
    return new Set(parseStringArray(text));
}

export function serializeFavorites(ids: ReadonlySet<string>): string {
    return JSON.stringify([...ids].toSorted());
}

// список порівняння: без повторів і не довший за ліміт, інакше вважаємо дані пошкодженими
export function parseCompare(text: string | null): readonly string[] {
    const ids = parseStringArray(text);
    const isValid = ids.length <= COMPARE_LIMIT && new Set(ids).size === ids.length;
    return isValid ? ids : [];
}

export function serializeCompare(ids: readonly string[]): string {
    return JSON.stringify(ids);
}

export function parseTheme(text: string | null): Theme {
    return THEMES.find((theme) => theme === text) ?? 'system';
}

export function toggleFavorite(ids: ReadonlySet<string>, id: string): ReadonlySet<string> {
    const next = new Set(ids);
    if (!next.delete(id)) next.add(id);
    return next;
}

export function toggleCompare(
    ids: readonly string[],
    id: string,
): { ids: readonly string[]; rejected: boolean } {
    if (ids.includes(id)) return { ids: ids.filter((other) => other !== id), rejected: false };
    if (ids.length >= COMPARE_LIMIT) return { ids, rejected: true };
    return { ids: [...ids, id], rejected: false };
}

function throwBlocked(): never {
    throw new DOMException('Сховище недоступне', 'SecurityError');
}

const blockedStorage: Storage = {
    length: 0,
    clear: throwBlocked,
    getItem: throwBlocked,
    key: throwBlocked,
    removeItem: throwBlocked,
    setItem: throwBlocked,
};

// саме звернення до window.localStorage кидає SecurityError, якщо збереження заборонено
export function getStorage(source: () => Storage = () => window.localStorage): Storage {
    try {
        return source();
    } catch {
        return blockedStorage;
    }
}

export function readItem(storage: Storage, key: string): string | null {
    try {
        return storage.getItem(key);
    } catch {
        return null;
    }
}

export function writeItem(storage: Storage, key: string, value: string): boolean {
    try {
        storage.setItem(key, value);
        return true;
    } catch {
        return false;
    }
}

export function loadFavorites(storage: Storage): ReadonlySet<string> {
    return parseFavorites(readItem(storage, FAVORITES_KEY));
}

export function saveFavorites(storage: Storage, ids: ReadonlySet<string>): boolean {
    return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}

export function loadCompare(storage: Storage): readonly string[] {
    return parseCompare(readItem(storage, COMPARE_KEY));
}

export function saveCompare(storage: Storage, ids: readonly string[]): boolean {
    return writeItem(storage, COMPARE_KEY, serializeCompare(ids));
}

export function loadTheme(storage: Storage): Theme {
    return parseTheme(readItem(storage, THEME_KEY));
}

export function saveTheme(storage: Storage, theme: Theme): boolean {
    return writeItem(storage, THEME_KEY, theme);
}
