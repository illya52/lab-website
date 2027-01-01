import { expect, test } from 'vitest';
import { createHash } from 'node:crypto';
import { toSafeUrl } from '../src/safe-url';
import { hashInlineScripts, buildPolicy } from '../csp-plugin';

const base = 'https://example.org/lab-website/';

test('toSafeUrl відхиляє небезпечні адреси', () => {
    for (const value of [
        'javascript:alert(1)',
        'JavaScript:alert(1)',
        ' javascript:alert(1)',
        'data:text/html,x',
        'http://[',
    ]) {
        expect(toSafeUrl(value, base), value).toBeNull();
    }
});

test('toSafeUrl приймає абсолютну й відносну адреси', () => {
    expect(toSafeUrl('https://www.fci.be/', base)).toBe('https://www.fci.be/');
    expect(toSafeUrl('images/a.webp', base)).toBe(`${base}images/a.webp`);
});

test('хеш відомого скрипту', () => {
    const expected = createHash('sha256').update('alert(1)').digest('base64');
    expect(hashInlineScripts('<script>alert(1)</script>')).toEqual([`'sha256-${expected}'`]);
});

test('сторінка без вбудованих скриптів', () => {
    expect(hashInlineScripts('<script type="module" src="a.js"></script>')).toEqual([]);
});

test('політика має всі директиви й не має unsafe', () => {
    const policy = buildPolicy([], 'http://localhost:3000');
    for (const name of [
        'default-src',
        'script-src',
        'style-src',
        'img-src',
        'connect-src',
        'object-src',
        'base-uri',
        'form-action',
    ]) {
        expect(policy, name).toContain(`${name} `);
    }
    expect(policy).not.toContain('unsafe-');
});
