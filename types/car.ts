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
