export function requireElement(selector, root = document) {
    const el = root.querySelector(selector);
    if (!el) {
        throw new Error(`Елемент не знайдено: ${selector}`);
    }
    return el;
}
//# sourceMappingURL=dom.js.map