import { updatePageMeta, createBreedJsonLd } from './seo.js';
import { createCard } from './card.js';
import { initActions } from './actions.js';
import type { Breed } from './types/breed.js';
import { requireElement } from './dom.js';
import { loadDetails } from './details-loader.js';
import { renderDetails } from './details.js';
import { NotFoundError, isAbortError } from './errors.js';
import { createService } from './create-service.js';
import { readDataSource, REQUEST_TIMEOUT_MS } from './config.js';
import { withTimeout } from './latest-request.js';
import { retry } from './retry.js';
import { describeError } from './load-state.js';

const params = new URLSearchParams(window.location.search);
const id = params.get('id');

const container = requireElement<HTMLElement>('#details-container', HTMLElement);
const breadcrumbLast = requireElement<HTMLElement>('#breadcrumb-current', HTMLElement);

const dataSource = readDataSource(new URL(window.location.href));
const service = createService(dataSource);

function renderRelated(items: readonly Breed[]): void {
    const list = requireElement<HTMLUListElement>('#related-list', HTMLUListElement);
    const template = requireElement<HTMLTemplateElement>('#card-template', HTMLTemplateElement);
    list.replaceChildren(...items.map((item, index) => createCard(item, template, index)));
    requireElement<HTMLElement>('#related', HTMLElement).hidden = items.length === 0;
    initActions(list, null);
}

function initDelete(itemId: string): void {
    const button = requireElement<HTMLButtonElement>('#delete-button', HTMLButtonElement);
    const dialog = requireElement<HTMLDialogElement>('#delete-dialog', HTMLDialogElement);
    const status = requireElement<HTMLElement>('#delete-status', HTMLElement);
    button.hidden = false;
    button.addEventListener('click', () => {
        dialog.returnValue = '';
        dialog.showModal();
    });
    dialog.addEventListener('close', () => {
        if (dialog.returnValue !== 'confirm') return;
        button.disabled = true;
        status.textContent = 'Видалення…';
        void service
            .deleteItem(itemId, withTimeout(new AbortController().signal, REQUEST_TIMEOUT_MS))
            .then(() => {
                const url = new URL('index.html', window.location.href);
                url.searchParams.set('notice', 'deleted');
                if (dataSource === 'mock') url.searchParams.set('source', 'mock');
                window.location.href = url.toString();
            })
            .catch((error: unknown) => {
                status.textContent = describeError(error).message;
                button.disabled = false;
            });
    });
}

async function openDetails(): Promise<void> {
    const start = performance.now();
    container.setAttribute('aria-busy', 'true');

    if (id === null) {
        renderDetails({ status: 'not-found', id: null }, container, breadcrumbLast);
        return;
    }

    const signal = withTimeout(new AbortController().signal, REQUEST_TIMEOUT_MS);

    try {
        const data = await retry(() => loadDetails(service, id, signal), {
            attempts: 3,
            baseDelayMs: 500,
            signal,
        });
        renderDetails({ status: 'found', item: data.item }, container, breadcrumbLast);
        updatePageMeta(data.item);
        createBreedJsonLd(data.item);
        initDelete(data.item.id);
        renderRelated(data.related.slice(0, 4));
        console.log(`Завантаження сторінки деталей: ${(performance.now() - start).toFixed(0)} мс`);
    } catch (error) {
        if (error instanceof NotFoundError) {
            renderDetails({ status: 'not-found', id }, container, breadcrumbLast);
        } else if (isAbortError(error)) {
            return;
        } else {
            const info = describeError(error);
            container.textContent = info.message;
            console.error(error);
        }
    }
}

void openDetails().finally(() => container.removeAttribute('aria-busy'));
