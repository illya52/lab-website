import { dogs } from './data.js';
import { requireElement } from './dom.js';
import { validateField, validateForm, showFieldError, clearFieldError, renderErrorSummary } from './form-validation.js';
import { RULES } from './validators.js';
import { formDataToItem } from './form-data.js';
import { createCard } from './card.js';
const form = requireElement('#dog-form');
const summaryEl = requireElement('#form-errors');
const previewEl = requireElement('#preview');
const templateEl = requireElement('#card-template');
form.noValidate = true;
const today = new Date().toISOString().slice(0, 10);
function getContext() {
    return {
        items: dogs,
        today,
        currentId: null,
    };
}
// «Пізно повідомити, швидко зняти»
form.addEventListener('focusout', (e) => {
    const field = e.target;
    if (field.matches('input, select, textarea')) {
        const message = validateField(field, RULES, getContext());
        if (message)
            showFieldError(field, message);
    }
});
form.addEventListener('input', (e) => {
    const field = e.target;
    if (field.getAttribute('aria-invalid') === 'true') {
        const message = validateField(field, RULES, getContext());
        if (message)
            showFieldError(field, message);
        else
            clearFieldError(field);
    }
});
form.addEventListener('change', (e) => {
    const field = e.target;
    const message = validateField(field, RULES, getContext());
    if (message)
        showFieldError(field, message);
    else
        clearFieldError(field);
});
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errors = validateForm(form, RULES, getContext());
    renderErrorSummary(summaryEl, errors);
    if (errors.length) {
        summaryEl.setAttribute('tabindex', '-1');
        summaryEl.focus();
        return;
    }
    const formData = new FormData(form);
    const item = formDataToItem(formData);
    previewEl.replaceChildren();
    const card = createCard(item, templateEl);
    previewEl.append(card);
    const pre = document.createElement('pre');
    pre.textContent = JSON.stringify(item, null, 2);
    previewEl.append(pre);
});
form.addEventListener('reset', () => {
    renderErrorSummary(summaryEl, []);
    previewEl.replaceChildren();
});
//# sourceMappingURL=admin-page.js.map