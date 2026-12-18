import type { Breed } from './types/breed.js';

export const dogs: readonly Breed[] = [
    {
        id: 'labrador',
        title: 'Лабрадор-ретривер',
        category: 'Велика',
        weight: 30,
        lifespan: 12,
        addedAt: '2026-01-15',
        description: 'Доброзичливий, розумний і активний компаньйон. Ідеальний для сімей з дітьми.',
        inStock: true,
        hypoallergenic: false,
        image: 'images/labrador-800.jpg',
        imageAlt: 'Лабрадор-ретривер — пес золотистого забарвлення',
        stats: [
            { label: 'Зріст у холці', male: '57 см', female: '55 см' },
            { label: 'Вага', male: '32 кг', female: '28 кг' },
            { label: 'Тривалість життя', male: '12 років', female: '13 років' }
        ]
    },
    {
        id: 'vivcharka',
        title: 'Німецька вівчарка',
        category: 'Велика',
        weight: 35,
        lifespan: 11,
        addedAt: '2026-02-03',
        description: 'Вірний, пильний і працьовитий пес. Часто використовується як службова собака.',
        inStock: true,
        hypoallergenic: false,
        image: 'images/vivcharka-800.jpg',
        imageAlt: 'Німецька вівчарка — собака чорно-коричневого забарвлення',
        stats: [
            { label: 'Зріст у холці', male: '62 см', female: '57 см' },
            { label: 'Вага', male: '38 кг', female: '30 кг' },
            { label: 'Тривалість життя', male: '11 років', female: '12 років' }
        ]
    },
    {
        id: 'beagle',
        title: 'Бігль',
        category: 'Середня',
        weight: 10,
        lifespan: 13,
        addedAt: '2026-03-10',
        description: 'Веселий і невтомний мисливець. Має гострий нюх і потребує регулярних прогулянок.',
        inStock: true,
        hypoallergenic: false,
        image: 'images/beagle-800.jpg',
        imageAlt: 'Бігль — пес з триколірним забарвленням і довгими вухами',
        stats: [
            { label: 'Зріст у холці', male: '40 см', female: '36 см' },
            { label: 'Вага', male: '12 кг', female: '10 кг' },
            { label: 'Тривалість життя', male: '13 років', female: '14 років' }
        ]
    },
    {
        id: 'poodle',
        title: 'Пудель',
        category: 'Мала',
        weight: 7,
        lifespan: 14,
        addedAt: '2026-04-01',
        description: 'Розумний і елегантний компаньйон. Майже не линяє, тому підходить людям з алергією.',
        inStock: true,
        hypoallergenic: true,
        image: 'images/poodle-800.jpg',
        imageAlt: 'Пудель — маленький пес з кучерявою шерстю',
        stats: [
            { label: 'Зріст у холці', male: '30 см', female: '28 см' },
            { label: 'Вага', male: '8 кг', female: '6 кг' },
            { label: 'Тривалість життя', male: '14 років', female: '15 років' }
        ]
    },
    {
        id: 'yorkie',
        title: 'Йоркширський тер\'єр',
        category: 'Мала',
        weight: 3,
        lifespan: 15,
        addedAt: '2026-05-12',
        description: 'Маленький, але сміливий пес із характером. Популярний завдяки компактним розмірам.',
        inStock: true,
        hypoallergenic: true,
        image: 'images/yorkie-800.jpg',
        imageAlt: 'Йоркширський тер\'єр — маленький пес з довгою шерстю',
        stats: [
            { label: 'Зріст у холці', male: '20 см', female: '19 см' },
            { label: 'Вага', male: '3.2 кг', female: '2.7 кг' },
            { label: 'Тривалість життя', male: '15 років', female: '16 років' }
        ]
    },
    {
        id: 'bordercollie',
        title: 'Бордер-коллі',
        category: 'Середня',
        weight: 18,
        lifespan: 14,
        addedAt: '2026-06-20',
        description: 'Надзвичайно розумна та енергійна вівчарська порода. Потребує серйозних навантажень.',
        inStock: false,
        hypoallergenic: false,
        image: 'images/bordercollie-800.jpg',
        imageAlt: 'Бордер-коллі — пес з чорно-білим забарвленням',
        stats: [
            { label: 'Зріст у холці', male: '53 см', female: '51 см' },
            { label: 'Вага', male: '20 кг', female: '17 кг' },
            { label: 'Тривалість життя', male: '14 років', female: '15 років' }
        ]
    },
    {
        id: 'spaniel',
        title: 'Кокер-спанієль',
        category: 'Мала',
        weight: 12,
        lifespan: 13,
        addedAt: '2026-07-15',
        description: 'Ласкавий і життєрадісний пес із довгими вухами. Любить дітей і активні ігри.',
        inStock: true,
        hypoallergenic: false,
        image: 'images/koker-spaniel-800.jpg',
        imageAlt: 'Кокер-спанієль — пес із довгими вухами',
        stats: [
            { label: 'Зріст у холці', male: '39 см', female: '36 см' },
            { label: 'Вага', male: '13 кг', female: '11 кг' },
            { label: 'Тривалість життя', male: '12 років', female: '14 років' }
        ]
    },
    {
        id: 'dalmatian',
        title: 'Далматин',
        category: 'Велика',
        weight: 25,
        lifespan: 12,
        addedAt: '2026-08-05',
        description: 'Впізнаваний пес із чорними плямами. Енергійний, відданий і потребує багато руху.',
        inStock: true,
        hypoallergenic: false,
        image: 'images/dalmantin-800.jpg',
        imageAlt: 'Далматин — білий пес із чорними плямами',
        stats: [
            { label: 'Зріст у холці', male: '60 см', female: '56 см' },
            { label: 'Вага', male: '27 кг', female: '24 кг' },
            { label: 'Тривалість життя', male: '12 років', female: '13 років' }
        ]
    },
    {
        id: 'yizhak',
        title: 'Німецький ягдтерєр',
        category: 'Мала',
        weight: 5,
        lifespan: 14,
        addedAt: '2026-09-01',
        description: 'Жвавий та допитливий пес. Любить активні ігри та добре ладнає з дітьми.',
        inStock: true,
        hypoallergenic: false,
        image: 'images/yagterer-800.jpg',
        imageAlt: 'Німецький ягдтерєр — жвавий і допитливий пес',
        stats: [
            { label: 'Зріст у холці', male: '30 см', female: '28 см' },
            { label: 'Вага', male: '5.5 кг', female: '4.5 кг' },
            { label: 'Тривалість життя', male: '13 років', female: '15 років' }
        ]
    },
    {
        id: 'irys',
        title: 'Ірландський сетер',
        category: 'Велика',
        weight: 28,
        lifespan: 12,
        addedAt: '2026-09-10',
        description: 'Енергійний мисливець із рудою шерстю. Потребує простору та активних прогулянок.',
        inStock: true,
        hypoallergenic: false,
        image: 'images/seter-800.jpg',
        imageAlt: 'Ірландський сетер — рудий пес',
        stats: [
            { label: 'Зріст у холці', male: '67 см', female: '62 см' },
            { label: 'Вага', male: '30 кг', female: '26 кг' },
            { label: 'Тривалість життя', male: '11 років', female: '13 років' }
        ]
    },
    {
        id: 'yevraziets',
        title: 'Євразієць',
        category: 'Середня',
        weight: 20,
        lifespan: 13,
        addedAt: '2026-10-01',
        description: 'Вірний і спокійний пес. Добре підходить для сімей із дітьми.',
        inStock: true,
        hypoallergenic: false,
        image: 'images/eu-800.jpg',
        imageAlt: 'Євразієць — середній пес',
        stats: [
            { label: 'Зріст у холці', male: '55 см', female: '52 см' },
            { label: 'Вага', male: '22 кг', female: '18 кг' },
            { label: 'Тривалість життя', male: '12 років', female: '14 років' }
        ]
    },
    {
        id: 'gudzyk',
        title: 'Ґрейгаунд',
        category: 'Середня',
        weight: 18,
        lifespan: 13,
        addedAt: '2026-10-15',
        description: 'Розумна та витривала порода. Чудово працює в парі з людиною.',
        inStock: true,
        hypoallergenic: false,
        image: 'images/gray-800.jpg',
        imageAlt: 'Ґрейгаунд — середній пес',
        stats: [
            { label: 'Зріст у холці', male: '50 см', female: '48 см' },
            { label: 'Вага', male: '20 кг', female: '16 кг' },
            { label: 'Тривалість життя', male: '13 років', female: '14 років' }
        ]
    },
    {
        id: 'sheltie',
        title: 'Шелті',
        category: 'Мала',
        weight: 8,
        lifespan: 14,
        addedAt: '2026-11-05',
        description: 'Маленька вівчарка з довгою шерстю. Дуже розумна та активна.',
        inStock: false,
        hypoallergenic: false,
        image: 'images/shelti-800.jpg',
        imageAlt: 'Шелті — маленька вівчарка',
        stats: [
            { label: 'Зріст у холці', male: '37 см', female: '35 см' },
            { label: 'Вага', male: '9 кг', female: '7 кг' },
            { label: 'Тривалість життя', male: '13 років', female: '15 років' }
        ]
    },
    {
        id: 'greatdane',
        title: 'Німецький дог',
        category: 'Гігантська',
        weight: 60,
        lifespan: 9,
        addedAt: '2026-11-20',
        description: 'Найвища порода у світі. Спокійний і доброзичливий гігант.',
        inStock: true,
        hypoallergenic: false,
        image: 'images/dog-800.jpg',
        imageAlt: 'Німецький дог — великий пес',
        stats: [
            { label: 'Зріст у холці', male: '80 см', female: '75 см' },
            { label: 'Вага', male: '65 кг', female: '55 кг' },
            { label: 'Тривалість життя', male: '8 років', female: '10 років' }
        ]
    }
];