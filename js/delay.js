export function delay(ms, signal) {
    return new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(signal.reason);
            return;
        }
        const handleAbort = () => {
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
//# sourceMappingURL=delay.js.map