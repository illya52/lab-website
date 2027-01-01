import { toSafeUrl } from './safe-url.js';
import { setTransitionName } from './motion.js';
import { buildImagePath, buildSrcset, hasImageSet } from './images.js';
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
    const picture = document.createElement('picture');
    const img = document.createElement('img');
    img.alt = item.imageAlt;
    img.setAttribute('fetchpriority', 'high');
    if (hasImageSet(item.id)) {
        const addSource = (
            kind: string,
            widths: number[],
            height: number,
            sizes: string,
            media = '',
        ): void => {
            const source = document.createElement('source');
            if (media) source.media = media;
            source.type = 'image/webp';
            source.sizes = sizes;
            source.srcset = buildSrcset(`${item.id}-${kind}`, widths);
            source.width = widths[0] ?? 0;
            source.height = height;
            picture.append(source);
        };
        addSource('wide', [800, 1200], 450, '(width >= 64rem) 20rem, 100vw', '(width >= 40rem)');
        addSource('square', [480, 720], 480, '100vw');
        img.width = 480;
        img.height = 480;
        img.src = buildImagePath(`${item.id}-square`, 480);
    } else {
        img.width = 800;
        img.height = 600;
        img.src = toSafeUrl(item.image, window.location.href) ?? '';
    }
    setTransitionName(img, item.id);
    picture.append(img);
    const figcaption = document.createElement('figcaption');
    figcaption.textContent = `${item.title} — представник породи.`;
    figure.append(picture, figcaption);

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
            tdMale.dataset.label = 'Самець';
            const tdFemale = document.createElement('td');
            tdFemale.className = 'num';
            tdFemale.textContent = row.female;
            tdFemale.dataset.label = 'Самиця';
            tr.append(th, tdMale, tdFemale);
            tbody.append(tr);
        }
        table.append(tbody);
        if (item.sourceUrl !== undefined) {
            const source = document.createElement('p');
            const safe = toSafeUrl(item.sourceUrl, window.location.href);
            if (safe === null) {
                source.textContent = `Джерело: ${item.sourceUrl}`;
            } else {
                const link = document.createElement('a');
                link.href = safe;
                link.textContent = 'Джерело інформації про породу';
                source.append(link);
            }
            tableSection.append(source);
        }

        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'btn btn-secondary stats-toggle';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-controls', 'stats-table');
        toggle.textContent = 'Таблиця показників';
        table.id = 'stats-table';
        table.hidden = true;
        [...tbody.rows].forEach((row, index) => row.style.setProperty('--index', String(index)));
        toggle.addEventListener('click', () => {
            const expanded = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', String(!expanded));
            table.hidden = expanded;
        });
        tableSection.append(tableTitle, toggle, table);
        container.append(tableSection);
    }

    document.title = `${item.title} — Довідник`;
    if (breadcrumbLast) breadcrumbLast.textContent = item.title;
}
