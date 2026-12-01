import type { CarQuery } from "../models/CarQuery";

export const queryKeys = {
    allCars: ["cars"] as const,
    cars: (query: CarQuery) => ['cars', query] as const,
    car: (id: string) => ['car', id] as const,
    favoritesCars: ["cars", "favorites-lookup"] as const,
    features: ['features'] as const
}