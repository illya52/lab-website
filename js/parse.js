import { SIZE_GROUPS } from './types/breed.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isSizeGroup(value) {
    return typeof value === 'string' && SIZE_GROUPS.some((g) => g === value);
}
function isBreedStat(value) {
    if (!isRecord(value))
        return false;
    return typeof value.label === 'string'
        && typeof value.male === 'string'
        && typeof value.female === 'string';
}
export function isBreed(value) {
    if (!isRecord(value))
        return false;
    return typeof value.id === 'string'
        && typeof value.title === 'string'
        && isSizeGroup(value.category)
        && typeof value.weight === 'number'
        && typeof value.lifespan === 'number'
        && typeof value.addedAt === 'string'
        && typeof value.description === 'string'
        && typeof value.inStock === 'boolean'
        && typeof value.hypoallergenic === 'boolean'
        && typeof value.image === 'string'
        && typeof value.imageAlt === 'string'
        && Array.isArray(value.stats)
        && value.stats.every(isBreedStat);
}
export function isReview(value) {
    if (!isRecord(value))
        return false;
    return typeof value.id === 'string'
        && typeof value.breedId === 'string'
        && typeof value.author === 'string'
        && typeof value.rating === 'number'
        && typeof value.text === 'string'
        && typeof value.createdAt === 'string';
}
export function parseList(json, isItem) {
    const data = JSON.parse(json);
    if (!Array.isArray(data))
        return [];
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = JSON.parse(json);
    return isItem(data) ? data : null;
}
export function isPageResponse(value) {
    if (!isRecord(value))
        return false;
    return typeof value.first === 'number'
        && (value.prev === null || typeof value.prev === 'number')
        && (value.next === null || typeof value.next === 'number')
        && typeof value.last === 'number'
        && typeof value.pages === 'number'
        && typeof value.items === 'number'
        && Array.isArray(value.data);
}
export function parsePageResponse(json, isItem) {
    const data = JSON.parse(json);
    if (!isPageResponse(data))
        return null;
    const page = data.prev === null ? data.first : data.prev + 1;
    return {
        data: data.data.filter(isItem),
        page,
        pages: data.pages,
        total: data.items,
    };
}
//# sourceMappingURL=parse.js.map