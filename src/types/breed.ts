export const SIZE_GROUPS = ['Мала', 'Середня', 'Велика', 'Гігантська'] as const;
export type SizeGroup = (typeof SIZE_GROUPS)[number];

export interface BreedStat {
    label: string;
    male: string;
    female: string;
}

export interface Breed {
    readonly id: string;
    title: string;
    category: SizeGroup;
    weight: number;
    lifespan: number;
    addedAt: string;
    description: string;
    inStock: boolean;
    hypoallergenic: boolean;
    sourceUrl?: string;
    image: string;
    imageAlt: string;
    stats: readonly BreedStat[];
}

export type NewBreed = Omit<Breed, 'id'>;
