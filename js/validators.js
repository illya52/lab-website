import { normalize } from './collection.js';

export function validateTitleUnique(value, context) {
    const needle = normalize(value);
    const duplicate = context.items.some(
        (item) => item.id !== context.currentId && normalize(item.title) === needle
    );
    return duplicate ? 'Порода з такою назвою вже є в каталозі' : '';
}

export function validateNotInFuture(value, context) {
    if (!value) return '';
    return value > context.today
        ? 'Дата додавання не може бути в майбутньому'
        : '';
}

export function validateTrimmedMin(value, context, min) {
    const trimmed = String(value).trim();
    if (trimmed.length === 0) return 'Поле не може складатися лише з пробілів';
    if (min && trimmed.length < min) {
        return `Введіть щонайменше ${min} символів без урахування пробілів`;
    }
    return '';
}

export function validateLifespanRange(value, context) {
    const min = Number(context.lifespanMin);
    const max = Number(context.lifespanMax);
    if (!min || !max) return '';
    return min > max
        ? 'Мінімальна тривалість життя не може бути більшою за максимальну'
        : '';
}

export function validateConsultDate(value, context) {
    if (!value) return '';
    return value < context.tomorrow
        ? 'Дата консультації має бути не раніше завтрашнього дня'
        : '';
}

export const RULES = {
    title: [
        (v, c) => validateTrimmedMin(v, c, 2),
        validateTitleUnique,
    ],
    description: [
        (v, c) => validateTrimmedMin(v, c, 10),
    ],
    addedAt: [validateNotInFuture],
    lifespanMin: [validateLifespanRange],
    lifespanMax: [validateLifespanRange],
    consultDate: [validateConsultDate],
};