import { dogs } from './data.js';
import { requireElement } from './dom.js';
import { applyFilters, calculateStats } from './collection.js';
import { DEFAULT_STATE, readFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { initActions } from './actions.js';

const listEl = requireElement('#catalog-list');
const templateEl = requireElement('#card-template');
const counterEl = requireElement('#favorites-counter');
const formEl = requireElement('#filters-form');
const statsEl = requireElement('#stats-list');
const foundEl = requireElement('#found-count');

let state = { ...DEFAULT_STATE };

function update() {
    console.count('render'); //!!!!
    const filtered = applyFilters(dogs, state);
    const rendered = renderCatalog(listEl, filtered, templateEl, state, dogs.length);
    renderStats(statsEl, calculateStats(filtered));
    if (foundEl) {
        foundEl.textContent = `Знайдено: ${rendered}`;
    }
}

formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    state = readFilterState(formEl);
    update();
});

formEl.addEventListener('change', (e) => {
    if (e.target.name === 'sort' || e.target.name === 'category') {
        state = readFilterState(formEl);
        update();
    }
});

const debouncedInput = debounce(() => {
    state = readFilterState(formEl);
    update();
}, 250);

formEl.addEventListener('input', (e) => {
    if (e.target.name === 'query') {
        debouncedInput();
    }
});

formEl.addEventListener('reset', () => {
    state = { ...DEFAULT_STATE };
    setTimeout(update, 0);
});

// Скидання фільтрів кнопкою з порожнього стану
listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="reset-filters"]');
    if (btn) {
        formEl.reset();
        state = { ...DEFAULT_STATE };
        update();
    }
});

initActions(listEl, counterEl);
update();