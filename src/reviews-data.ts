import type { Review } from './types/review.js';

export const reviews: readonly Review[] = [
    {
        id: 'r1',
        breedId: 'labrador',
        author: 'Ірина',
        rating: 5,
        text: 'Дуже доброзичливий і розумний пес. Ідеальний для сім\'ї з дітьми.',
        createdAt: '2026-03-20',
    },
    {
        id: 'r2',
        breedId: 'labrador',
        author: 'Тарас',
        rating: 4,
        text: 'Активний, потребує багато прогулянок. Але характер чудовий.',
        createdAt: '2026-05-11',
    },
    {
        id: 'r3',
        breedId: 'beagle',
        author: 'Олена',
        rating: 5,
        text: 'Веселий і невтомний мисливець. Гострий нюх і чудовий компаньйон.',
        createdAt: '2026-04-02',
    },
    {
        id: 'r4',
        breedId: 'beagle',
        author: 'Андрій',
        rating: 4,
        text: 'Потребує регулярних прогулянок, але дуже відданий.',
        createdAt: '2026-06-15',
    },
    {
        id: 'r5',
        breedId: 'poodle',
        author: 'Марія',
        rating: 5,
        text: 'Майже не линяє, тому підходить людям з алергією. Дуже розумний.',
        createdAt: '2026-02-10',
    },
    {
        id: 'r6',
        breedId: 'vivcharka',
        author: 'Сергій',
        rating: 5,
        text: 'Вірний і працьовитий пес. Чудово підходить для служби.',
        createdAt: '2026-03-05',
    },
];