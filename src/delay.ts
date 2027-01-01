export function delay(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(signal.reason);
            return;
        }

        const handleAbort = (): void => {
            clearTimeout(timerId);
            reject(signal?.reason);
        };

        const timerId = setTimeout(() => {
            signal?.removeEventListener('abort', handleAbort);
            resolve();
        }, ms);

        signal?.addEventListener('abort', handleAbort, { once: true });
    });
}
