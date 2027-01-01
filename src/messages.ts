type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function getNativeMessage(field: Field): string {
    const v = field.validity;
    if (v.valueMissing) return 'Заповніть це поле';
    if (v.tooShort) {
        if (field instanceof HTMLSelectElement) return 'Виберіть значення зі списку';
        return `Введіть щонайменше ${field.minLength} символів`;
    }
    if (v.tooLong) {
        if (field instanceof HTMLSelectElement) return 'Значення задовге';
        return `Введіть не більше ${field.maxLength} символів`;
    }
    if (v.rangeUnderflow && field instanceof HTMLInputElement)
        return `Значення має бути не менше ${field.min}`;
    if (v.rangeOverflow && field instanceof HTMLInputElement)
        return `Значення має бути не більше ${field.max}`;
    if (v.stepMismatch && field instanceof HTMLInputElement)
        return `Значення має відповідати кроку ${field.step}`;
    if (v.typeMismatch && field instanceof HTMLInputElement) {
        return field.type === 'email'
            ? 'Введіть адресу у форматі name@example.com'
            : 'Введіть значення у правильному форматі';
    }
    if (v.patternMismatch) return field.dataset.patternMessage || 'Значення не відповідає формату';
    if (v.badInput) return 'Введіть число';
    return '';
}
