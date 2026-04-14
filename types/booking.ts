import type { Car } from "./car";

export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "REJECTED";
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
    totalDays: number;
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
