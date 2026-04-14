export type CustomerVerificationStatus =
    | "PENDING"
    | "VERIFIED"
    | "REJECTED"
    | "NOT_SUBMITTED";

export type CustomerRow = {
    id: string;
    serialNumber: number;
    name: string | null;
    email: string | null;
    phone: string | null;
    username: string | null;
    image: string | null;
    verificationStatus: CustomerVerificationStatus;
    isBlocked: boolean;
    createdAt: Date;
    updatedAt: Date;
};

