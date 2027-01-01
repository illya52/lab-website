import { THEMES, loadTheme, saveTheme, parseTheme, THEME_KEY, type Theme } from './storage.js';
import { SAVE_FAILED } from './selection.js';

export function applyTheme(root: HTMLElement, theme: Theme): void {
    if (theme === 'system') delete root.dataset.theme;
    else root.dataset.theme = theme;
}

function checkRadio(control: ParentNode, theme: Theme): void {
    for (const radio of control.querySelectorAll<HTMLInputElement>('input[name="theme"]')) {
        radio.checked = THEMES.find((value) => value === radio.value) === theme;
    }
}

export function initTheme(
    control: HTMLElement,
    status: HTMLElement,
    storage: Storage,
    root: HTMLElement = document.documentElement,
): (key: string | null) => void {
    const show = (theme: Theme): void => {
        applyTheme(root, theme);
        checkRadio(control, theme);
    };
    control.addEventListener('change', (event) => {
        if (!(event.target instanceof HTMLInputElement)) return;
        const theme = parseTheme(event.target.value);
        applyTheme(root, theme);
        status.textContent = saveTheme(storage, theme) ? '' : SAVE_FAILED;
    });
    show(loadTheme(storage));
    // повертаємо обробник події storage, щоб тема оновлювалася і в інших вкладках
    return (key) => {
        if (key === null || key === THEME_KEY) show(loadTheme(storage));
    };
}
