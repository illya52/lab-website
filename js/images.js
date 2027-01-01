export const IMAGE_WIDTHS = [320, 480, 640, 960];
export const CARD_SIZES = '(width >= 75rem) 18rem, (width >= 64rem) 22rem, (width >= 40rem) 50vw, 100vw';
export function buildImagePath(id, width) {
    return `images/${encodeURIComponent(id)}-${width}.webp`;
}
export function buildSrcset(id, widths) {
    return widths.map((width) => `${buildImagePath(id, width)} ${width}w`).join(', ');
}
// Готові набори файлів є лише для позицій, чиє фото названо за id або входить до початкового каталогу
export function hasImageSet(id) {
    return IDS.includes(id);
}
const IDS = ["labrador", "vivcharka", "beagle", "poodle", "yorkie", "bordercollie", "spaniel", "dalmatian", "yizhak", "irys", "yevraziets", "gudzyk", "sheltie", "greatdane"];
//# sourceMappingURL=images.js.map