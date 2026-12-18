import { getNativeMessage } from './messages.js';
import { RULES } from './validators.js';
export function validateField(field, rules = RULES, context = {}) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '')
        return nativeMessage;
    const fieldRules = rules[field.name] ?? [];
    for (const rule of fieldRules) {
        const message = rule(field.value, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
export function showFieldError(field, message) {
    const errorEl = document.getElementById(`${field.id}-error`);
    if (errorEl)
        errorEl.textContent = message;
    field.setAttribute('aria-invalid', 'true');
}
export function clearFieldError(field) {
    const errorEl = document.getElementById(`${field.id}-error`);
    if (errorEl)
        errorEl.textContent = '';
    field.removeAttribute('aria-invalid');
}
export function validateForm(form, rules = RULES, context = {}) {
    const errors = [];
    const fields = form.querySelectorAll('input, select, textarea');
    fields.forEach((field) => {
        if (field.type === 'hidden' || field.disabled)
            return;
        const message = validateField(field, rules, context);
        if (message) {
            showFieldError(field, message);
            errors.push({ field, message });
        }
        else {
            clearFieldError(field);
        }
    });
    return errors;
}
export function renderErrorSummary(container, errors) {
    if (!container)
        return;
    container.replaceChildren();
    if (!errors.length)
        return;
    const title = document.createElement('p');
    title.textContent = `У формі є помилки: ${errors.length}`;
    container.append(title);
    const list = document.createElement('ul');
    errors.forEach(({ field, message }) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${field.id}`;
        a.textContent = message;
        li.append(a);
        list.append(li);
    });
    container.append(list);
}
//# sourceMappingURL=form-validation.js.map