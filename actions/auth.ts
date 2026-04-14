"use server"

import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { hash } from "bcryptjs"
import { Prisma } from "@prisma/client"

const registerSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters").regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
    phone: z.string().min(10, "Phone number is required"),
    email: z.string().email().optional().or(z.literal("")),
    password: z.string().min(6),
    name: z.string().optional(), // Keeping it optional just in case, but form might not send it
})

export async function registerUser(data: unknown) {
    const validation = registerSchema.safeParse(data)

    if (!validation.success) {
        return { error: "Invalid data" }
    }

    const { username, phone, email, password, name } = validation.data

    try {
        // Clean email - send null if empty string
        const finalEmail = email && email.length > 0 ? email : null

        const orConditions: Prisma.UserWhereInput[] = [
            { username: { equals: username, mode: "insensitive" } },
        ]
        if (finalEmail) {
            orConditions.push({ email: { equals: finalEmail, mode: "insensitive" } })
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

        await prisma.user.create({
            data: {
                username,
                phone,
                email: finalEmail,
                name: name || username, // Default name to username if not provided
                password: hashedPassword,
                role: "CUSTOMER",
            }
        })

        return { success: true }
    } catch (error) {
        console.error("Registration failed:", error)
        return { error: "Registration failed" }
    }
}
