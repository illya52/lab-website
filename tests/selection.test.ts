import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initActions } from '../src/actions.js';
import { requireElement } from '../src/dom.js';
import {
    COMPARE_FULL,
    SAVE_FAILED,
    createSelection,
    formatFavorites,
    type Selection,
} from '../src/selection.js';
import { FAVORITES_KEY } from '../src/storage.js';

function setup(): Selection {
    const buttons = ['a', 'b', 'c', 'd']
        .map(
            (id) =>
                `<button data-action="favorite" data-id="${id}"></button>` +
                `<button data-action="compare" data-id="${id}"></button>`,
        )
        .join('');
    document.body.innerHTML = `<i id="f"></i><i id="c"></i><p id="s"></p><div id="root">${buttons}</div>`;
    const selection = createSelection(
        {
            root: document,
            favoritesCounter: requireElement('#f', HTMLElement),
            compareCounter: requireElement('#c', HTMLElement),
            status: requireElement('#s', HTMLElement),
        },
        localStorage,
    );
    initActions(requireElement('#root', HTMLDivElement), selection);
    selection.refresh();
    return selection;
}

function click(action: string, id: string): HTMLButtonElement {
    const button = requireElement(`[data-action="${action}"][data-id="${id}"]`, HTMLButtonElement);
    button.click();
    return button;
}

const text = (selector: string): string | null => requireElement(selector, HTMLElement).textContent;

describe('вибране й порівняння на сторінці', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it.each([
        [0, '0 порід'],
        [1, '1 порода'],
        [3, '3 породи'],
        [11, '11 порід'],
    ])('узгоджує слово з числом %i', (count, expected) => {
        expect(formatFavorites(count)).toContain(expected);
    });

    it('показує збережену кількість одразу після завантаження', () => {
        localStorage.setItem(FAVORITES_KEY, '["a","b"]');
        setup();
        expect(text('#f')).toBe('У вибраному: 2 породи');
    });

    it('клік зберігає вибране й позначає кнопку', () => {
        setup();
        const button = click('favorite', 'b');
        expect(button.getAttribute('aria-pressed')).toBe('true');
        expect(localStorage.getItem(FAVORITES_KEY)).toBe('["b"]');
    });

    it('не дає порівняти четверту породу', () => {
        const selection = setup();
        for (const id of ['a', 'b', 'c', 'd']) click('compare', id);
        expect(selection.compareIds()).toEqual(['a', 'b', 'c']);
        expect(text('#s')).toBe(COMPARE_FULL);
    });

    it('оновлюється після зміни в іншій вкладці', () => {
        const selection = setup();
        const listener = vi.fn();
        selection.onChange(listener);
        localStorage.setItem(FAVORITES_KEY, '["c"]');
        selection.handleStorage(FAVORITES_KEY);
        expect(text('#f')).toContain('1 порода');
        expect(listener).toHaveBeenCalledOnce();
    });

    it('ігнорує ключі інших проєктів', () => {
        const selection = setup();
        localStorage.setItem(FAVORITES_KEY, '["c"]');
        selection.handleStorage('portfolio:theme');
        expect(text('#f')).toContain('0 порід');
    });

    it('повідомляє, що вибір не збережено', () => {
        setup();
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('повно', 'QuotaExceededError');
        });
        click('favorite', 'a');
        expect(text('#s')).toBe(SAVE_FAILED);
    });

    it('кнопка опису показує й ховає прихований блок', () => {
        setup();
        const root = requireElement('#root', HTMLDivElement);
        root.insertAdjacentHTML(
            'beforeend',
            '<button data-action="toggle-description" aria-controls="d" aria-expanded="false"></button><p id="d" hidden></p>',
        );
        requireElement('[data-action="toggle-description"]', HTMLButtonElement).click();
        expect(requireElement('#d', HTMLParagraphElement).hidden).toBe(false);
    });
});
