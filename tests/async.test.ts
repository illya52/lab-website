import { describe, expect, it, vi } from 'vitest';
import { debounce } from '../src/debounce.js';
import { delay } from '../src/delay.js';
import { HttpError, NetworkError } from '../src/errors.js';
import { createLatestRequest } from '../src/latest-request.js';
import { backoffDelay, isRetryable, retry } from '../src/retry.js';

describe('debounce', () => {
    it('викликає функцію один раз з останнім аргументом', () => {
        vi.useFakeTimers();
        const callback = vi.fn();
        const run = debounce(callback, 250);
        run('а');
        run('аб');
        vi.advanceTimersByTime(249);
        expect(callback).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);
        expect(callback).toHaveBeenCalledExactlyOnceWith('аб');
    });
});

describe('delay', () => {
    it('відхиляється, якщо скасовано до запуску', async () => {
        await expect(delay(1000, AbortSignal.abort())).rejects.toMatchObject({
            name: 'AbortError',
        });
    });

    it('відхиляється, якщо скасовано під час очікування', async () => {
        const controller = new AbortController();
        const result = delay(1000, controller.signal);
        controller.abort();
        await expect(result).rejects.toMatchObject({ name: 'AbortError' });
    });

    it('передає TimeoutError', async () => {
        await expect(delay(1000, AbortSignal.timeout(20))).rejects.toMatchObject({
            name: 'TimeoutError',
        });
    });
});

describe('createLatestRequest', () => {
    it('скасовує попередній сигнал', () => {
        const next = createLatestRequest();
        const first = next();
        const second = next();
        expect(first.aborted).toBe(true);
        expect(second.aborted).toBe(false);
    });
});

describe('повтор запитів', () => {
    const cases: [Error, boolean][] = [
        [new NetworkError(), true],
        [new HttpError(503, '/x'), true],
        [new HttpError(429, '/x'), true],
        [new HttpError(404, '/x'), false],
        [new Error('інше'), false],
    ];

    it.each(cases)('%s можна повторити: %s', (error, expected) => {
        expect(isRetryable(error)).toBe(expected);
    });

    it('подвоює паузу з кожною спробою', () => {
        expect(backoffDelay(1, 500, () => 1)).toBe(500);
        expect(backoffDelay(2, 500, () => 1)).toBe(1000);
    });

    it('здається після останньої спроби', async () => {
        const operation = vi.fn(() => Promise.reject(new NetworkError()));
        const result = retry(operation, { attempts: 2, baseDelayMs: 1 });
        await expect(result).rejects.toBeInstanceOf(NetworkError);
        expect(operation).toHaveBeenCalledTimes(2);
    });
});
