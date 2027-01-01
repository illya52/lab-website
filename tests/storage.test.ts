import { describe, expect, it, vi } from 'vitest';
import {
    COMPARE_KEY,
    FAVORITES_KEY,
    THEME_KEY,
    getStorage,
    loadCompare,
    loadFavorites,
    loadTheme,
    parseCompare,
    parseFavorites,
    parseTheme,
    readItem,
    saveCompare,
    saveFavorites,
    saveTheme,
    serializeFavorites,
    toggleCompare,
    toggleFavorite,
} from '../src/storage.js';

describe('parseFavorites', () => {
    it.each([
        ['null', null],
        ['некоректний JSON', '{broken'],
        ['не масив', '{"a":1}'],
        ['масив не рядків', '[1,2]'],
    ])('повертає порожню множину: %s', (_label, text) => {
        expect(parseFavorites(text).size).toBe(0);
    });

    it('читає масив рядків без повторів', () => {
        expect([...parseFavorites('["a","b","a"]')]).toEqual(['a', 'b']);
    });

    it('серіалізує ідентифікатори впорядкованими', () => {
        expect(serializeFavorites(new Set(['poodle', 'beagle']))).toBe('["beagle","poodle"]');
    });
});

describe('parseCompare', () => {
    it.each([
        ['понад три породи', '["a","b","c","d"]'],
        ['повтори', '["a","a"]'],
        ['не масив', '"a"'],
    ])('відкидає пошкоджені дані: %s', (_label, text) => {
        expect(parseCompare(text)).toEqual([]);
    });

    it('зберігає порядок додавання', () => {
        expect(parseCompare('["c","a"]')).toEqual(['c', 'a']);
    });
});

describe('parseTheme', () => {
    it.each([
        ['light', 'light'],
        ['dark', 'dark'],
        ['system', 'system'],
        ['purple', 'system'],
        [null, 'system'],
    ])('значення %s дає тему %s', (text, theme) => {
        expect(parseTheme(text)).toBe(theme);
    });
});

describe('зміна вибору', () => {
    it('toggleFavorite не змінює вхідну множину', () => {
        const source = new Set(['a']);
        expect([...toggleFavorite(source, 'b')]).toEqual(['a', 'b']);
        expect(toggleFavorite(source, 'a').size).toBe(0);
        expect([...source]).toEqual(['a']);
    });

    it('toggleCompare відхиляє четверту породу', () => {
        expect(toggleCompare(['a', 'b', 'c'], 'd')).toEqual({
            ids: ['a', 'b', 'c'],
            rejected: true,
        });
    });

    it('toggleCompare прибирає вже вибрану породу', () => {
        expect(toggleCompare(['a', 'b', 'c'], 'b').ids).toEqual(['a', 'c']);
    });
});

describe('звернення до сховища', () => {
    it('зберігає й читає вибране, порівняння та тему', () => {
        expect(saveFavorites(localStorage, new Set(['a']))).toBe(true);
        saveCompare(localStorage, ['b']);
        saveTheme(localStorage, 'dark');
        expect([...loadFavorites(localStorage)]).toEqual(['a']);
        expect(loadCompare(localStorage)).toEqual(['b']);
        expect(loadTheme(localStorage)).toBe('dark');
        expect(localStorage.getItem(FAVORITES_KEY)).toBe('["a"]');
        expect(localStorage.getItem(COMPARE_KEY)).toBe('["b"]');
        expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    });

    it('повертає false, якщо сховище переповнене', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('повно', 'QuotaExceededError');
        });
        expect(saveFavorites(localStorage, new Set(['a']))).toBe(false);
    });

    it('повертає null, якщо читання кидає виняток', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new DOMException('заборонено', 'SecurityError');
        });
        expect(readItem(localStorage, 'x')).toBeNull();
    });

    it('працює, коли недоступний сам window.localStorage', () => {
        const storage = getStorage(() => {
            throw new DOMException('заборонено', 'SecurityError');
        });
        expect(loadFavorites(storage).size).toBe(0);
        expect(saveTheme(storage, 'light')).toBe(false);
    });
});
