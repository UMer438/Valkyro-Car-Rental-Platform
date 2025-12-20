import type { NextAuthConfig } from "next-auth"

export const authConfig = {
    pages: {
        signIn: "/login",
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user
            const isOnAdmin = nextUrl.pathname.startsWith("/admin")

            if (isOnAdmin) {
                if (isLoggedIn) {
                    // In v5 beta, we can verify role here or better in middleware matcher
                    // For now we just check if logged in. Detailed role check happens in middleware logic usually or here.
                    // We will implement robust role check in auth.ts callback or middleware.
                    return true
                }
                return false // Redirect unauthenticated users to login page
            }
            return true
        },
    },
    providers: [], // Add providers with an empty array for now
} satisfies NextAuthConfig
