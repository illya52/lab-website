// @vitest-environment node
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { includePartials, markCurrentPage, readPartial } from '../../html-partials.js';

const PARTIALS: Record<string, string> = {
    'site-header.html': '<nav><a href="index.html">Каталог</a><a href="about.html">Про</a></nav>',
};

function load(name: string): string {
    const partial = PARTIALS[name];
    if (partial === undefined) throw new Error(`Немає фрагмента ${name}`);
    return partial;
}

describe('includePartials', () => {
    it('підставляє фрагмент і позначає лише поточне посилання', () => {
        const html = includePartials('<!-- include: site-header.html -->', 'index.html', load);
        expect(html).toContain('<a href="index.html" aria-current="page">');
        expect(html).toContain('<a href="about.html">');
    });

    it('зупиняється, якщо фрагмента немає', () => {
        expect(() => includePartials('<!-- include: x.html -->', 'a.html', load)).toThrow('x.html');
    });

    it('не змінює сторінку без директив', () => {
        expect(includePartials('<p>ok</p>', 'index.html', load)).toBe('<p>ok</p>');
    });

    it('не приймає шлях у директиві', () => {
        const html = '<!-- include: ../secret.html -->';
        expect(includePartials(html, 'index.html', load)).toBe(html);
    });

    it('markCurrentPage не чіпає інші сторінки', () => {
        expect(markCurrentPage('<a href="about.html">', 'index.html')).toBe(
            '<a href="about.html">',
        );
    });

    it('readPartial повідомляє про відсутній файл', () => {
        expect(() => readPartial(resolve('partials'), 'none.html')).toThrow('ENOENT');
    });
});
