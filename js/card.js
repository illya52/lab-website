import { buildImagePath, buildSrcset, hasImageSet, CARD_SIZES, IMAGE_WIDTHS } from './images.js';
import { requireElement } from './dom.js';
import { formatDate, formatPrice, buildDetailsUrl } from './format.js';
export function createCard(item, template) {
    const fragment = document.importNode(template.content, true);
    const card = requireElement('li', HTMLLIElement, fragment);
    card.dataset.id = item.id;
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
    img.loading = 'lazy';
    img.alt = item.imageAlt;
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
    return card;
}
//# sourceMappingURL=card.js.map