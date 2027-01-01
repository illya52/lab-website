export function renderStats(
    container: HTMLDListElement,
    stats: {
        count: number;
        average: number | null;
        min: number | null;
        max: number | null;
        hypo: number;
    },
): void {
    container.replaceChildren();

    const addPair = (label: string, value: string): void => {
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
