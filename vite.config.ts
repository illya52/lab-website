import { cpSync, existsSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { contentSecurityPolicy } from './csp-plugin';

const pages = [
    '404.html',
    'about.html',
    'admin-edit.html',
    'admin.html',
    'details-beagle.html',
    'details-bordercollie.html',
    'details-labrador.html',
    'details-poodle.html',
    'details-vivcharka.html',
    'details-yorkie.html',
    'details.html',
    'index.html',
];

// файли, шляхи до яких складаються в коді, Vite сам не побачить
function copyStatic(): Plugin {
    return {
        name: 'copy-static',
        apply: 'build',
        closeBundle() {
            for (const path of ['images', 'media', 'favicon.svg', 'robots.txt', 'sitemap.xml']) {
                if (existsSync(path)) cpSync(path, `dist/${path}`, { recursive: true });
            }
        },
    };
}

export default defineConfig({
    base: '/lab-website/',
    plugins: [contentSecurityPolicy('http://localhost:3000'), copyStatic()],
    build: { rolldownOptions: { input: pages } },
});
