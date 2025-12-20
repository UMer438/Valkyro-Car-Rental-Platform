"use server"

import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { hash } from "bcryptjs"

const registerSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters").regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
    phone: z.string().min(10, "Phone number is required"),
    email: z.string().email().optional().or(z.literal("")),
    password: z.string().min(6),
    name: z.string().optional(), // Keeping it optional just in case, but form might not send it
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function registerUser(data: any) {
    const validation = registerSchema.safeParse(data)

    if (!validation.success) {
        return { error: "Invalid data" }
    }

    const { username, phone, email, password, name } = validation.data

    try {
        // Build OR query based on what's provided
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const orConditions: any[] = [{ username: { equals: username, mode: 'insensitive' } }];
        if (email && email.length > 0) {
            orConditions.push({ email: { equals: email, mode: 'insensitive' } });
        }

        const existingUser = await prisma.user.findFirst({
            where: {
                OR: orConditions
            }
        })

        if (existingUser) {
            return { error: "Username or Email already exists" }
        }

        const hashedPassword = await hash(password, 10)

        // Clean email - send null if empty string
        const finalEmail = (email && email.length > 0) ? email : null;

        const user = await prisma.user.create({
            data: {
                username,
                phone,
                email: finalEmail,
                name: name || username, // Default name to username if not provided
                password: hashedPassword,
                role: "CUSTOMER",
            }
        })

        return { success: true, user }
    } catch (error) {
        console.error("Registration failed:", error)
        return { error: "Registration failed" }
    }
}
