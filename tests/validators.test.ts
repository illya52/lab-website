import { describe, expect, it } from 'vitest';
import {
    validateConsultDate,
    validateLifespanRange,
    validateNotInFuture,
    validateTitleUnique,
    validateTrimmedLength,
} from '../src/validators.js';
import type { ValidationContext } from '../src/types/validation.js';
import { BREEDS } from './fixtures.js';

const context: ValidationContext = {
    items: BREEDS,
    currentId: null,
    today: '2026-10-10',
    tomorrow: '2026-10-11',
};

describe('правила валідації', () => {
    it('забороняє назву, що вже є', () => {
        expect(validateTitleUnique(' бігль ', context)).not.toBe('');
        expect(validateTitleUnique('Бігль', { ...context, currentId: 'beagle' })).toBe('');
    });

    it.each([
        ['2026-10-09', true],
        ['2026-10-10', true],
        ['2026-10-11', false],
        ['', true],
    ])('дата додавання %s припустима: %s', (date, valid) => {
        expect(validateNotInFuture(date, context) === '').toBe(valid);
    });

    it.each([
        ['   ', false],
        ['а', false],
        ['аб', true],
    ])('перевіряє довжину тексту «%s»', (value, valid) => {
        expect(validateTrimmedLength(2)(value, context) === '').toBe(valid);
    });

    it('мінімальна тривалість життя не більша за максимальну', () => {
        const wrong = { ...context, lifespanMin: '15', lifespanMax: '10' };
        expect(validateLifespanRange('', wrong)).not.toBe('');
        expect(validateLifespanRange('', context)).toBe('');
    });

    it('консультація не раніше завтра', () => {
        expect(validateConsultDate('2026-10-10', context)).not.toBe('');
        expect(validateConsultDate('2026-10-11', context)).toBe('');
    });
});
