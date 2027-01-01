import { initPage } from './page.js';
import { dogs } from './data.js';
import { requireElement } from './dom.js';
import {
    validateField,
    validateForm,
    showFieldError,
    clearFieldError,
    renderErrorSummary,
} from './form-validation.js';
import { formDataToItem } from './form-data.js';
import { createCard } from './card.js';
import { isFormField } from './form-fields.js';
import type { ValidationContext } from './types/validation.js';

initPage();

const form = requireElement<HTMLFormElement>('#dog-form', HTMLFormElement);
const summaryEl = requireElement<HTMLElement>('#form-errors', HTMLElement);
const previewEl = requireElement<HTMLElement>('#preview', HTMLElement);
const templateEl = requireElement<HTMLTemplateElement>('#card-template', HTMLTemplateElement);

form.noValidate = true;

const today = new Date().toISOString().slice(0, 10);

function getContext(): ValidationContext {
    return { items: dogs, today, currentId: null };
}

form.addEventListener('focusout', (e) => {
    if (!(e.target instanceof Element)) return;
    if (!isFormField(e.target)) return;
    const message = validateField(e.target, getContext());
    if (message !== '') {
        showFieldError(e.target, message);
    }
});

form.addEventListener('input', (e) => {
    if (!(e.target instanceof Element)) return;
    if (!isFormField(e.target)) return;
    if (e.target.getAttribute('aria-invalid') === 'true') {
        const message = validateField(e.target, getContext());
        if (message !== '') {
            showFieldError(e.target, message);
        } else {
            clearFieldError(e.target);
        }
    }
});

form.addEventListener('change', (e) => {
    if (!(e.target instanceof Element)) return;
    if (!isFormField(e.target)) return;
    const message = validateField(e.target, getContext());
    if (message !== '') {
        showFieldError(e.target, message);
    } else {
        clearFieldError(e.target);
    }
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
        if (errorEl) {
            errorEl.textContent = 'Некоректне значення поля';
        }
        return;
    }

    previewEl.replaceChildren();

    const card = createCard({ ...result.item, id: 'preview' }, templateEl);
    // попередній перегляд не є позицією каталогу, тому зберігати його не можна
    for (const button of card.querySelectorAll('button')) button.disabled = true;
    previewEl.append(card);

    const pre = document.createElement('pre');
    pre.textContent = JSON.stringify(result.item, null, 2);
    previewEl.append(pre);
});

form.addEventListener('reset', () => {
    renderErrorSummary(summaryEl, []);
    previewEl.replaceChildren();
});