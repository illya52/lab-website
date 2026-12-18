import { dogs } from './data.js';
import { requireElement } from './dom.js';
import { validateField, validateForm, showFieldError, clearFieldError, renderErrorSummary } from './form-validation.js';
import { RULES } from './validators.js';
import { formDataToItem, fillForm } from './form-data.js';
const params = new URLSearchParams(window.location.search);
const id = params.get('id');
const item = dogs.find((d) => d.id === id) || null;
const form = requireElement('#dog-form');
const summaryEl = requireElement('#form-errors');
const notFoundEl = requireElement('#not-found');
const formWrap = requireElement('#form-wrap');
if (!item) {
    formWrap.hidden = true;
    notFoundEl.hidden = false;
}
else {
    fillForm(form, item);
    form.noValidate = true;
    const today = new Date().toISOString().slice(0, 10);
    const context = { items: dogs, today, currentId: item.id };
    form.addEventListener('focusout', (e) => {
        const field = e.target;
        if (field.matches('input, select, textarea')) {
            const message = validateField(field, RULES, context);
            if (message)
                showFieldError(field, message);
        }
    });
    form.addEventListener('input', (e) => {
        const field = e.target;
        if (field.getAttribute('aria-invalid') === 'true') {
            const message = validateField(field, RULES, context);
            if (message)
                showFieldError(field, message);
            else
                clearFieldError(field);
        }
    });
    form.addEventListener('change', (e) => {
        const field = e.target;
        const message = validateField(field, RULES, context);
        if (message)
            showFieldError(field, message);
        else
            clearFieldError(field);
    });
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const errors = validateForm(form, RULES, context);
        renderErrorSummary(summaryEl, errors);
        if (errors.length) {
            summaryEl.setAttribute('tabindex', '-1');
            summaryEl.focus();
            return;
        }
        const formData = new FormData(form);
        const updated = formDataToItem(formData, item.id);
        console.log('Оновлено:', updated);
        alert('Зміни збережено (демо)');
    });
    form.addEventListener('reset', (e) => {
        e.preventDefault();
        fillForm(form, item);
        renderErrorSummary(summaryEl, []);
    });
}
//# sourceMappingURL=admin-edit-page.js.map