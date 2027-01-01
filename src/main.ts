import { updateWithTransition } from './motion.js';
import { requireElement } from './dom.js';
import { debounce } from './debounce.js';
import { renderCatalog } from './catalog.js';
import { applyFilters, calculateStats } from './collection.js';
import { renderStats } from './stats.js';
import { initPage } from './page.js';
import { renderComparison } from './compare-view.js';
import { readDataSource, REQUEST_TIMEOUT_MS } from './config.js';
import { createService } from './create-service.js';
import { retry } from './retry.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { isAbortError } from './errors.js';
import { describeError } from './load-state.js';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { readFilterState } from './filters.js';
import { DEFAULT_QUERY, type CatalogQuery } from './types/catalog-query.js';
import { NOTICES, readNotice } from './notice.js';
import type { Breed } from './types/breed.js';

const listEl = requireElement<HTMLUListElement>('#catalog-list', HTMLUListElement);
const templateEl = requireElement<HTMLTemplateElement>('#card-template', HTMLTemplateElement);
const compareEl = requireElement('#compare-panel', HTMLElement);
const formEl = requireElement<HTMLFormElement>('#filters-form', HTMLFormElement);
const statsEl = requireElement<HTMLDListElement>('#stats-list', HTMLDListElement);
const foundEl = requireElement<HTMLElement>('#found-count', HTMLElement);
const statusEl = requireElement<HTMLElement>('#catalog-status', HTMLElement);
const errorEl = requireElement<HTMLElement>('#catalog-error', HTMLElement);
const retryBtn = requireElement<HTMLButtonElement>('#retry-button', HTMLButtonElement);
const paginationEl = requireElement<HTMLElement>('#pagination', HTMLElement);

const service = createService(readDataSource(new URL(window.location.href)));
const nextSignal = createLatestRequest();

let state = readCatalogQuery(new URLSearchParams(window.location.search));

function fillFormFromState(): void {
    const queryInput = formEl.querySelector<HTMLInputElement>('#search');
    if (queryInput) queryInput.value = state.query;
    const sortSelect = formEl.querySelector<HTMLSelectElement>('#sort');
    if (sortSelect) sortSelect.value = state.sort;
    const radios = formEl.querySelectorAll<HTMLInputElement>('input[name="category"]');
    for (const r of radios) r.checked = r.value === state.category;
}

function updateUrl(query: CatalogQuery, mode: 'push' | 'replace'): void {
    const qs = writeCatalogQuery(query);
    const url = `${window.location.pathname}${qs}`;
    if (mode === 'push') history.pushState(null, '', url);
    else history.replaceState(null, '', url);
}

function renderPagination(page: { page: number; pages: number }): void {
    paginationEl.replaceChildren();
    if (page.pages <= 1) {
        paginationEl.hidden = true;
        return;
    }
    paginationEl.hidden = false;
    const nav = document.createElement('ul');
    const add = (text: string, pageNumber: number, current = false): void => {
        const li = document.createElement('li');
        if (current) {
            const span = document.createElement('span');
            span.setAttribute('aria-current', 'page');
            span.textContent = text;
            li.append(span);
        } else {
            const a = document.createElement('a');
            const q = writeCatalogQuery({ ...state, page: pageNumber });
            a.href = `${window.location.pathname}${q}`;
            a.textContent = text;
            a.dataset.page = String(pageNumber);
            li.append(a);
        }
        nav.append(li);
    };
    if (page.page > 1) add('Попередня', page.page - 1);
    for (let i = 1; i <= page.pages; i += 1) add(String(i), i, i === page.page);
    if (page.page < page.pages) add('Наступна', page.page + 1);
    paginationEl.append(nav);
}

function createSkeletons(count: number): HTMLLIElement[] {
    return Array.from({ length: count }, () => {
        const li = document.createElement('li');
        li.className = 'card-skeleton';
        li.setAttribute('aria-hidden', 'true');
        return li;
    });
}

async function loadPage(): Promise<void> {
    const signal = withTimeout(nextSignal(), REQUEST_TIMEOUT_MS);
    statusEl.textContent = 'Завантаження…';
    listEl.setAttribute('aria-busy', 'true');
    errorEl.hidden = true;
    if (listEl.querySelector('li[data-id]') === null) listEl.replaceChildren(...createSkeletons(6));

    try {
        const page = await retry(() => service.getPage(state, signal), {
            attempts: 3,
            baseDelayMs: 500,
            signal,
        });
        if (page.page !== state.page) {
            state = { ...state, page: page.page };
            updateUrl(state, 'replace');
        }
        const firstRender = listEl.querySelector('.card-skeleton') !== null;
        const apply = firstRender
            ? (update: () => void): Promise<void> => {
                  update();
                  return Promise.resolve();
              }
            : updateWithTransition;
        await apply(() => {
            statusEl.textContent = page.data.length === 0 ? 'Нічого не знайдено' : '';
            renderCatalog(
                listEl,
                page.data,
                templateEl,
                {
                    query: state.query,
                    category: state.category,
                    sort: state.sort,
                },
                page.total,
            );
            selection.refresh();
            foundEl.textContent = `Знайдено: ${page.total} (сторінка ${page.page} з ${page.pages})`;
            renderPagination(page);
            showStats();
        });
        listEl.setAttribute('aria-busy', 'false');
    } catch (error) {
        if (isAbortError(error) && signal.aborted) return;
        const info = describeError(error);
        errorEl.hidden = false;
        for (const skeleton of listEl.querySelectorAll('.card-skeleton')) skeleton.remove();
        const msg = errorEl.querySelector('.catalog-error__message');
        if (msg) msg.textContent = info.message;
        retryBtn.hidden = !info.canRetry;
        listEl.setAttribute('aria-busy', 'false');
        console.error(error);
    }
}

formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = readFilterState(new FormData(formEl));
    state = { query: f.query, category: f.category, sort: f.sort, page: 1 };
    updateUrl(state, 'push');
    void loadPage();
});

formEl.addEventListener('change', (e) => {
    if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) return;
    if (e.target.name === 'sort' || e.target.name === 'category') {
        const f = readFilterState(new FormData(formEl));
        state = { query: f.query, category: f.category, sort: f.sort, page: 1 };
        updateUrl(state, 'push');
        void loadPage();
    }
});

const debouncedInput = debounce(() => {
    const f = readFilterState(new FormData(formEl));
    state = { query: f.query, category: f.category, sort: f.sort, page: 1 };
    updateUrl(state, 'replace');
    void loadPage();
}, 250);

formEl.addEventListener('input', (e) => {
    if (e.target instanceof HTMLInputElement && e.target.name === 'query') {
        debouncedInput();
    }
});

formEl.addEventListener('reset', () => {
    state = { ...DEFAULT_QUERY };
    updateUrl(state, 'push');
    fillFormFromState();
    void loadPage();
});

paginationEl.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    const a = e.target.closest('a[data-page]');
    if (!(a instanceof HTMLAnchorElement)) return;
    e.preventDefault();
    const pageNum = Number(a.dataset.page);
    state = { ...state, page: pageNum };
    updateUrl(state, 'push');
    void loadPage().then(() => {
        requireElement<HTMLElement>('#catalog-title', HTMLElement).focus();
    });
});

window.addEventListener('popstate', () => {
    state = readCatalogQuery(new URLSearchParams(window.location.search));
    fillFormFromState();
    void loadPage();
});

const notice = readNotice(new URLSearchParams(window.location.search));
if (notice !== null) {
    statusEl.textContent = NOTICES[notice];
    const params = new URLSearchParams(window.location.search);
    params.delete('notice');
    const qs = params.toString();
    history.replaceState(null, '', `${window.location.pathname}${qs === '' ? '' : `?${qs}`}`);
}

const { selection } = initPage();
let allBreeds: readonly Breed[] = [];

function showComparison(): void {
    renderComparison(compareEl, selection.compareIds(), allBreeds);
}

function showStats(): void {
    // доки повний список не завантажено, нулі лише вводили б в оману
    if (allBreeds.length === 0) return;
    renderStats(statsEl, calculateStats(applyFilters(allBreeds, state)));
}

async function loadComparison(): Promise<void> {
    try {
        allBreeds = await service.getBreeds(
            withTimeout(new AbortController().signal, REQUEST_TIMEOUT_MS),
        );
        showComparison();
        showStats();
    } catch (error) {
        compareEl.textContent = describeError(error).message;
    }
}

selection.onChange(showComparison);
void loadComparison();
fillFormFromState();
void loadPage();
