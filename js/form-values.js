export function readText(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
export function parseOptionalNumber(text) {
    const trimmed = text.trim();
    if (trimmed === '')
        return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
}
export function normalizeSpaces(text) {
    return text.trim().replace(/\s+/g, ' ');
}
//# sourceMappingURL=form-values.js.map