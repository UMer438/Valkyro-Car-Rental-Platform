import { DefaultSession, DefaultUser } from "next-auth"
import { DefaultJWT } from "next-auth/jwt"
import { UserRole } from "@prisma/client"

declare module "next-auth" {
    /**
     * Returned by `auth`, `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
     */
    interface Session {
        user: {
            id: string
            role: UserRole
            username?: string | null
            /**
             * By default the user object has email, name and image.
             */
        } & DefaultSession["user"]
    }

    interface User extends DefaultUser {
        role: UserRole
        username?: string | null
    }
}

declare module "next-auth/jwt" {
    /** Returned by the `jwt` callback and `getToken`, when using JWT sessions */
    interface JWT extends DefaultJWT {
        id: string
        role: UserRole
        username?: string | null
    }
}
