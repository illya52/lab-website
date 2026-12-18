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

function main(): void {
    checkCollection();
    checkFormat();
    checkValidators();
}

main();