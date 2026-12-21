import { requireElement } from './dom.js';
import { applyFilters, calculateStats } from './collection.js';
import { readFilterState } from './filters.js';
import { DEFAULT_STATE, type FilterState } from './types/filter-state.js';
import { debounce } from './debounce.js';
import { renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { initActions } from './actions.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { isAbortError } from './errors.js';
import type { Breed } from './types/breed.js';

const listEl = requireElement<HTMLUListElement>('#catalog-list', HTMLUListElement);
const templateEl = requireElement<HTMLTemplateElement>('#card-template', HTMLTemplateElement);
const counterEl = requireElement<HTMLElement>('#favorites-counter', HTMLElement);
const formEl = requireElement<HTMLFormElement>('#filters-form', HTMLFormElement);
const statsEl = requireElement<HTMLDListElement>('#stats-list', HTMLDListElement);
const foundEl = requireElement<HTMLElement>('#found-count', HTMLElement);

const service = createMockService(readMockOptions(window.location.search));
const nextSignal = createLatestRequest();

let state: FilterState = { ...DEFAULT_STATE };
let allBreeds: readonly Breed[] = [];

async function loadCatalog(): Promise<void> {
    const signal = withTimeout(nextSignal(), 5000);
    listEl.setAttribute('aria-busy', 'true');
    foundEl.textContent = 'Завантаження…';

    try {
        const items = await service.searchBreeds(state.query, signal);
        allBreeds = items;
        const filtered = applyFilters(allBreeds, state);
        const rendered = renderCatalog(listEl, filtered, templateEl, state, allBreeds.length);
        renderStats(statsEl, calculateStats(filtered));
        foundEl.textContent = `Знайдено: ${rendered}`;
        listEl.setAttribute('aria-busy', 'false');
    } catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        foundEl.textContent = 'Помилка завантаження';
        console.error(error);
    }
}

formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    state = readFilterState(new FormData(formEl));
    void loadCatalog();
});

formEl.addEventListener('change', (e) => {
    if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) return;
    if (e.target.name === 'sort' || e.target.name === 'category') {
        state = readFilterState(new FormData(formEl));
        void loadCatalog();
    }
});

const debouncedInput = debounce(() => {
    state = readFilterState(new FormData(formEl));
    void loadCatalog();
}, 250);

formEl.addEventListener('input', (e) => {
    if (e.target instanceof HTMLInputElement && e.target.name === 'query') {
        debouncedInput();
    }
});

formEl.addEventListener('reset', () => {
    state = { ...DEFAULT_STATE };
    void loadCatalog();
});

listEl.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    const btn = e.target.closest('[data-action="reset-filters"]');
    if (btn) {
        formEl.reset();
        state = { ...DEFAULT_STATE };
        void loadCatalog();
    }
});

initActions(listEl, counterEl);
void loadCatalog();