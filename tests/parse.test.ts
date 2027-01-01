import { describe, expect, it } from 'vitest';
import { isBreed, isReview, parseList, parseOne, parsePageResponse } from '../src/parse.js';
import { makeBreed } from './fixtures.js';

describe('перевірка даних ззовні', () => {
    it('приймає коректну породу', () => {
        expect(isBreed(makeBreed())).toBe(true);
    });

    it.each([
        ['null', null],
        ['масив', []],
        ['чужа група', { ...makeBreed(), category: 'Екзотична' }],
        ['вага рядком', { ...makeBreed(), weight: '12' }],
        ['зламані показники', { ...makeBreed(), stats: [{}] }],
    ])('відхиляє: %s', (_label, value) => {
        expect(isBreed(value)).toBe(false);
    });

    it('перевіряє відгук', () => {
        const review = { id: 'r', breedId: 'b', author: 'a', rating: 5, text: 't', createdAt: 'd' };
        expect(isReview(review)).toBe(true);
        expect(isReview({ ...review, rating: '5' })).toBe(false);
    });

    it('parseList кидає SyntaxError для не JSON', () => {
        expect(() => parseList('not-json', isBreed)).toThrow(SyntaxError);
    });

    it.each(['{"a":1}', '[{"id":"x"}]'])('parseList відкидає %s', (json) => {
        expect(parseList(json, isBreed)).toHaveLength(0);
    });

    it('parseOne повертає null для чужого об’єкта', () => {
        expect(parseOne('{}', isBreed)).toBeNull();
    });

    it('обчислює номер сторінки з відповіді', () => {
        const json = JSON.stringify({
            first: 1,
            prev: 1,
            next: null,
            last: 2,
            pages: 2,
            items: 7,
            data: [makeBreed(), {}],
        });
        expect(parsePageResponse(json, isBreed)).toMatchObject({ page: 2, total: 7 });
        expect(parsePageResponse('{}', isBreed)).toBeNull();
    });
});
