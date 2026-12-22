import { requireElement } from './dom.js';
import { applyFilters, calculateStats } from './collection.js';
import { readFilterState } from './filters.js';
import { DEFAULT_STATE, type FilterState } from './types/filter-state.js';
import { debounce } from './debounce.js';
import { renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { initActions } from './actions.js';
import { readMockOptions } from './mock-service.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { isAbortError } from './errors.js';
import { createService } from './create-service.js';
import { readDataSource, REQUEST_TIMEOUT_MS } from './config.js';
import { retry } from './retry.js';
import { describeError, toListState } from './load-state.js';
import type { Breed } from './types/breed.js';

const listEl = requireElement<HTMLUListElement>('#catalog-list', HTMLUListElement);
const templateEl = requireElement<HTMLTemplateElement>('#card-template', HTMLTemplateElement);
const counterEl = requireElement<HTMLElement>('#favorites-counter', HTMLElement);
const formEl = requireElement<HTMLFormElement>('#filters-form', HTMLFormElement);
const statsEl = requireElement<HTMLDListElement>('#stats-list', HTMLDListElement);
const foundEl = requireElement<HTMLElement>('#found-count', HTMLElement);
const statusEl = requireElement<HTMLElement>('#catalog-status', HTMLElement);
const errorEl = requireElement<HTMLElement>('#catalog-error', HTMLElement);
const retryBtn = requireElement<HTMLButtonElement>('#retry-button', HTMLButtonElement);

const dataSource = readDataSource(new URL(window.location.href));
const service = createService(dataSource);
const nextSignal = createLatestRequest();

let state: FilterState = { ...DEFAULT_STATE };
let allBreeds: readonly Breed[] = [];
let lastQuery = '';

function showSkeleton(): void {
    listEl.setAttribute('aria-busy', 'true');
    statusEl.textContent = 'Завантаження…';
    errorEl.hidden = true;
    listEl.replaceChildren();
    for (let i = 0; i < 6; i += 1) {
        const li = document.createElement('li');
        li.className = 'skeleton-card';
        li.setAttribute('aria-hidden', 'true');
        listEl.append(li);
    }
}

function hideError(): void {
    errorEl.hidden = true;
}

function showError(error: unknown): void {
    const info = describeError(error);
    statusEl.textContent = '';
    errorEl.hidden = false;
    const messageEl = errorEl.querySelector('.catalog-error__message');
    if (messageEl) messageEl.textContent = info.message;
    retryBtn.hidden = !info.canRetry;
    listEl.setAttribute('aria-busy', 'false');
}

async function loadCatalog(): Promise<void> {
    const signal = withTimeout(nextSignal(), REQUEST_TIMEOUT_MS);
    showSkeleton();
    hideError();
    lastQuery = state.query;

    try {
        const items = await retry(
            () => service.searchBreeds(state.query, signal),
            { attempts: 3, baseDelayMs: 500, signal },
        );
        allBreeds = items;
        const listState = toListState(items);
        if (listState.status === 'empty') {
            statusEl.textContent = 'Нічого не знайдено';
            const filteredEmpty = applyFilters(allBreeds, state);
            renderCatalog(listEl, filteredEmpty, templateEl, state, allBreeds.length);
            renderStats(statsEl, calculateStats([]));
            foundEl.textContent = 'Знайдено: 0';
        } else if (listState.status === 'success') {
            const filtered = applyFilters(allBreeds, state);
            const rendered = renderCatalog(listEl, filtered, templateEl, state, allBreeds.length);
            renderStats(statsEl, calculateStats(filtered));
            foundEl.textContent = `Знайдено: ${rendered}`;
            statusEl.textContent = '';
        }
        listEl.setAttribute('aria-busy', 'false');
    } catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return;
        }
        showError(error);
        console.error(error);
    }
}

retryBtn.addEventListener('click', () => {
    void loadCatalog();
});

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