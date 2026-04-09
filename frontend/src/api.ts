export type FeaturedBike = {
    id: number;
    title: string;
    image: string;
    description: string[];
    displayOrder: number;
};

export type CatalogBike = {
    id: number;
    name: string;
    brand: string;
    category: string;
    year: number;
    price: number;
};

export type AggregateRow = {
    id: number;
    group: string | number;
    minPrice: number;
    maxPrice: number;
    avgPrice: number;
};

export type QuizTask = {
    question: string;
    answer: string;
    options?: string[];
};

export type QuizItem = {
    id: number;
    type: 'M' | 'S' | 'O' | 'C';
    title: string;
    tasks: QuizTask[];
};

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function requestJson<T>(path: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`);

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    return response.json() as Promise<T>;
}

export function fetchFeaturedBikes() {
    return requestJson<FeaturedBike[]>('/featured-bikes');
}

export function fetchFeaturedBike(id: number) {
    return requestJson<FeaturedBike>(`/featured-bikes/${id}`);
}

export function fetchCatalogBikes() {
    return requestJson<CatalogBike[]>('/catalog-bikes');
}

export function fetchAggregateRows(groupBy: 'brand' | 'year' | 'category') {
    return requestJson<AggregateRow[]>(`/aggregates/${groupBy}`);
}

export function fetchQuizzes() {
    return requestJson<QuizItem[]>('/quizzes');
}
