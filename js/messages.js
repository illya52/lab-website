const MESSAGES = {
    valueMissing: () => 'Заповніть це поле',
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів`,
    rangeUnderflow: (field) => `Значення має бути не менше ${field.min}`,
    rangeOverflow: (field) => `Значення має бути не більше ${field.max}`,
    stepMismatch: (field) => `Значення має відповідати кроку ${field.step}`,
    typeMismatch: (field) => field.type === 'email'
        ? 'Введіть адресу у форматі name@example.com'
        : 'Введіть значення у правильному форматі',
    patternMismatch: (field) => field.dataset.patternMessage || 'Значення не відповідає формату',
    badInput: () => 'Введіть число',
};
export function getNativeMessage(field) {
    const failed = Object.keys(MESSAGES).find((key) => field.validity[key]);
    return failed === undefined ? '' : MESSAGES[failed](field);
}
//# sourceMappingURL=messages.js.map