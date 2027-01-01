import type { Breed } from './breed.js';

export interface ValidationContext {
    items: readonly Breed[];
    currentId: string | null;
    today: string;
    tomorrow?: string;
    lifespanMin?: string;
    lifespanMax?: string;
}

export type Validator = (value: string, context: ValidationContext) => string;
