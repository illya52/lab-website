import { afterEach, vi } from 'vitest';

// у jsdom немає об'єкта CSS, а картки використовують CSS.escape
vi.stubGlobal('CSS', { escape: (value: string) => value });

afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    if (typeof localStorage !== 'undefined') localStorage.clear();
});
