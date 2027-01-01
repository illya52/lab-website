import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
    globalIgnores(['dist', 'coverage', 'node_modules', 'js', 'media']),
    {
        files: ['src/**/*.ts', 'tests/**/*.ts', '*.ts'],
        extends: [js.configs.recommended, tseslint.configs.recommended],
        languageOptions: {
            globals: { ...globals.browser, ...globals.node },
            parserOptions: {
                project: ['./tsconfig.json', './tsconfig.node.json'],
                tsconfigRootDir: import.meta.dirname,
            },
        },
        rules: {
            '@typescript-eslint/no-implied-eval': 'error',
            'no-restricted-syntax': [
                'error',
                {
                    selector:
                        'AssignmentExpression > MemberExpression.left[property.name=/^(innerHTML|outerHTML)$/]',
                    message: 'Використовуйте textContent або створення елементів.',
                },
                {
                    selector:
                        'CallExpression[callee.property.name=/^(insertAdjacentHTML|write|writeln)$/]',
                    message: 'Вставлення HTML з рядка заборонено.',
                },
            ],
        },
    },
    {
        // тести готують сталу розмітку-фікстуру: це не вивід даних
        files: ['tests/**/*.ts'],
        rules: { 'no-restricted-syntax': 'off' },
    },
    prettier,
);
