import { requireElement } from './dom.js';
import { validateField, validateForm, showFieldError, clearFieldError, renderErrorSummary } from './form-validation.js';
const form = requireElement('#feedback-form');
const summaryEl = requireElement('#form-errors');
const successEl = requireElement('#feedback-success');
form.noValidate = true;
const today = new Date();
const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const RULES = {
    userEmail: [
        (v) => (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Введіть адресу у форматі name@example.com' : ''),
    ],
    userPhone: [
        (v) => (v && !/^\+380\d{9}$/.test(v) ? 'Телефон у форматі +380XXXXXXXXX' : ''),
    ],
    comment: [
        (v) => (v.trim().length < 10 ? 'Коментар має містити щонайменше 10 символів' : ''),
    ],
    consultDate: [
        (v) => (v && v < tomorrow ? 'Дата консультації має бути не раніше завтрашнього дня' : ''),
    ],
};
form.addEventListener('focusout', (e) => {
    const field = e.target;
    if (field.matches('input, select, textarea')) {
        const message = validateField(field, RULES, {});
        if (message)
            showFieldError(field, message);
    }
});
form.addEventListener('input', (e) => {
    const field = e.target;
    if (field.getAttribute('aria-invalid') === 'true') {
        const message = validateField(field, RULES, {});
        if (message)
            showFieldError(field, message);
        else
            clearFieldError(field);
    }
});
form.addEventListener('change', (e) => {
    const field = e.target;
    const message = validateField(field, RULES, {});
    if (message)
        showFieldError(field, message);
    else
        clearFieldError(field);
});
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errors = validateForm(form, RULES, {});
    renderErrorSummary(summaryEl, errors);
    if (errors.length) {
        summaryEl.setAttribute('tabindex', '-1');
        summaryEl.focus();
        return;
    }
    successEl.textContent = 'Дякуємо за відгук!';
    successEl.hidden = false;
    form.reset();
});
//# sourceMappingURL=feedback.js.map