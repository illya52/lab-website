import { beforeEach, describe, expect, it } from 'vitest';
import { requireElement } from '../src/dom.js';
import { THEME_KEY } from '../src/storage.js';
import { initTheme } from '../src/theme.js';

describe('initTheme', () => {
    beforeEach(() => {
        delete document.documentElement.dataset.theme;
        document.body.innerHTML = `<fieldset>
            <input type="radio" name="theme" value="system">
            <input type="radio" name="theme" value="light">
            <input type="radio" name="theme" value="dark"></fieldset><p></p>`;
    });

    const start = (): ((key: string | null) => void) =>
        initTheme(
            requireElement('fieldset', HTMLFieldSetElement),
            requireElement('p', HTMLParagraphElement),
            localStorage,
        );
    const radio = (value: string): HTMLInputElement =>
        requireElement(`[value="${value}"]`, HTMLInputElement);

    it('застосовує збережену тему', () => {
        localStorage.setItem(THEME_KEY, 'dark');
        start();
        expect(document.documentElement.dataset.theme).toBe('dark');
        expect(radio('dark').checked).toBe(true);
    });

    it('зберігає вибір і прибирає атрибут для системної теми', () => {
        start();
        radio('light').click();
        expect(localStorage.getItem(THEME_KEY)).toBe('light');
        radio('system').click();
        expect(document.documentElement.dataset.theme).toBeUndefined();
    });

    it('оновлюється після зміни в іншій вкладці', () => {
        const sync = start();
        localStorage.setItem(THEME_KEY, 'light');
        sync(THEME_KEY);
        expect(document.documentElement.dataset.theme).toBe('light');
    });
});
