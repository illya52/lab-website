import { buildImagePath, buildSrcset, CARD_SIZES } from './images.js';
import { staggerIndex, MAX_STAGGER } from './motion.js';
import { delay } from './delay.js';
import { createMockService } from './mock-service.js';
import { loadDetails } from './details-loader.js';
import { createLatestRequest } from './latest-request.js';
import { ServiceError, NotFoundError } from './errors.js';
import { parseList, isBreed } from './parse.js';

async function captureError(promise: Promise<unknown>): Promise<unknown> {
    try {
        await promise;
        return null;
    } catch (error) {
        return error;
    }
}

async function checkDelay(): Promise<void> {
    const ctrl1 = new AbortController();
    ctrl1.abort();
    const err1 = await captureError(delay(1000, ctrl1.signal));
    console.assert(err1 instanceof DOMException, 'delay: скасовано до запуску');

    const ctrl2 = new AbortController();
    setTimeout(() => ctrl2.abort(), 50);
    const err2 = await captureError(delay(1000, ctrl2.signal));
    console.assert(err2 instanceof DOMException, 'delay: скасовано під час очікування');

    const err3 = await captureError(delay(1000, AbortSignal.timeout(50)));
    console.assert(err3 instanceof DOMException && err3.name === 'TimeoutError', 'delay: TimeoutError');
}

async function checkService(): Promise<void> {
    const service = createMockService({ minDelayMs: 1, maxDelayMs: 1, failureRate: 0, random: () => 0.5 });

    const breeds = await service.getBreeds();
    console.assert(breeds.length > 0, 'getBreeds: має повернути позиції');

    const missing = await captureError(service.getBreed('x9'));
    console.assert(missing instanceof NotFoundError && missing.id === 'x9', 'getBreed: NotFoundError x9');

    const failing = createMockService({ minDelayMs: 1, maxDelayMs: 1, failureRate: 1, random: () => 0 });
    const failErr = await captureError(failing.getBreeds());
    console.assert(failErr instanceof ServiceError && !(failErr instanceof NotFoundError), 'failureRate 1: ServiceError');
}

function checkParse(): void {
    try { parseList('not-json-array', isBreed); console.assert(false, 'parseList: не JSON — помилка'); } catch (error) { console.assert(error instanceof SyntaxError, 'parseList: SyntaxError'); }
    console.assert(parseList('{"a":1}', isBreed).length === 0, 'parseList: об\'єкт — 0');
    console.assert(parseList('[{"id":"x"}]', isBreed).length === 0, 'parseList: некоректний елемент — відкинуто');
}

async function checkDetails(): Promise<void> {
    const service = createMockService({ minDelayMs: 1, maxDelayMs: 1, failureRate: 0, random: () => 0.5 });
    const data = await loadDetails(service, 'labrador');
    console.assert(data.item.id === 'labrador', 'loadDetails: позиція labrador');
    console.assert(Array.isArray(data.reviews), 'loadDetails: відгуки масив');
    console.assert(data.related.every((b) => b.id !== 'labrador'), 'loadDetails: related без себе');

    const noReviewsService = {
        ...service,
        getReviews: (): Promise<never> => Promise.reject(new Error('boom')),
    };
    const noReviews = await loadDetails(noReviewsService, 'labrador');
    console.assert(noReviews.reviews === null, 'loadDetails: відгуки null при збої');

    const missing = await captureError(loadDetails(service, 'x9'));
    console.assert(missing instanceof NotFoundError, 'loadDetails: NotFoundError x9');
}

async function checkLatestRequest(): Promise<void> {
    const nextSignal = createLatestRequest();
    const s1 = nextSignal();
    const s2 = nextSignal();
    console.assert(s1.aborted === true, 'latest: перший сигнал скасовано');
    console.assert(s2.aborted === false, 'latest: другий активний');
}

async function checkPerformance(): Promise<void> {
    const service = createMockService({ minDelayMs: 100, maxDelayMs: 100, failureRate: 0, random: () => 0.5 });
    const startSeq = performance.now();
    await service.getBreeds();
    await service.getBreeds();
    await service.getBreeds();
    const seq = performance.now() - startSeq;

    const startPar = performance.now();
    await Promise.all([service.getBreeds(), service.getBreeds(), service.getBreeds()]);
    const par = performance.now() - startPar;

    console.log(`Послідовно: ${seq.toFixed(0)} мс, паралельно: ${par.toFixed(0)} мс`);
    console.assert(par < seq / 2, 'Паралельно щонайменше вдвічі швидше');
}

function checkImages(): void {
    console.assert(buildImagePath('a b', 320) === 'images/a%20b-320.webp', 'шлях із пробілом');
    console.assert(buildSrcset('x', [320, 640]) === 'images/x-320.webp 320w, images/x-640.webp 640w', 'порядок і формат srcset');
    console.assert(buildSrcset('x', []) === '', 'порожній перелік ширин');
    console.assert(CARD_SIZES === '(width >= 75rem) 18rem, (width >= 64rem) 22rem, (width >= 40rem) 50vw, 100vw', 'sizes');
}

async function main(): Promise<void> {
    checkImages();
    console.assert(staggerIndex(0) === 0 && staggerIndex(2) === 2, 'staggerIndex: малі індекси');
    console.assert(staggerIndex(20) === MAX_STAGGER && staggerIndex(Infinity) === MAX_STAGGER, 'staggerIndex: обмеження');
    await checkDelay();
    await checkService();
    checkParse();
    await checkDetails();
    await checkLatestRequest();

    await checkPerformance();
}

await main();