export function readText(data: FormData, name: string): string {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}

export function parseOptionalNumber(text: string): number | null {
    const trimmed = text.trim();
    if (trimmed === '') return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
}

export function normalizeSpaces(text: string): string {
    return text.trim().replace(/\s+/g, ' ');
}
