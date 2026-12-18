import { normalize } from './collection.js';
import type { NewBreed } from './types/breed.js';
import type { ValidationContext, Validator } from './types/validation.js';

export function validateTitleUnique(value: string, context: ValidationContext): string {
    const needle = normalize(value);
    const duplicate = context.items.some(
        (item) => item.id !== context.currentId && normalize(item.title) === needle
    );
    return duplicate ? 'Порода з такою назвою вже є в каталозі' : '';
}

export function validateNotInFuture(value: string, context: ValidationContext): string {
    if (!value) return '';
    return value > context.today
        ? 'Дата додавання не може бути в майбутньому'
        : '';
}

export function validateTrimmedLength(min: number): Validator {
    return (value) => {
        const trimmed = value.trim();
        if (trimmed.length === 0) return 'Поле не може складатися лише з пробілів';
        if (trimmed.length < min) {
            return `Введіть щонайменше ${min} символів без урахування пробілів`;
        }
        return '';
    };
}

export function validateLifespanRange(_value: string, context: ValidationContext): string {
    const min = Number(context.lifespanMin);
    const max = Number(context.lifespanMax);
    if (!min || !max) return '';
    return min > max
        ? 'Мінімальна тривалість життя не може бути більшою за максимальну'
        : '';
}

export function validateConsultDate(value: string, context: ValidationContext): string {
    if (!value) return '';
    const tomorrow = context.tomorrow ?? '';
    return tomorrow && value < tomorrow
        ? 'Дата консультації має бути не раніше завтрашнього дня'
        : '';
}

export const RULES = {
    title: [validateTrimmedLength(2), validateTitleUnique],
    description: [validateTrimmedLength(10)],
    addedAt: [validateNotInFuture],
} satisfies Partial<Record<keyof NewBreed, readonly Validator[]>>;