
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { auth } from "@/auth";
import { UserNav } from "@/components/UserNav";

export async function Navbar({ fixed = true, transparent = false }: { fixed?: boolean, transparent?: boolean }) {
    const session = await auth();

    return (
        <nav className={`${fixed ? 'absolute top-0 left-0 w-full z-50' : 'w-full'} p-6 flex justify-between items-center ${transparent ? 'bg-transparent text-white' : 'bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white'}`}>
            <Link href="/" className="text-xl md:text-2xl font-bold tracking-tighter">
                Valkyro
            </Link>
            <div className="flex gap-4 items-center">
                {/* Fleet Link Removed as requested */}
                {session?.user ? (
                    <UserNav user={session.user} />
                ) : (
                    <Link href="/login">
                        <Button variant="ghost" className={transparent ? "text-white hover:bg-white/10 hover:text-white" : ""}>Sign In</Button>
                    </Link>
                )}
                {!session && (
                    <Link href="/login?mode=register">
                        <Button variant={transparent ? "primary" : "secondary"}>Sign Up</Button>
                    </Link>
                )}
            </div>
        </nav>
    );
}
