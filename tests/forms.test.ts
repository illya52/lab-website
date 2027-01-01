import { describe, expect, it } from 'vitest';
import { requireElement } from '../src/dom.js';
import { readFilterState } from '../src/filters.js';
import { fillForm, formDataToItem } from '../src/form-data.js';
import { renderErrorSummary, validateForm } from '../src/form-validation.js';
import { normalizeSpaces, parseOptionalNumber } from '../src/form-values.js';
import { categoryLabel, formatDate, formatPrice } from '../src/format.js';
import { diffItem, isEmptyPatch } from '../src/item-diff.js';
import { describeError, toListState } from '../src/load-state.js';
import { HttpError, NetworkError, NotFoundError, ParseError } from '../src/errors.js';
import { readNotice } from '../src/notice.js';
import { BREEDS, makeBreed } from './fixtures.js';

function breedForm(): HTMLFormElement {
    const form = document.createElement('form');
    form.innerHTML = `
        <input id="t" name="title" required>
        <p id="t-error"></p>
        <select name="category"><option>Мала</option><option>Середня</option></select>
        <input name="weight"><input name="lifespan"><input name="addedAt">
        <textarea name="description"></textarea>
        <input type="checkbox" name="inStock"><input type="checkbox" name="hypoallergenic">`;
    return form;
}

describe('дані форми', () => {
    it('заповнює форму й читає з неї ту саму породу', () => {
        const form = breedForm();
        fillForm(form, makeBreed());
        expect(formDataToItem(new FormData(form))).toMatchObject({
            ok: true,
            item: { title: 'Бігль', weight: 12, inStock: true },
        });
    });

    it.each(['weight', 'lifespan'])('вказує на порожнє поле %s', (field) => {
        const form = breedForm();
        fillForm(form, makeBreed());
        requireElement(`[name="${field}"]`, HTMLInputElement, form).value = '';
        expect(formDataToItem(new FormData(form))).toEqual({ ok: false, field });
    });

    it('відхиляє невідому групу', () => {
        expect(formDataToItem(new FormData())).toEqual({ ok: false, field: 'category' });
    });

    it('показує помилки обов’язкових полів і зведення', () => {
        const form = breedForm();
        const errors = validateForm(form, { items: BREEDS, currentId: null, today: '2026-10-10' });
        const summary = document.createElement('div');
        renderErrorSummary(summary, errors);
        expect(errors.length).toBeGreaterThan(0);
        expect(summary.querySelectorAll('li')).toHaveLength(errors.length);
    });

    it('нормалізує пробіли й числа', () => {
        expect(normalizeSpaces('  a   b ')).toBe('a b');
        expect(parseOptionalNumber('x')).toBeNull();
    });

    it('читає фільтри з типовими значеннями', () => {
        expect(readFilterState(new FormData())).toMatchObject({
            category: 'all',
            sort: 'title-asc',
        });
    });
});

describe('допоміжні функції даних', () => {
    it('різниця містить лише змінені поля', () => {
        expect(diffItem(makeBreed(), makeBreed({ weight: 13 }))).toEqual({ weight: 13 });
        expect(isEmptyPatch(diffItem(makeBreed(), makeBreed()))).toBe(true);
    });

    const errorCases: [Error, boolean][] = [
        [new NotFoundError('x'), false],
        [new NetworkError(), true],
        [new DOMException('', 'TimeoutError'), true],
        [new HttpError(503, '/'), true],
        [new ParseError(), false],
        [new Error(), true],
    ];

    it.each(errorCases)('описує помилку %s', (error, canRetry) => {
        expect(describeError(error).canRetry).toBe(canRetry);
    });

    it('визначає стан списку', () => {
        expect(toListState([]).status).toBe('empty');
        expect(toListState(BREEDS).status).toBe('success');
    });

    it.each([
        ['Мала', 'Мала порода'],
        ['Середня', 'Середня порода'],
        ['Велика', 'Велика порода'],
        ['Гігантська', 'Гігантська порода'],
    ] as const)('підписує групу %s', (group, label) => {
        expect(categoryLabel(group)).toBe(label);
    });

    it('форматує дату й ціну українською', () => {
        expect(formatDate('2026-02-01')).toContain('лютого');
        expect(formatPrice(100)).toContain('100');
    });

    it('читає лише відоме повідомлення', () => {
        expect(readNotice(new URLSearchParams('notice=created'))).toBe('created');
        expect(readNotice(new URLSearchParams('notice=zzz'))).toBeNull();
    });
});
