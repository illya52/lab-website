import { isCardAction } from './guards.js';
import type { CardAction } from './guards.js';
import type { Selection } from './selection.js';

function toggleDescription(button: HTMLButtonElement): void {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    const descId = button.getAttribute('aria-controls');
    const description = descId === null ? null : document.getElementById(descId);
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? 'Показати опис' : 'Сховати опис';
    if (description) description.hidden = expanded;
}

function runAction(action: CardAction, button: HTMLButtonElement, selection: Selection): void {
    const id = button.dataset.id;
    switch (action) {
        case 'favorite':
            if (id !== undefined) selection.toggleFavorite(id);
            break;
        case 'compare':
            if (id !== undefined) selection.toggleCompare(id);
            break;
        case 'toggle-description':
            toggleDescription(button);
            break;
        default: {
            const unreachable: never = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}

export function initActions(root: HTMLElement, selection: Selection): void {
    root.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest('[data-action]');
        if (!(button instanceof HTMLButtonElement)) return;
        const action = button.dataset.action;
        if (!isCardAction(action)) return;
        runAction(action, button, selection);
    });
}
