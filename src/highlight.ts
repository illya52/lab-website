import { normalize } from './collection.js';

export function createHighlightedText(text: string, query: string): (string | HTMLElement)[] {
    const needle = normalize(query);
    if (needle === '') return [text];
    const lower = text.toLocaleLowerCase('uk-UA');
    const index = lower.indexOf(needle);
    if (index === -1) return [text];
    const mark = document.createElement('mark');
    mark.textContent = text.slice(index, index + needle.length);
    return [text.slice(0, index), mark, text.slice(index + needle.length)];
}
