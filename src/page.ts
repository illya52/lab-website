import { initActions } from './actions.js';
import { requireElement } from './dom.js';
import { createSelection, type Selection } from './selection.js';
import { getStorage } from './storage.js';

// спільне для всіх сторінок: лічильники в шапці, кнопки карток, синхронізація вкладок
export function initPage(): { selection: Selection; storage: Storage } {
    const storage = getStorage();
    const selection = createSelection(
        {
            root: document,
            favoritesCounter: requireElement('#favorites-counter', HTMLElement),
            compareCounter: requireElement('#compare-counter', HTMLElement),
            status: requireElement('#storage-status', HTMLElement),
        },
        storage,
    );
    initActions(document.body, selection);
    window.addEventListener('storage', (event) => {
        selection.handleStorage(event.key);
    });
    selection.refresh();
    return { selection, storage };
}
