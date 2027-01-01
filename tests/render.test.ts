import { beforeEach, describe, expect, it } from 'vitest';
import cardTemplate from '../partials/card-template.html?raw';
import { createCard } from '../src/card.js';
import { createEmptyState, renderCatalog } from '../src/catalog.js';
import { renderComparison } from '../src/compare-view.js';
import { renderDetails } from '../src/details.js';
import { requireElement } from '../src/dom.js';
import { buildImagePath, buildSrcset, CARD_SIZES } from '../src/images.js';
import { MAX_STAGGER, staggerIndex } from '../src/motion.js';
import { renderStats } from '../src/stats.js';
import { DEFAULT_STATE } from '../src/types/filter-state.js';
import { BREEDS, makeBreed } from './fixtures.js';

const getTemplate = (): HTMLTemplateElement =>
    requireElement('#card-template', HTMLTemplateElement);
const getList = (): HTMLUListElement => requireElement('#catalog', HTMLUListElement);

describe('картки й каталог', () => {
    beforeEach(() => {
        document.body.innerHTML = `<ul id="catalog"></ul>${cardTemplate}`;
    });

    it('createCard заповнює назву, вагу й доступні імена кнопок', () => {
        const card = createCard(makeBreed(), getTemplate(), 0);
        expect(card.querySelector('.card__title')?.textContent).toBe('Бігль');
        expect(card.querySelector('.card__price')?.textContent).toContain('12 кг');
        const compare = requireElement('[data-action="compare"]', HTMLButtonElement, card);
        expect(compare.getAttribute('aria-label')).toBe('Порівняти: Бігль');
        expect(compare.dataset.id).toBe('beagle');
    });

    it('кидає зрозумілу помилку, якщо в шаблоні немає елемента', () => {
        getTemplate().innerHTML = '<li></li>';
        expect(() => createCard(makeBreed(), getTemplate())).toThrow('Не знайдено елемент');
    });

    it('відмальовує всі породи й переносить наявні картки', () => {
        renderCatalog(getList(), BREEDS, getTemplate(), DEFAULT_STATE, 3);
        const first = getList().firstElementChild;
        renderCatalog(getList(), BREEDS.toReversed(), getTemplate(), DEFAULT_STATE, 3);
        expect(getList().children).toHaveLength(3);
        expect(getList().lastElementChild).toBe(first);
    });

    it('підсвічує збіг пошуку в назві', () => {
        const state = { ...DEFAULT_STATE, query: 'біг' };
        renderCatalog(getList(), [makeBreed()], getTemplate(), state, 1);
        expect(getList().querySelector('mark')?.textContent).toBe('Біг');
    });

    it.each([
        [0, 'Каталог порожній'],
        [3, 'нічого не знайдено'],
    ])('порожній стан за %i позицій', (total, expected) => {
        const state = { ...DEFAULT_STATE, query: 'зз' };
        expect(createEmptyState(state, total).textContent).toContain(expected);
        expect(renderCatalog(getList(), [], getTemplate(), state, total)).toBe(0);
    });
});

describe('інші блоки', () => {
    it('таблиця порівняння має стовпець на кожну вибрану породу', () => {
        const box = document.createElement('div');
        renderComparison(box, ['poodle', 'beagle', 'removed'], BREEDS);
        const heads = [...box.querySelectorAll('thead th')].map((th) => th.textContent);
        expect(heads).toEqual(['Пудель ✕', 'Бігль ✕']);
        renderComparison(box, [], BREEDS);
        expect(box.querySelector('table')).toBeNull();
    });

    it('статистика показує риску для порожнього списку', () => {
        const list = document.createElement('dl');
        renderStats(list, { count: 0, average: null, min: null, max: null, hypo: 0 });
        expect(list.textContent).toContain('—');
    });

    it('сторінка деталей показує таблицю за кнопкою', () => {
        const box = document.createElement('div');
        renderDetails({ status: 'found', item: makeBreed() }, box, null);
        const toggle = requireElement('.stats-toggle', HTMLButtonElement, box);
        toggle.click();
        expect(requireElement('table', HTMLTableElement, box).hidden).toBe(false);
    });

    it('сторінка деталей повідомляє про відсутню породу', () => {
        const box = document.createElement('div');
        renderDetails({ status: 'not-found', id: 'x' }, box, null);
        expect(box.querySelector('h1')?.textContent).toBe('Позицію не знайдено');
    });

    it('будує шляхи зображень і srcset', () => {
        expect(buildImagePath('a b', 320)).toBe('images/a%20b-320.webp');
        expect(buildSrcset('x', [320, 640])).toBe('images/x-320.webp 320w, images/x-640.webp 640w');
        expect(buildSrcset('x', [])).toBe('');
        expect(CARD_SIZES).toContain('100vw');
    });

    it.each([
        [0, 0],
        [2, 2],
        [20, MAX_STAGGER],
        [Infinity, MAX_STAGGER],
    ])('staggerIndex(%s) дорівнює %s', (index, expected) => {
        expect(staggerIndex(index)).toBe(expected);
    });
});
