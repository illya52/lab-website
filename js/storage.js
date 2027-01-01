export const FAVORITES_KEY = 'dog-catalog:favorites:v1';
export const COMPARE_KEY = 'dog-catalog:compare:v1';
export const THEME_KEY = 'dog-catalog:theme:v1';
export const COMPARE_LIMIT = 3;
export const THEMES = ['system', 'light', 'dark'];
function isStringArray(value) {
    return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
function parseStringArray(text) {
    if (text === null)
        return [];
    try {
        const data = JSON.parse(text);
        return isStringArray(data) ? data : [];
    }
    catch {
        return [];
    }
}
export function parseFavorites(text) {
    return new Set(parseStringArray(text));
}
export function serializeFavorites(ids) {
    return JSON.stringify([...ids].toSorted());
}
// список порівняння: без повторів і не довший за ліміт, інакше вважаємо дані пошкодженими
export function parseCompare(text) {
    const ids = parseStringArray(text);
    const isValid = ids.length <= COMPARE_LIMIT && new Set(ids).size === ids.length;
    return isValid ? ids : [];
}
export function serializeCompare(ids) {
    return JSON.stringify(ids);
}
export function parseTheme(text) {
    return THEMES.find((theme) => theme === text) ?? 'system';
}
export function toggleFavorite(ids, id) {
    const next = new Set(ids);
    if (!next.delete(id))
        next.add(id);
    return next;
}
export function toggleCompare(ids, id) {
    if (ids.includes(id))
        return { ids: ids.filter((other) => other !== id), rejected: false };
    if (ids.length >= COMPARE_LIMIT)
        return { ids, rejected: true };
    return { ids: [...ids, id], rejected: false };
}
function throwBlocked() {
    throw new DOMException('Сховище недоступне', 'SecurityError');
}
const blockedStorage = {
    length: 0,
    clear: throwBlocked,
    getItem: throwBlocked,
    key: throwBlocked,
    removeItem: throwBlocked,
    setItem: throwBlocked,
};
// саме звернення до window.localStorage кидає SecurityError, якщо збереження заборонено
export function getStorage(source = () => window.localStorage) {
    try {
        return source();
    }
    catch {
        return blockedStorage;
    }
}
export function readItem(storage, key) {
    try {
        return storage.getItem(key);
    }
    catch {
        return null;
    }
}
export function writeItem(storage, key, value) {
    try {
        storage.setItem(key, value);
        return true;
    }
    catch {
        return false;
    }
}
export function loadFavorites(storage) {
    return parseFavorites(readItem(storage, FAVORITES_KEY));
}
export function saveFavorites(storage, ids) {
    return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}
export function loadCompare(storage) {
    return parseCompare(readItem(storage, COMPARE_KEY));
}
export function saveCompare(storage, ids) {
    return writeItem(storage, COMPARE_KEY, serializeCompare(ids));
}
export function loadTheme(storage) {
    return parseTheme(readItem(storage, THEME_KEY));
}
export function saveTheme(storage, theme) {
    return writeItem(storage, THEME_KEY, theme);
}
//# sourceMappingURL=storage.js.map