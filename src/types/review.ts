export interface Review {
    readonly id: string;
    readonly breedId: string;
    readonly author: string;
    readonly rating: number;
    readonly text: string;
    readonly createdAt: string;
}
