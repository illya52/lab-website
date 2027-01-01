import { isCardAction } from './guards.js';
import type { CardAction } from './guards.js';

let favoriteCount = 0;

export function initActions(listEl: HTMLUListElement, counterEl: HTMLElement | null): void {
    listEl.addEventListener('click', (event) => handleCatalogClick(event, listEl, counterEl));
}

function handleCatalogClick(
    event: MouseEvent,
    list: HTMLElement,
    counterEl: HTMLElement | null,
): void {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    if (!list.contains(button)) return;

    const card = button.closest('.card');
    const action = button.dataset.action;
    if (card === null || !isCardAction(action)) return;
    runAction(action, button, card, counterEl);
}

function runAction(
    action: CardAction,
    button: HTMLButtonElement,
    card: Element,
    counterEl: HTMLElement | null,
): void {
    switch (action) {
        case 'favorite':
            toggleFavorite(button, counterEl);
            break;
        case 'toggle-description':
            toggleDescription(button, card);
            break;
        default: {
            const unreachable: never = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}

function toggleFavorite(button: HTMLButtonElement, counterEl: HTMLElement | null): void {
    const pressed = button.getAttribute('aria-pressed') === 'true';
    button.setAttribute('aria-pressed', String(!pressed));
    button.textContent = !pressed ? '★ У вибраному' : '☆ У вибране';
    const title = button.closest('.card')?.querySelector('.card__title')?.textContent ?? '';
    button.setAttribute('aria-label', `${!pressed ? 'У вибраному' : 'У вибране'}: ${title}`);
    favoriteCount += !pressed ? 1 : -1;
    if (counterEl) updateCounter(counterEl);
}

function toggleDescription(button: HTMLButtonElement, card: Element): void {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    const descId = button.getAttribute('aria-controls');
    const descEl = descId ? document.getElementById(descId) : null;
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = !expanded ? 'Сховати опис' : 'Показати опис';
    if (descEl) descEl.hidden = expanded;
}

function updateCounter(el: HTMLElement): void {
    const rules = new Intl.PluralRules('uk-UA');
    const word = rules.select(favoriteCount) === 'one' ? 'порода'
        : rules.select(favoriteCount) === 'few' ? 'породи' : 'порід';
    el.textContent = `У вибраному: ${favoriteCount} ${word}`;
}