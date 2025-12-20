import { z } from "zod";

export const phoneSchema = z.object({
    phone: z
        .string()
        .min(10, { message: "Phone number is too short" })
        .max(13, { message: "Phone number is too long" })
        .regex(/^(\+92|0|92)[3]\d{9}$/, {
            message: "Invalid format. Use 03XXXXXXXXX or +923XXXXXXXXX",
        }),
});

export const otpSchema = z.object({
    otp: z
        .string()
        .length(6, { message: "OTP must be 6 digits" })
        .regex(/^\d+$/, { message: "OTP must contain only numbers" }),
});

export type PhoneFormValues = z.infer<typeof phoneSchema>;
export type OtpFormValues = z.infer<typeof otpSchema>;
