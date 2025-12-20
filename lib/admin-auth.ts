import { auth } from "@/auth"

export async function checkAdminAccess() {
    const session = await auth()

    if (!session || !session.user) return false

    // Cast to known shape
    const userRole = (session.user as { role?: string }).role

    return userRole === "ADMIN"
}
