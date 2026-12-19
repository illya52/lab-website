import { dogs } from './data.js';
import { requireElement } from './dom.js';
import { applyFilters, calculateStats } from './collection.js';
import { readFilterState } from './filters.js';
import { DEFAULT_STATE, type FilterState } from './types/filter-state.js';
import { debounce } from './debounce.js';
import { renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { initActions } from './actions.js';

const listEl = requireElement<HTMLUListElement>('#catalog-list', HTMLUListElement);
const templateEl = requireElement<HTMLTemplateElement>('#card-template', HTMLTemplateElement);
const counterEl = requireElement<HTMLElement>('#favorites-counter', HTMLElement);
const formEl = requireElement<HTMLFormElement>('#filters-form', HTMLFormElement);
const statsEl = requireElement<HTMLDListElement>('#stats-list', HTMLDListElement);
const foundEl = requireElement<HTMLElement>('#found-count', HTMLElement);

let state: FilterState = { ...DEFAULT_STATE };

function update(): void {
    const filtered = applyFilters(dogs, state);
    const rendered = renderCatalog(listEl, filtered, templateEl, state, dogs.length);
    renderStats(statsEl, calculateStats(filtered));
    foundEl.textContent = `Знайдено: ${rendered}`;
}

formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    state = readFilterState(new FormData(formEl));
    update();
});

formEl.addEventListener('change', (e) => {
    if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) return;
    if (e.target.name === 'sort' || e.target.name === 'category') {
        state = readFilterState(new FormData(formEl));
        update();
    }
});

const debouncedInput = debounce(() => {
    state = readFilterState(new FormData(formEl));
    update();
}, 250);

formEl.addEventListener('input', (e) => {
    if (e.target instanceof HTMLInputElement && e.target.name === 'query') {
        debouncedInput();
    }
});

formEl.addEventListener('reset', () => {
    state = { ...DEFAULT_STATE };
    setTimeout(update, 0);
});

listEl.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    const btn = e.target.closest('[data-action="reset-filters"]');
    if (btn) {
        formEl.reset();
        state = { ...DEFAULT_STATE };
        update();
    }
});

initActions(listEl, counterEl);
update();