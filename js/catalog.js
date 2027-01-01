import { createCard } from './card.js';
import { createHighlightedText } from './highlight.js';
export function createEmptyState(state, totalItems) {
    const li = document.createElement('li');
    li.className = 'card-grid__empty';
    if (totalItems === 0) {
        li.textContent = 'Каталог порожній';
        return li;
    }
    const p = document.createElement('p');
    const query = state.query.trim();
    const parts = [];
    if (query)
        parts.push(`за запитом «${query}»`);
    if (state.category !== 'all')
        parts.push(`у категорії «${state.category}»`);
    p.textContent = `За ${parts.join(' ')} нічого не знайдено.`;
    li.append(p);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-secondary';
    btn.dataset.action = 'reset-filters';
    btn.textContent = 'Скинути фільтри';
    li.append(btn);
    return li;
}
export function renderCatalog(listEl, items, template, state, totalItems) {
    if (items.length === 0) {
        listEl.replaceChildren(createEmptyState(state, totalItems));
        return 0;
    }
    // наявні картки переносимо, а не створюємо заново: тоді View Transition бачить той самий елемент
    const existing = new Map();
    for (const li of listEl.querySelectorAll(':scope > li[data-id]')) {
        existing.set(li.dataset.id ?? '', li);
    }
    const nodes = items.map((item, index) => {
        const old = existing.get(item.id);
        old?.classList.add('is-reused');
        const li = old ?? createCard(item, template, index);
        const titleLink = li.querySelector('.card__title a');
        if (titleLink) {
            titleLink.replaceChildren(...createHighlightedText(item.title, state.query));
        }
        return li;
    });
    listEl.replaceChildren(...nodes);
    return nodes.length;
}
//# sourceMappingURL=catalog.js.map