import { createCard } from './card.js';

export function createEmptyState() {
    const li = document.createElement('li');
    li.className = 'card-grid__empty';
    li.textContent = 'Нічого не знайдено';
    return li;
}

export function renderCatalog(listEl, items, template) {
    if (!items.length) {
        listEl.replaceChildren(createEmptyState());
        return 0;
    }
    const nodes = items.map((item) => createCard(item, template));
    listEl.replaceChildren(...nodes);
    return nodes.length;
}