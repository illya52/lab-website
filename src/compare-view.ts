import type { Breed } from './types/breed.js';

const ROWS: readonly (readonly [string, (item: Breed) => string])[] = [
    ['Розмірна група', (item) => item.category],
    ['Середня вага', (item) => `${item.weight} кг`],
    ['Тривалість життя', (item) => `${item.lifespan} років`],
    ['Гіпоалергенність', (item) => (item.hypoallergenic ? 'Так' : 'Ні')],
];

export function renderComparison(
    container: HTMLElement,
    ids: readonly string[],
    breeds: readonly Breed[],
): void {
    const selected = ids.flatMap((id) => breeds.filter((breed) => breed.id === id));
    if (selected.length === 0) {
        const hint = document.createElement('p');
        hint.textContent = 'Позначте до трьох порід кнопкою «Порівняти».';
        container.replaceChildren(hint);
        return;
    }

    const table = document.createElement('table');
    table.className = 'data-table compare-table';
    table.createCaption().textContent = 'Порівняння вибраних порід';

    const head = table.createTHead().insertRow();
    const corner = document.createElement('td');
    head.append(corner);
    for (const breed of selected) {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = breed.title;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'btn btn-secondary';
        remove.dataset.action = 'compare';
        remove.dataset.id = breed.id;
        remove.setAttribute('aria-pressed', 'true');
        remove.setAttribute('aria-label', `Прибрати з порівняння: ${breed.title}`);
        remove.textContent = '✕';
        th.append(' ', remove);
        head.append(th);
    }

    const body = table.createTBody();
    for (const [label, read] of ROWS) {
        const row = body.insertRow();
        const th = document.createElement('th');
        th.scope = 'row';
        th.textContent = label;
        row.append(th);
        for (const breed of selected) row.insertCell().textContent = read(breed);
    }

    const scroll = document.createElement('div');
    scroll.className = 'table-scroll';
    scroll.append(table);
    container.replaceChildren(scroll);
}
