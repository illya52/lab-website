import { RULES } from './validators.js';
import type { Validator, ValidationContext } from './types/validation.js';
import { getNativeMessage } from './messages.js';
import { getFields, type FormField } from './form-fields.js';

const RULE_MAP: ReadonlyMap<string, readonly Validator[]> = new Map(Object.entries(RULES));

export function getRules(name: string): readonly Validator[] {
    return RULE_MAP.get(name) ?? [];
}

export function validateField(field: FormField, context: ValidationContext): string {
    field.setCustomValidity('');
    const native = getNativeMessage(field);
    if (native !== '') return native;

    for (const rule of getRules(field.name)) {
        const message = rule(field.value, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}

export function showFieldError(field: Element, message: string): void {
    const errorEl = document.getElementById(`${field.id}-error`);
    if (errorEl) errorEl.textContent = message;
    field.setAttribute('aria-invalid', 'true');
}

export function clearFieldError(field: Element): void {
    const errorEl = document.getElementById(`${field.id}-error`);
    if (errorEl) errorEl.textContent = '';
    field.removeAttribute('aria-invalid');
}

export function validateForm(
    form: HTMLFormElement,
    context: ValidationContext,
): { field: FormField; message: string }[] {
    const errors: { field: FormField; message: string }[] = [];
    for (const field of getFields(form)) {
        if (field.type === 'hidden' || field.disabled) continue;
        if (field instanceof HTMLInputElement && field.type === 'radio' && field.name === 'rating')
            continue;
        if (
            field instanceof HTMLInputElement &&
            field.type === 'checkbox' &&
            field.name === 'agree'
        )
            continue;
        const message = validateField(field, context);
        if (message) {
            showFieldError(field, message);
            errors.push({ field, message });
        } else {
            clearFieldError(field);
        }
    }
    return errors;
}

export function renderErrorSummary(
    container: HTMLElement,
    errors: readonly { field: FormField; message: string }[],
): void {
    container.replaceChildren();
    if (errors.length === 0) return;

    const title = document.createElement('p');
    title.textContent = `У формі є помилки: ${errors.length}`;
    container.append(title);

    const list = document.createElement('ul');
    for (const { field, message } of errors) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${field.id}`;
        a.textContent = message;
        li.append(a);
        list.append(li);
    }
    container.append(list);
}
