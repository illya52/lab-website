import type { Breed, SizeGroup, NewBreed } from './types/breed.js';
import type { BreedPatch } from './types/breed-patch.js';
import type { Review } from './types/review.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';

export interface BreedService {
    getBreeds(signal?: AbortSignal): Promise<readonly Breed[]>;
    getBreed(id: string, signal?: AbortSignal): Promise<Breed>;
    getBreedsByGroup(group: SizeGroup, signal?: AbortSignal): Promise<readonly Breed[]>;
    searchBreeds(query: string, signal?: AbortSignal): Promise<readonly Breed[]>;
    getReviews(breedId: string, signal?: AbortSignal): Promise<readonly Review[]>;

    getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Breed>>;
    createItem(item: NewBreed, signal?: AbortSignal): Promise<Breed>;
    updateItem(id: string, patch: BreedPatch, signal?: AbortSignal): Promise<Breed>;
    deleteItem(id: string, signal?: AbortSignal): Promise<void>;
}
