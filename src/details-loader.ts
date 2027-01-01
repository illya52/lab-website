import type { Breed } from './types/breed.js';
import type { Review } from './types/review.js';
import type { BreedService } from './menu-service.js';

export interface DetailsData {
    item: Breed;
    reviews: readonly Review[] | null;
    related: readonly Breed[];
}

export async function loadDetails(
    service: BreedService,
    id: string,
    signal?: AbortSignal,
): Promise<DetailsData> {
    const [itemResult, reviewsResult] = await Promise.allSettled([
        service.getBreed(id, signal),
        service.getReviews(id, signal),
    ]);

    if (itemResult.status === 'rejected') {
        throw itemResult.reason;
    }

    const item = itemResult.value;
    const sameGroup = await service.getBreedsByGroup(item.category, signal);

    return {
        item,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        related: sameGroup.filter((other) => other.id !== item.id),
    };
}
