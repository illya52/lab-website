import { describe, expect, it, vi } from 'vitest';
import { loadDetails } from '../src/details-loader.js';
import { NotFoundError, ServiceError } from '../src/errors.js';
import { createMockService } from '../src/mock-service.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';
import { makeBreed } from './fixtures.js';

const fast = { minDelayMs: 1, maxDelayMs: 1, failureRate: 0, random: () => 0.5 };

describe('імітація сервісу', () => {
    it('повертає породи й сторінку каталогу', async () => {
        const service = createMockService(fast);
        await expect(service.getBreeds()).resolves.not.toHaveLength(0);
        await expect(service.getPage(DEFAULT_QUERY)).resolves.toMatchObject({ page: 1 });
        await expect(service.searchBreeds('бігль')).resolves.not.toHaveLength(0);
    });

    it('кидає NotFoundError для невідомої породи', async () => {
        await expect(createMockService(fast).getBreed('x9')).rejects.toMatchObject({ id: 'x9' });
    });

    it('кидає ServiceError за failureRate 1', async () => {
        const service = createMockService({ ...fast, failureRate: 1, random: () => 0 });
        await expect(service.getBreeds()).rejects.toBeInstanceOf(ServiceError);
    });

    it('створює, змінює й видаляє породу', async () => {
        const service = createMockService({ ...fast, newId: () => 'new' });
        await service.createItem(makeBreed({ title: 'Нова' }));
        await expect(service.updateItem('new', { weight: 5 })).resolves.toMatchObject({
            weight: 5,
        });
        await service.deleteItem('new');
        await expect(service.deleteItem('new')).rejects.toBeInstanceOf(NotFoundError);
    });

    it('виконує паралельні запити одночасно', async () => {
        vi.useFakeTimers();
        const service = createMockService({ ...fast, minDelayMs: 100, maxDelayMs: 100 });
        const all = Promise.all([service.getBreeds(), service.getBreeds(), service.getBreeds()]);
        await vi.advanceTimersByTimeAsync(100);
        await expect(all).resolves.toHaveLength(3);
    });
});

describe('loadDetails', () => {
    it('повертає породу, відгуки й схожі без неї самої', async () => {
        const data = await loadDetails(createMockService(fast), 'labrador');
        expect(data.item.id).toBe('labrador');
        expect(Array.isArray(data.reviews)).toBe(true);
        expect(data.related.map((breed) => breed.id)).not.toContain('labrador');
    });

    it('повертає reviews null, якщо відгуки не завантажилися', async () => {
        const service = {
            ...createMockService(fast),
            getReviews: () => Promise.reject(new Error('boom')),
        };
        await expect(loadDetails(service, 'labrador')).resolves.toMatchObject({ reviews: null });
    });

    it('кидає NotFoundError для невідомої породи', async () => {
        await expect(loadDetails(createMockService(fast), 'x9')).rejects.toBeInstanceOf(
            NotFoundError,
        );
    });
});
