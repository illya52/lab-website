export function paginate<T>(
    items: readonly T[],
    page: number,
    perPage: number,
): { data: T[]; page: number; pages: number; total: number } {
    const total = items.length;
    const pages = Math.max(1, Math.ceil(total / perPage));
    const normalized = Math.min(Math.max(1, page), pages);
    const start = (normalized - 1) * perPage;
    return {
        data: items.slice(start, start + perPage),
        page: normalized,
        pages,
        total,
    };
}
