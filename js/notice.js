export const NOTICES = {
    created: 'Позицію додано',
    updated: 'Позицію оновлено',
    deleted: 'Позицію видалено',
};
export function isNotice(value) {
    return value !== null && value in NOTICES;
}
export function readNotice(params) {
    const raw = params.get('notice');
    return isNotice(raw) ? raw : null;
}
//# sourceMappingURL=notice.js.map