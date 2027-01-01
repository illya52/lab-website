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
import { formDataToItem, fillForm } from './form-data.js';
import { isFormField } from './form-fields.js';
import type { ValidationContext } from './types/validation.js';

initPage();

const params = new URLSearchParams(window.location.search);
const id = params.get('id');
const item = id === null ? undefined : dogs.find((d) => d.id === id);

const form = requireElement<HTMLFormElement>('#dog-form', HTMLFormElement);
const summaryEl = requireElement<HTMLElement>('#form-errors', HTMLElement);
const notFoundEl = requireElement<HTMLElement>('#not-found', HTMLElement);
const formWrap = requireElement<HTMLElement>('#form-wrap', HTMLElement);

if (item === undefined) {
    formWrap.hidden = true;
    notFoundEl.hidden = false;
} else {
    const currentItem = item; // звужений тип Breed

    fillForm(form, currentItem);
    form.noValidate = true;

    const today = new Date().toISOString().slice(0, 10);

    function getContext(): ValidationContext {
        return { items: dogs, today, currentId: currentItem.id };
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

        const result = formDataToItem(new FormData(form), currentItem.id);
        if (!result.ok) {
            const errorEl = document.getElementById(`dog-${String(result.field)}-error`);
            if (errorEl) {
                errorEl.textContent = 'Некоректне значення поля';
            }
            return;
        }

        console.log('Оновлено:', result.item);
        alert('Зміни збережено (демо)');
    });

    form.addEventListener('reset', (e) => {
        e.preventDefault();
        fillForm(form, currentItem);
        renderErrorSummary(summaryEl, []);
    });
}