function abortReason(signal: AbortSignal | undefined): Error {
    const reason: unknown = signal?.reason;
    return reason instanceof Error ? reason : new DOMException('Скасовано', 'AbortError');
}

export function delay(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(abortReason(signal));
            return;
        }

        const handleAbort = (): void => {
            clearTimeout(timerId);
            reject(abortReason(signal));
        };

        const timerId = setTimeout(() => {
            signal?.removeEventListener('abort', handleAbort);
            resolve();
        }, ms);

        signal?.addEventListener('abort', handleAbort, { once: true });
    });
}
