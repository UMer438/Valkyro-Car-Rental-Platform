export type CarStatus = "AVAILABLE" | "BOOKED" | "MAINTENANCE";

export interface Car {
    id: string;
    fleetNumber?: number; // Added for sequential ID
    make: string;
    model: string;
    year: number;
    category: string; // Relaxed from union to allow DB values (e.g. "SEDAN" vs "Sedan")
    transmission: string;
    fuelType: string;
    seats: number;
    image: string;
    pricePerDay: number;
    status: CarStatus;
    rating?: number;
    reviews?: number;
    plateNumber?: string;
    rates?: {
        selfDrive: number;
        withDriver: number;
    }
}

export const AVAILABLE_CARS: Car[] = [
    {
        id: "1",
        make: "Toyota",
        model: "Corolla Grande",
        year: 2023,
        category: "Sedan",
        transmission: "Automatic",
        fuelType: "Petrol",
        seats: 5,
        image: "https://images.unsplash.com/photo-1623869675781-80aa31012a5a?auto=format&fit=crop&q=80", // White Corolla-ish
        pricePerDay: 8000,
        status: "AVAILABLE",
        rating: 4.8,
        reviews: 24,
        rates: { selfDrive: 8000, withDriver: 10000 }
    },
    {
        id: "2",
        make: "Honda",
        model: "Civic RS",
        year: 2024,
        category: "Sedan",
        transmission: "Automatic",
        fuelType: "Petrol",
        seats: 5,
        image: "https://images.unsplash.com/photo-1623869675781-80aa31012a5a?auto=format&fit=crop&q=80", // Placeholder (Civic)
        pricePerDay: 12000,
        status: "BOOKED",
        rating: 4.9,
        reviews: 18,
        rates: { selfDrive: 12000, withDriver: 15000 }

    },
    {
        id: "3",
        make: "Toyota",
        model: "Fortuner Legender",
        year: 2023,
        category: "SUV",
        transmission: "Automatic",
        fuelType: "Diesel",
        seats: 7,
        image: "https://images.unsplash.com/photo-1623869675781-80aa31012a5a?auto=format&fit=crop&q=80", // Placeholder (SUV)
        pricePerDay: 25000,
        status: "AVAILABLE",
        rating: 5.0,
        reviews: 12,
        rates: { selfDrive: 25000, withDriver: 28000 }
    },
];
