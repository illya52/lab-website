import { formatPrice } from './format.js';
import { pluralize } from './format.js';
export function renderStats(container, stats) {
    if (!container)
        return;
    container.replaceChildren();
    const addPair = (label, value) => {
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = value;
        container.append(dt, dd);
    };
    addPair('Кількість позицій', String(stats.count));
    addPair('Середня вага', stats.average === null ? '—' : `${stats.average.toFixed(1)} кг`);
    addPair('Найлегша', stats.min === null ? '—' : `${stats.min} кг`);
    addPair('Найважча', stats.max === null ? '—' : `${stats.max} кг`);
    addPair('Гіпоалергенних', String(stats.hypo));
}
//# sourceMappingURL=stats.js.map