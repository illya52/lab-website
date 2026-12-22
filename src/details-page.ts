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

async function openDetails(): Promise<void> {
    const start = performance.now();
    container.textContent = 'Завантаження…';

    if (id === null) {
        renderDetails({ status: 'not-found', id: null }, container, breadcrumbLast);
        return;
    }

    const signal = withTimeout(new AbortController().signal, REQUEST_TIMEOUT_MS);

    try {
        const data = await retry(
            () => loadDetails(service, id, signal),
            { attempts: 3, baseDelayMs: 500, signal },
        );
        renderDetails({ status: 'found', item: data.item }, container, breadcrumbLast);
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

void openDetails();