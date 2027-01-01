import type { Breed } from '../src/types/breed.js';

export function makeBreed(patch: Partial<Breed> = {}): Breed {
    return {
        id: 'beagle',
        title: 'Бігль',
        category: 'Середня',
        weight: 12,
        lifespan: 13,
        addedAt: '2026-02-01',
        description: 'Веселий мисливець',
        inStock: true,
        hypoallergenic: false,
        image: 'images/beagle-800.jpg',
        imageAlt: 'Бігль',
        stats: [{ label: 'Вага', male: '13 кг', female: '11 кг' }],
        ...patch,
    };
}

export const BREEDS: readonly Breed[] = [
    makeBreed(),
    makeBreed({
        id: 'poodle',
        title: 'Пудель',
        category: 'Мала',
        weight: 6,
        lifespan: 15,
        addedAt: '2026-03-01',
        description: 'Розумний пес, майже не линяє',
        hypoallergenic: true,
    }),
    makeBreed({
        id: 'greatdane',
        title: 'Дог',
        category: 'Гігантська',
        weight: 60,
        lifespan: 9,
        addedAt: '2026-01-01',
        description: 'Спокійний велетень',
        inStock: false,
    }),
];
