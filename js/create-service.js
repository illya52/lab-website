import { createHttpService } from './http-service.js';
import { createMockService, DEFAULT_MOCK_OPTIONS } from './mock-service.js';
import { API_BASE_URL } from './config.js';
import { dogs } from './data.js';
import { reviews } from './reviews-data.js';
export function createService(source) {
    switch (source) {
        case 'api':
            return createHttpService(API_BASE_URL);
        case 'mock':
            return createMockService(DEFAULT_MOCK_OPTIONS);
        default: {
            const neverValue = source;
            return neverValue;
        }
    }
}
//# sourceMappingURL=create-service.js.map