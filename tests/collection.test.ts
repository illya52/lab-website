import { describe, expect, it } from 'vitest';
import {
    applyFilters,
    calculateStats,
    countByCategory,
    filterByCategory,
    filterByQuery,
    getComparator,
    lookupItem,
} from '../src/collection.js';
import type { SortKey } from '../src/types/filter-state.js';
import { BREEDS } from './fixtures.js';

const ids = (items: readonly { id: string }[]): string[] => items.map((item) => item.id);

describe('фільтрація', () => {
    it('шукає в назві та описі без урахування регістру', () => {
        expect(ids(filterByQuery(BREEDS, '  ЛИНЯЄ '))).toEqual(['poodle']);
    });

    it('фільтрує за розмірною групою', () => {
        expect(ids(filterByCategory(BREEDS, 'Гігантська'))).toEqual(['greatdane']);
        expect(filterByCategory(BREEDS, 'all')).toHaveLength(3);
    });

    it('поєднує пошук, групу й сортування', () => {
        const state = { query: 'пес', category: 'Мала', sort: 'title-asc' } as const;
        expect(ids(applyFilters(BREEDS, state))).toEqual(['poodle']);
    });
});

describe('сортування', () => {
    const cases: [SortKey, string[]][] = [
        ['title-asc', ['beagle', 'greatdane', 'poodle']],
        ['weight-asc', ['poodle', 'beagle', 'greatdane']],
        ['weight-desc', ['greatdane', 'beagle', 'poodle']],
        ['lifespan-desc', ['poodle', 'beagle', 'greatdane']],
        ['date-desc', ['poodle', 'beagle', 'greatdane']],
    ];

    it.each(cases)('сортує за %s', (key, expected) => {
        expect(ids(BREEDS.toSorted(getComparator(key)))).toEqual(expected);
    });
});

describe('статистика', () => {
    it('рахує кількість, вагу й гіпоалергенні', () => {
        expect(calculateStats(BREEDS)).toEqual({
            count: 3,
            average: 26,
            min: 6,
            max: 60,
            hypo: 1,
        });
    });

    it('повертає null для порожнього списку', () => {
        expect(calculateStats([])).toMatchObject({ average: null, min: null, max: null });
    });

    it('рахує породи за групами', () => {
        expect(countByCategory(BREEDS)).toMatchObject({ Мала: 1, Велика: 0 });
    });

    it('повідомляє, коли породу не знайдено', () => {
        expect(lookupItem(BREEDS, 'x9')).toEqual({ status: 'not-found', id: 'x9' });
        expect(lookupItem(BREEDS, 'beagle').status).toBe('found');
    });
});
