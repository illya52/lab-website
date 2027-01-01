import { buildImagePath, buildSrcset, hasImageSet, CARD_SIZES, IMAGE_WIDTHS } from './images.js';
import { setTransitionName, staggerIndex } from './motion.js';
import { requireElement } from './dom.js';
import { formatDate, formatPrice, buildDetailsUrl } from './format.js';
export function createCard(item, template, index = Number.POSITIVE_INFINITY) {
    const fragment = document.importNode(template.content, true);
    const card = requireElement('li', HTMLLIElement, fragment);
    card.dataset.id = item.id;
    card.style.setProperty('--index', String(staggerIndex(index)));
    card.dataset.inStock = String(item.inStock);
    const img = requireElement('.card__image', HTMLImageElement, card);
    if (hasImageSet(item.id)) {
        img.sizes = CARD_SIZES;
        img.srcset = buildSrcset(item.id, IMAGE_WIDTHS);
        img.src = buildImagePath(item.id, 640);
    }
    else {
        img.src = item.image;
    }
    img.width = 640;
    img.height = 480;
    img.loading = index < 2 ? 'eager' : 'lazy';
    if (index === 0)
        img.setAttribute('fetchpriority', 'high');
    img.alt = item.imageAlt;
    setTransitionName(img, item.id);
    requireElement('.badge', HTMLElement, card).textContent = item.category;
    const stockEl = requireElement('[data-stock]', HTMLElement, card);
    stockEl.textContent = item.inStock ? 'В наявності' : 'Немає в наявності';
    stockEl.dataset.inStock = String(item.inStock);
    const titleLink = requireElement('.card__title a', HTMLAnchorElement, card);
    titleLink.textContent = item.title;
    titleLink.href = buildDetailsUrl(item.id);
    requireElement('.card__desc', HTMLElement, card).textContent = item.description;
    const priceEl = requireElement('.card__price', HTMLElement, card);
    priceEl.textContent = '';
    const dataEl = document.createElement('data');
    dataEl.value = String(item.weight);
    dataEl.textContent = `${item.weight} кг`;
    priceEl.append('Вага: ', dataEl);
    const dateEl = requireElement('.card__date', HTMLElement, card);
    const timeEl = document.createElement('time');
    timeEl.dateTime = item.addedAt;
    timeEl.textContent = formatDate(item.addedAt);
    dateEl.append('Додано: ', timeEl);
    const detailsLink = requireElement('.card__details-link', HTMLAnchorElement, card);
    detailsLink.href = buildDetailsUrl(item.id);
    const hidden = document.createElement('span');
    hidden.className = 'visually-hidden';
    hidden.textContent = `: ${item.title}`;
    detailsLink.append(hidden);
    requireElement('[data-action="favorite"]', HTMLButtonElement, card)
        .setAttribute('aria-label', `У вибране: ${item.title}`);
    return card;
}
//# sourceMappingURL=card.js.map