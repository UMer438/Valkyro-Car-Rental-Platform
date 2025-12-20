import { Car } from "./car";

export type BookingStatus = "PENDING" | "ACTIVE" | "COMPLETED" | "CANCELLED" | "REJECTED";
export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED" | "NOT_SUBMITTED";

export interface Customer {
    id: string;
    serialNumber?: number;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
    cnicFront?: string;
    cnicBack?: string;
    licenseFront?: string;
    licenseBack?: string;
    verificationStatus: VerificationStatus;
}

export interface Booking {
    id: string;
    bookingNumber?: number;
    customer: Customer;
    car: Car;
    startDate: string;
    endDate: string;
    totalAmount: number;
    status: BookingStatus;
    type: "SELF_DRIVE" | "WITH_DRIVER";
    driverId?: string; // If assigned
    driverFee?: number;
    securityDeposit?: number;
    discount?: number;
    // Payment
    paymentStatus?: "PAID" | "UNPAID" | "PARTIAL";
    paymentMethod?: "CASH" | "CARD" | "JAZZCASH" | "EASYPAISA";
    amountPaid?: number;
    createdAt: string;
}

// Mock Data
export const MOCK_BOOKINGS: Booking[] = [
    {
        id: "BK-7821",
        bookingNumber: 1001,
        customer: {
            id: "C-1",
            serialNumber: 1,
            name: "Bilal Ahmed",
            email: "bilal@example.com",
            phone: "0300-1234567",
            verificationStatus: "PENDING",
            cnicFront: "https://placehold.co/600x400/e2e8f0/1e293b?text=CNIC+Front",
            cnicBack: "https://placehold.co/600x400/e2e8f0/1e293b?text=CNIC+Back",
            licenseFront: "https://placehold.co/600x400/e2e8f0/1e293b?text=License+Front"
        },
        car: {
            id: "2",
            make: "Honda",
            model: "Civic RS",
            year: 2022,
            transmission: "Auto",
            pricePerDay: 12000,
            image: "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80",
            category: "Sedan",
            rating: 4.9,
            reviews: 89,
            plateNumber: "LEC-22-1122",
            status: "BOOKED",
            rates: { selfDrive: 12000, withDriver: 15000 },
            fuelType: "Petrol",
            seats: 5
        },
        startDate: "2024-12-10T10:00:00Z",
        endDate: "2024-12-15T10:00:00Z",
        totalAmount: 60000,
        status: "PENDING",
        type: "SELF_DRIVE",
        createdAt: "2024-12-07T08:30:00Z"
    },
    {
        id: "BK-7822",
        customer: {
            id: "C-2",
            name: "Sarah Khan",
            email: "sarah@example.com",
            phone: "0321-9876543",
            verificationStatus: "VERIFIED"
        },
        car: {
            id: "5",
            make: "Kia",
            model: "Sportage AWD",
            year: 2022,
            transmission: "Auto",
            pricePerDay: 15000,
            image: "https://images.unsplash.com/photo-1623190866504-20a233b37803?auto=format&fit=crop&q=80",
            category: "SUV",
            rating: 4.8,
            reviews: 156,
            plateNumber: "LEK-22-3344",
            status: "BOOKED",
            rates: { selfDrive: 15000, withDriver: 18000 },
            fuelType: "Petrol",
            seats: 5
        },
        startDate: "2024-12-05T09:00:00Z",
        endDate: "2024-12-08T09:00:00Z",
        totalAmount: 45000,
        status: "ACTIVE",
        type: "SELF_DRIVE",
        createdAt: "2024-12-01T14:20:00Z"
    }
];
