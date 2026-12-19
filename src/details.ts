import type { Breed } from './types/breed.js';
import type { LookupResult } from './collection.js';
import { formatDate } from './format.js';

export function renderDetails(
    result: LookupResult,
    container: HTMLElement,
    breadcrumbLast: HTMLElement | null,
): void {
    container.replaceChildren();

    if (result.status === 'not-found') {
        const h1 = document.createElement('h1');
        h1.textContent = 'Позицію не знайдено';
        const p = document.createElement('p');
        p.textContent = 'Позицію не знайдено. Перевірте адресу або поверніться до каталогу.';
        const a = document.createElement('a');
        a.href = 'index.html';
        a.textContent = 'Назад до каталогу';
        container.append(h1, p, a);
        document.title = 'Позицію не знайдено — Довідник';
        if (breadcrumbLast) breadcrumbLast.textContent = 'Позицію не знайдено';
        return;
    }

    const item = result.item;
    const h1 = document.createElement('h1');
    h1.className = 'details-title';
    h1.textContent = item.title;
    container.append(h1);

    const top = document.createElement('div');
    top.className = 'details-top';

    const figure = document.createElement('figure');
    figure.className = 'details-figure';
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.imageAlt;
    img.width = 800;
    img.height = 600;
    const figcaption = document.createElement('figcaption');
    figcaption.textContent = `${item.title} — представник породи.`;
    figure.append(img, figcaption);

    const dl = document.createElement('dl');
    dl.className = 'details-dl';
    const addPair = (dtText: string, ddNode: Node): void => {
        const dt = document.createElement('dt');
        dt.textContent = dtText;
        const dd = document.createElement('dd');
        dd.append(ddNode);
        dl.append(dt, dd);
    };
    addPair('Категорія', document.createTextNode(item.category));
    const weightData = document.createElement('data');
    weightData.value = String(item.weight);
    weightData.textContent = `${item.weight} кг`;
    addPair('Середня вага', weightData);
    const lifeData = document.createElement('data');
    lifeData.value = String(item.lifespan);
    lifeData.textContent = `${item.lifespan} років`;
    addPair('Тривалість життя', lifeData);
    addPair('Гіпоалергенність', document.createTextNode(item.hypoallergenic ? 'Так' : 'Ні'));
    const timeEl = document.createElement('time');
    timeEl.dateTime = item.addedAt;
    timeEl.textContent = formatDate(item.addedAt);
    addPair('Дата додавання', timeEl);

    top.append(figure, dl);
    container.append(top);

    const descSection = document.createElement('section');
    descSection.className = 'mb-l';
    const descTitle = document.createElement('h2');
    descTitle.textContent = 'Опис';
    const descText = document.createElement('p');
    descText.textContent = item.description;
    descSection.append(descTitle, descText);
    container.append(descSection);

    if (item.stats.length > 0) {
        const tableSection = document.createElement('section');
        tableSection.className = 'mb-l';
        const tableTitle = document.createElement('h2');
        tableTitle.textContent = 'Порівняння показників за статтю';
        const table = document.createElement('table');
        table.className = 'data-table';
        const caption = document.createElement('caption');
        caption.textContent = `Середні показники: ${item.title}`;
        table.append(caption);

        const thead = document.createElement('thead');
        const headRow = document.createElement('tr');
        for (const text of ['Показник', 'Самець', 'Самиця']) {
            const th = document.createElement('th');
            th.scope = 'col';
            th.textContent = text;
            headRow.append(th);
        }
        thead.append(headRow);
        table.append(thead);

        const tbody = document.createElement('tbody');
        for (const row of item.stats) {
            const tr = document.createElement('tr');
            const th = document.createElement('th');
            th.scope = 'row';
            th.textContent = row.label;
            const tdMale = document.createElement('td');
            tdMale.className = 'num';
            tdMale.textContent = row.male;
            const tdFemale = document.createElement('td');
            tdFemale.className = 'num';
            tdFemale.textContent = row.female;
            tr.append(th, tdMale, tdFemale);
            tbody.append(tr);
        }
        table.append(tbody);
        tableSection.append(tableTitle, table);
        container.append(tableSection);
    }

    document.title = `${item.title} — Довідник`;
    if (breadcrumbLast) breadcrumbLast.textContent = item.title;
}