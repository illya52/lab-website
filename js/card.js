import { formatDate, buildDetailsUrl } from './format.js';
export function createCard(item, template) {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector('.card');
    card.dataset.id = item.id;
    card.dataset.inStock = String(item.inStock);
    const img = card.querySelector('.card__image');
    img.src = item.image;
    img.alt = item.imageAlt;
    card.querySelector('.badge').textContent = item.category;
    const stockEl = card.querySelector('[data-stock]');
    stockEl.textContent = item.inStock ? 'В наявності' : 'Немає в наявності';
    stockEl.dataset.inStock = String(item.inStock);
    card.querySelector('.card__title a').textContent = item.title;
    card.querySelector('.card__title a').href = buildDetailsUrl(item.id);
    card.querySelector('.card__desc').textContent = item.description;
    const priceEl = card.querySelector('.card__price');
    priceEl.innerHTML = '';
    const dataEl = document.createElement('data');
    dataEl.value = item.weight;
    dataEl.textContent = `${item.weight} кг`;
    priceEl.append('Вага: ', dataEl);
    const dateEl = card.querySelector('.card__date');
    const timeEl = document.createElement('time');
    timeEl.dateTime = item.addedAt;
    timeEl.textContent = formatDate(item.addedAt);
    dateEl.append('Додано: ', timeEl);
    const detailsLink = card.querySelector('.card__details-link');
    if (detailsLink) {
        detailsLink.href = buildDetailsUrl(item.id);
    }
    return fragment.firstElementChild;
}
//# sourceMappingURL=card.js.map