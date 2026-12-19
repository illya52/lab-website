import { dogs } from './data.js';
import {
    filterByQuery,
    calculateStats,
    countByCategory,
    lookupItem,
} from './collection.js';
import { pluralize, categoryLabel } from './format.js';
import { validateTitleUnique, validateNotInFuture } from './validators.js';
import type { ValidationContext } from './types/validation.js';
import { isCategory, isCategoryFilter, isSortKey, isCardAction } from './guards.js';
import { readFilterState } from './filters.js';
import { parseOptionalNumber, readText } from './form-values.js';
import { formDataToItem } from './form-data.js';

function buildFormData(entries: Record<string, string>): FormData {
    const fd = new FormData();
    for (const [key, value] of Object.entries(entries)) {
        fd.set(key, value);
    }
    return fd;
}

function checkCollection(): void {
    console.assert(filterByQuery(dogs, 'ЛАБРАДОР').length === 1, 'Пошук нечутливий до регістру');
    console.assert(filterByQuery(dogs, '  лабрадор  ').length === 1, 'Пошук ігнорує пробіли');
    console.assert(filterByQuery(dogs, '').length === dogs.length, 'Порожній запит — усі');
    console.assert(filterByQuery(dogs, 'невідомо').length === 0, 'Невідомий запит — 0');

    const statsEmpty = calculateStats([]);
    console.assert(
        statsEmpty.average === null && statsEmpty.min === null,
        'Порожня статистика — null замість NaN'
    );

    const byCat = countByCategory(dogs);
    console.assert(byCat['Гігантська'] === 1, 'Гігантська — 1');
    console.assert(byCat['Мала'] === 5, 'Мала — 5');

    console.assert(lookupItem(dogs, 'labrador').status === 'found', 'lookup: знайдено');
    console.assert(lookupItem(dogs, 'unknown').status === 'not-found', 'lookup: не знайдено');
    console.assert(lookupItem(dogs, null).status === 'not-found', 'lookup: null');
}

function checkFormat(): void {
    const forms = { one: 'порода', few: 'породи', many: 'порід', other: 'породи' };
    console.assert(pluralize(1, forms) === 'порода', 'pluralize 1');
    console.assert(pluralize(2, forms) === 'породи', 'pluralize 2');
    console.assert(pluralize(5, forms) === 'порід', 'pluralize 5');
    console.assert(pluralize(11, forms) === 'порід', 'pluralize 11');
    console.assert(pluralize(21, forms) === 'порода', 'pluralize 21');
    console.assert(pluralize(1.5, forms) === 'породи', 'pluralize 1.5');

    console.assert(categoryLabel('Мала') === 'Мала порода', 'categoryLabel Мала');
    console.assert(categoryLabel('Гігантська') === 'Гігантська порода', 'categoryLabel Гігантська');
}

function checkValidators(): void {
    const ctx: ValidationContext = {
        items: dogs,
        currentId: null,
        today: '2026-12-17',
    };

    console.assert(validateTitleUnique('Лабрадор-ретривер', ctx) !== '', 'Дублікат — помилка');
    console.assert(
        validateTitleUnique('  лабрадор-ретривер  ', ctx) !== '',
        'Дублікат з пробілами/регістром'
    );
    console.assert(validateTitleUnique('Унікальна', ctx) === '', 'Унікальна назва — ок');
    console.assert(
        validateTitleUnique('Лабрадор-ретривер', { ...ctx, currentId: 'labrador' }) === '',
        'Редагування себе — ок'
    );
    console.assert(validateNotInFuture('2026-12-17', ctx) === '', 'Сьогодні — ок');
    console.assert(validateNotInFuture('2026-12-18', ctx) !== '', 'Завтра — помилка');
}

function checkGuards(): void {
    console.assert(isCategory('Мала') === true, 'isCategory: Мала — true');
    console.assert(isCategory('мала') === false, 'isCategory: мала (інший регістр) — false');
    console.assert(isCategory('') === false, 'isCategory: порожній рядок — false');

    console.assert(isCategoryFilter('all') === true, 'isCategoryFilter: all — true');
    console.assert(isCategoryFilter('Середня') === true, 'isCategoryFilter: Середня — true');
    console.assert(isCategoryFilter('exotic') === false, 'isCategoryFilter: exotic — false');

    console.assert(isSortKey('title-asc') === true, 'isSortKey: title-asc — true');
    console.assert(isSortKey('unknown') === false, 'isSortKey: unknown — false');

    console.assert(isCardAction('favorite') === true, 'isCardAction: favorite — true');
    console.assert(isCardAction('toggle-description') === true, 'isCardAction: toggle-description — true');
    console.assert(isCardAction(undefined) === false, 'isCardAction: undefined — false');
    console.assert(isCardAction('hack') === false, 'isCardAction: hack — false');
}

function checkFormValues(): void {
    console.assert(parseOptionalNumber('') === null, 'parseOptionalNumber: порожній — null');
    console.assert(parseOptionalNumber('   ') === null, 'parseOptionalNumber: пробіли — null');
    console.assert(parseOptionalNumber('abc') === null, 'parseOptionalNumber: не число — null');
    console.assert(parseOptionalNumber('12.5') === 12.5, 'parseOptionalNumber: 12.5 — 12.5');
    console.assert(parseOptionalNumber(' 30 ') === 30, 'parseOptionalNumber: " 30 " — 30');

    const fd = buildFormData({ query: '  лаб  ', category: 'unknown', sort: 'unknown' });
    console.assert(readText(fd, 'query') === '  лаб  ', 'readText: повертає рядок як є');
    console.assert(readText(fd, 'missing') === '', 'readText: відсутнє поле — порожній рядок');
}

function checkFilterState(): void {
    const fake = buildFormData({ query: 'лаб', category: 'juice', sort: 'bad-key' });
    const state = readFilterState(fake);
    console.assert(state.query === 'лаб', 'readFilterState: query збережено');
    console.assert(state.category === 'all', 'readFilterState: підроблена категорія → all');
    console.assert(state.sort === 'title-asc', 'readFilterState: підроблений sort → title-asc');

    const emptyState = readFilterState(buildFormData({}));
    console.assert(emptyState.category === 'all', 'readFilterState: порожній FormData — category all');
    console.assert(emptyState.sort === 'title-asc', 'readFilterState: порожній FormData — sort title-asc');
}

function checkFormDataToItem(): void {
    const good = buildFormData({
        title: '  Нова   порода  ',
        category: 'Мала',
        weight: '7.5',
        lifespan: '12',
        addedAt: '2026-12-01',
        description: '  Це   опис  ',
    });
    const result = formDataToItem(good);
    if (result.ok) {
        console.assert(result.item.title === 'Нова порода', 'formDataToItem: нормалізація пробілів');
        console.assert(result.item.weight === 7.5, 'formDataToItem: weight число');
        console.assert(result.item.lifespan === 12, 'formDataToItem: lifespan число');
        console.assert(result.item.inStock === false, 'formDataToItem: невідмічений прапорець → false');
        console.assert(result.item.description === 'Це опис', 'formDataToItem: опис нормалізовано');
    } else {
        console.assert(false, 'formDataToItem: коректні дані мають повернути ok: true');
    }

    const badCategory = buildFormData({
        title: 'Нова',
        category: 'juice',
        weight: '10',
        lifespan: '12',
        addedAt: '2026-12-01',
        description: 'Опис',
    });
    const badResult = formDataToItem(badCategory);
    console.assert(!badResult.ok && badResult.field === 'category', 'formDataToItem: підроблена категорія → ok: false');
}

function main(): void {
    checkCollection();
    checkFormat();
    checkValidators();
    checkGuards();
    checkFormValues();
    checkFilterState();
    checkFormDataToItem();
}

main();