import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { htmlPartials } from './html-partials.js';

const PAGES = [
    'index',
    'about',
    'details',
    'admin',
    'admin-edit',
    'details-beagle',
    'details-bordercollie',
    'details-labrador',
    'details-poodle',
    'details-vivcharka',
    'details-yorkie',
];

export default defineConfig({
    base: './',
    plugins: [htmlPartials(resolve(import.meta.dirname, 'partials'))],
    build: {
        rolldownOptions: {
            input: Object.fromEntries(PAGES.map((page) => [page, `${page}.html`])),
        },
    },
    test: {
        environment: 'jsdom',
        // одне середовище jsdom на потік: швидше й без підказки про продуктивність у виводі
        pool: 'vmThreads',
        setupFiles: ['tests/setup.ts'],
        coverage: {
            include: ['src/**/*.ts'],
            exclude: [
                'src/types/**',
                'src/*page.ts',
                'src/main.ts',
                'src/data.ts',
                'src/reviews-data.ts',
            ],
            thresholds: { lines: 80 },
        },
    },
});
