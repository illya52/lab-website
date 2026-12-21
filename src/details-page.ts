import { requireElement } from './dom.js';
import { loadDetails } from './details-loader.js';
import { renderDetails } from './details.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { NotFoundError, isAbortError } from './errors.js';

const params = new URLSearchParams(window.location.search);
const id = params.get('id');

const container = requireElement<HTMLElement>('#details-container', HTMLElement);
const breadcrumbLast = requireElement<HTMLElement>('#breadcrumb-current', HTMLElement);

const service = createMockService(readMockOptions(window.location.search));

async function openDetails(): Promise<void> {
    const start = performance.now();
    container.textContent = 'Завантаження…';

    if (id === null) {
        renderDetails({ status: 'not-found', id: null }, container, breadcrumbLast);
        return;
    }

    try {
        const data = await loadDetails(service, id);
        renderDetails({ status: 'found', item: data.item }, container, breadcrumbLast);
        console.log(`Завантаження сторінки деталей: ${(performance.now() - start).toFixed(0)} мс`);
    } catch (error) {
        if (error instanceof NotFoundError) {
            renderDetails({ status: 'not-found', id }, container, breadcrumbLast);
        } else if (isAbortError(error)) {
            return;
        } else {
            container.textContent = 'Не вдалося завантажити сторінку';
            console.error(error);
        }
    }
}

void openDetails();