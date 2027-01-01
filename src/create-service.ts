import type { BreedService } from './menu-service.js';
import { createHttpService } from './http-service.js';
import { createMockService, DEFAULT_MOCK_OPTIONS } from './mock-service.js';
import { API_BASE_URL } from './config.js';
import type { DataSource } from './config.js';

export function createService(source: DataSource): BreedService {
    switch (source) {
        case 'api':
            return createHttpService(API_BASE_URL);
        case 'mock':
            return createMockService(DEFAULT_MOCK_OPTIONS);
        default: {
            const neverValue: never = source;
            throw new Error(`Невідоме джерело даних ${String(neverValue)}`);
        }
    }
}
