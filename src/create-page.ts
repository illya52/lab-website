import { requireElement } from './dom.js';
import { isFormField } from './form-fields.js';
import {
    validateForm,
    showFieldError,
    clearFieldError,
    renderErrorSummary,
} from './form-validation.js';
import { formDataToItem } from './form-data.js';
import { createService } from './create-service.js';
import { readDataSource, REQUEST_TIMEOUT_MS } from './config.js';
import { withTimeout } from './latest-request.js';
import { describeError } from './load-state.js';
import { dogs } from './data.js';
import type { ValidationContext } from './types/validation.js';

const form = requireElement<HTMLFormElement>('#dog-form', HTMLFormElement);
const summaryEl = requireElement<HTMLElement>('#form-errors', HTMLElement);
const statusEl = requireElement<HTMLElement>('#form-status', HTMLElement);
const service = createService(readDataSource(new URL(window.location.href)));

const today = new Date().toISOString().slice(0, 10);

function getContext(): ValidationContext {
    return { items: dogs, today, currentId: null };
}

function setPending(pending: boolean): void {
    form.setAttribute('aria-busy', String(pending));
    const buttons = form.querySelectorAll<HTMLButtonElement>('button');
    for (const b of buttons) b.disabled = pending;
    statusEl.textContent = pending ? 'Збереження…' : '';
}

form.addEventListener('focusout', (e) => {
    if (!(e.target instanceof Element) || !isFormField(e.target)) return;
    const errors = validateForm(form, getContext());
    renderErrorSummary(summaryEl, errors);
    const found = errors.find((x) => x.field === e.target);
    if (found) showFieldError(e.target, found.message);
    else clearFieldError(e.target);
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errors = validateForm(form, getContext());
    renderErrorSummary(summaryEl, errors);
    if (errors.length > 0) {
        summaryEl.setAttribute('tabindex', '-1');
        summaryEl.focus();
        return;
    }

    const result = formDataToItem(new FormData(form));
    if (!result.ok) {
        const errorEl = document.getElementById(`dog-${String(result.field)}-error`);
        if (errorEl) errorEl.textContent = 'Некоректне значення поля';
        return;
    }

    setPending(true);
    void (async () => {
        try {
            const created = await service.createItem(
                result.item,
                withTimeout(new AbortController().signal, REQUEST_TIMEOUT_MS),
            );
            const url = new URL('details.html', window.location.href);
            url.searchParams.set('id', created.id);
            url.searchParams.set('notice', 'created');
            window.location.href = url.toString();
        } catch (error) {
            const info = describeError(error);
            statusEl.textContent = info.message;
            console.error(error);
        } finally {
            setPending(false);
        }
    })();
});

form.addEventListener('reset', () => {
    renderErrorSummary(summaryEl, []);
    setPending(false);
});
