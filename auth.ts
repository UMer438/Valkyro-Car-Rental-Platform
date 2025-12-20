import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { authConfig } from "./auth.config"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { User, UserRole } from "@prisma/client"

async function getUser(identifier: string): Promise<User | null> {
    try {
        const user = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: { equals: identifier, mode: 'insensitive' } },
                    { username: { equals: identifier, mode: 'insensitive' } }
                ]
            }
        });
        return user
    } catch (error) {
        console.error("Failed to fetch user:", error)
        throw new Error("Failed to fetch user.")
    }
}

export const { auth, signIn, signOut, handlers } = NextAuth({
    ...authConfig,
    providers: [
        Credentials({
            credentials: {
                email: { label: "Email or Username", type: "text" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                console.log("Authorize called with:", credentials);

                // Allow simple string for identifier (email or username)
                const parsedCredentials = z
                    .object({ email: z.string().min(1), password: z.string().min(6) })
                    .safeParse(credentials)

                if (parsedCredentials.success) {
                    const { email: identifier, password } = parsedCredentials.data
                    console.log("Validation success. Fetching user:", identifier);

                    const user = await getUser(identifier)
                    if (!user) {
                        console.log("User not found in DB.");
                        return null;
                    }

                    console.log("User found:", user.email, "Role:", user.role);

                    // STRICT RULE: Admin must login with EMAIL (specifically Gmail as requested, or just Email?)
                    // "admin can only log in with gmail". Assuming strict email requirement.
                    if (user.role === 'ADMIN') {
                        // Check if the input used was actually the email
                        // Case insensitive check might be needed for email
                        const isEmailLogin = user.email?.toLowerCase() === identifier.toLowerCase();
                        if (!isEmailLogin) {
                            console.log("Admin attempted login with username. Denied.");
                            return null;
                        }
                    }

                    const passwordsMatch = await bcrypt.compare(password, user.password || "")

                    if (passwordsMatch) return user
                } else {
                    console.log("Zod validation failed:", parsedCredentials.error);
                }

                console.log("Invalid credentials or validation failed");
                return null
            },
        }),
    ],
    callbacks: {
        async session({ session, token }) {
            // Add role and id to session for client side checks
            if (token && session.user) {
                session.user.role = token.role as UserRole;
                session.user.id = token.id as string;
                session.user.username = token.username as string;
            }
            return session
        },
        async jwt({ token, user }) {
            if (user) {
                token.role = (user as User).role;
                token.id = (user as User).id;
                token.username = (user as User).username;
            }
            return token
        }
    }
})
