export function delay(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- зберігаємо причину скасування (AbortError чи TimeoutError) без підміни
            reject(signal.reason);
            return;
        }

        const handleAbort = (): void => {
            clearTimeout(timerId);
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- зберігаємо причину скасування (AbortError чи TimeoutError) без підміни
            reject(signal?.reason);
        };

        const timerId = setTimeout(() => {
            signal?.removeEventListener('abort', handleAbort);
            resolve();
        }, ms);

        signal?.addEventListener('abort', handleAbort, { once: true });
    });
}
