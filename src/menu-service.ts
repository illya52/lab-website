import type { Breed, SizeGroup } from './types/breed.js';
import type { Review } from './types/review.js';

export interface BreedService {
    getBreeds(signal?: AbortSignal): Promise<readonly Breed[]>;
    getBreed(id: string, signal?: AbortSignal): Promise<Breed>;
    getBreedsByGroup(group: SizeGroup, signal?: AbortSignal): Promise<readonly Breed[]>;
    searchBreeds(query: string, signal?: AbortSignal): Promise<readonly Breed[]>;
    getReviews(breedId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}