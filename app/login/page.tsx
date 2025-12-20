"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MotionWrapper } from "@/components/ui/MotionWrapper";
import { Mail, Lock, Phone } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { Suspense, useEffect } from "react";

import { registerUser } from "@/actions/auth";

// Zod Schemas
const loginSchema = z.object({
    email: z.string().min(1, "Email or Username is required"), // Relaxed validation
    password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

// Add Register Schema checks
const registerSchema = z.object({
    username: z.string().min(3, "Username (3+ chars) is required").regex(/^[a-zA-Z0-9_]+$/, "Alphanumeric & underscores only"),
    phone: z.string().min(10, "Valid phone number is required"),
    email: z.string().email("Invalid email address").optional().or(z.literal("")),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function LoginPage() {
    return (
        <Suspense>
            <LoginForm />
        </Suspense>
    )
}

function LoginForm() {
    const searchParams = useSearchParams();
    const router = useRouter();

    // Determine initial mode
    const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
    const [authMode, setAuthMode] = useState<"login" | "register">(initialMode);
    const [isLoading, setIsLoading] = useState(false);

    // Update mode if URL changes or on mount (optional but good for consistency)
    useEffect(() => {
        const mode = searchParams.get("mode");
        if (mode === "register" || mode === "login") {
            setAuthMode(mode);
        }
    }, [searchParams]);

    const loginForm = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: "", password: "" },
    });

    const registerForm = useForm<RegisterValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: { username: "", phone: "", email: "", password: "" },
    });

    const onLoginSubmit = async (data: LoginValues) => {
        setIsLoading(true);
        loginForm.clearErrors(); // Clear previous errors on submit

        try {
            const result = await signIn("credentials", {
                email: data.email, // This is 'identifier' sent to authorize
                password: data.password,
                redirect: false,
            });

            if (result?.error) {
                // Determine error type roughly
                const message = (result.error === "CredentialsSignin" || result.status === 401)
                    ? "Invalid credentials. Please check your username/password."
                    : "Authentication failed. Please try again.";

                loginForm.setError("root", { message });
                toast.error(message);
            } else {
                // Fetch the session to get the role
                const response = await fetch("/api/auth/session");
                const session = await response.json();

                toast.success("Welcome back!");

                if (session?.user?.role === "ADMIN") {
                    router.push("/admin");
                } else {
                    router.push("/"); // Redirect customers to home
                }
                router.refresh();
            }
        } catch {
            loginForm.setError("root", { message: "An unexpected error occurred." });
            toast.error("Something went wrong");
        } finally {
            setIsLoading(false);
        }
    };

    const onRegisterSubmit = async (data: RegisterValues) => {
        setIsLoading(true);
        registerForm.clearErrors();

        try {
            const result = await registerUser(data);
            if (result.error) {
                registerForm.setError("root", { message: result.error });
                toast.error(result.error);
                return;
            }

            toast.success("Account created! Logging you in...");

            // Auto login after registration - using USERNAME as identifier since email might be empty
            await onLoginSubmit({
                email: data.username,
                password: data.password
            });

        } catch {
            registerForm.setError("root", { message: "Registration failed. Please try again." });
            toast.error("Registration failed");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <main className="min-h-screen w-full flex items-center justify-center bg-slate-950 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-2xl -translate-y-1/2" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-2xl translate-y-1/2" />

            <MotionWrapper className="relative z-10 w-full max-w-md px-4">
                <div className="bg-slate-900/50 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Valkyro</h1>
                        <p className="text-slate-400">
                            {authMode === "login" ? "Welcome Back" : "Create Account"}
                        </p>
                    </div>

                    {/* Mode Toggle */}
                    <div className="flex bg-slate-800/50 p-1 rounded-xl mb-8 border border-white/5">
                        <button
                            onClick={() => setAuthMode("login")}
                            className={cn(
                                "flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                authMode === "login"
                                    ? "bg-accent text-white shadow-lg shadow-accent/25"
                                    : "text-slate-400 hover:text-white"
                            )}
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => setAuthMode("register")}
                            className={cn(
                                "flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                authMode === "register"
                                    ? "bg-accent text-white shadow-lg shadow-accent/25"
                                    : "text-slate-400 hover:text-white"
                            )}
                        >
                            Register
                        </button>
                    </div>

                    <AnimatePresence mode="wait">
                        {authMode === "login" ? (
                            <motion.form
                                key="login-form"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                                className="space-y-5"
                            >
                                {/* Server Error Alert */}
                                {loginForm.formState.errors.root && (
                                    <div className="bg-red-500/15 border border-red-500/50 rounded-xl p-3 flex items-start gap-3">
                                        <div className="mt-0.5 min-w-[1.25rem]">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>
                                        </div>
                                        <p className="text-sm text-red-200 font-medium leading-tight">
                                            {loginForm.formState.errors.root.message}
                                        </p>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <div className="relative group">
                                            <Mail className={cn("absolute left-3 top-3.5 h-5 w-5 transition-colors", loginForm.formState.errors.email ? "text-red-500" : "text-slate-500 group-focus-within:text-accent")} />
                                            <Input
                                                {...loginForm.register("email")}
                                                type="text"
                                                className={cn(
                                                    "pl-10 h-12 bg-slate-950/50 text-white placeholder:text-slate-500 transition-all rounded-xl border",
                                                    loginForm.formState.errors.email
                                                        ? "border-red-500 focus:ring-red-500/20 focus:border-red-500"
                                                        : "border-slate-800 focus:border-accent/50 focus:ring-accent/20"
                                                )}
                                                placeholder="Email or Username"
                                            />
                                        </div>
                                        {loginForm.formState.errors.email && (
                                            <p className="text-xs text-red-400 pl-1">{loginForm.formState.errors.email.message}</p>
                                        )}
                                    </div>
                                    <div className="space-y-1">
                                        <div className="relative group">
                                            <Lock className={cn("absolute left-3 top-3.5 h-5 w-5 transition-colors", loginForm.formState.errors.password ? "text-red-500" : "text-slate-500 group-focus-within:text-accent")} />
                                            <Input
                                                {...loginForm.register("password")}
                                                type="password"
                                                className={cn(
                                                    "pl-10 h-12 bg-slate-950/50 text-white placeholder:text-slate-500 transition-all rounded-xl border",
                                                    loginForm.formState.errors.password
                                                        ? "border-red-500 focus:ring-red-500/20 focus:border-red-500"
                                                        : "border-slate-800 focus:border-accent/50 focus:ring-accent/20"
                                                )}
                                                placeholder="••••••••"
                                            />
                                        </div>
                                        {loginForm.formState.errors.password && (
                                            <p className="text-xs text-red-400 pl-1">{loginForm.formState.errors.password.message}</p>
                                        )}
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-12 text-base font-medium rounded-xl shadow-lg shadow-accent/20"
                                    disabled={isLoading}
                                >
                                    {isLoading ? "Authenticating..." : "Login to Dashboard"}
                                </Button>

                                <div className="text-center">
                                    <p className="text-xs text-slate-500">
                                        Use <span className="text-slate-300 font-mono bg-slate-800 px-1 rounded">admin@valkyro.com</span> / <span className="text-slate-300 font-mono bg-slate-800 px-1 rounded">admin123</span>
                                    </p>
                                </div>
                            </motion.form>
                        ) : (
                            <motion.form
                                key="register-form"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                                className="space-y-5"
                            >
                                {/* Server Error Alert */}
                                {registerForm.formState.errors.root && (
                                    <div className="bg-red-500/15 border border-red-500/50 rounded-xl p-3 flex items-start gap-3">
                                        <div className="mt-0.5 min-w-[1.25rem]">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>
                                        </div>
                                        <p className="text-sm text-red-200 font-medium leading-tight">
                                            {registerForm.formState.errors.root.message}
                                        </p>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <div className="relative group">
                                            <Mail className={cn("absolute left-3 top-3.5 h-5 w-5 transition-colors", registerForm.formState.errors.username ? "text-red-500" : "text-slate-500 group-focus-within:text-accent")} />
                                            <Input
                                                {...registerForm.register("username")}
                                                className={cn(
                                                    "pl-10 h-12 bg-slate-950/50 text-white placeholder:text-slate-500 transition-all rounded-xl border",
                                                    registerForm.formState.errors.username
                                                        ? "border-red-500 focus:ring-red-500/20 focus:border-red-500"
                                                        : "border-slate-800 focus:border-accent/50 focus:ring-accent/20"
                                                )}
                                                placeholder="Username"
                                            />
                                        </div>
                                        {registerForm.formState.errors.username && (
                                            <p className="text-xs text-red-400 pl-1">{registerForm.formState.errors.username.message}</p>
                                        )}
                                    </div>
                                    <div className="space-y-1">
                                        <div className="relative group">
                                            <Phone className={cn("absolute left-3 top-3.5 h-5 w-5 transition-colors", registerForm.formState.errors.phone ? "text-red-500" : "text-slate-500 group-focus-within:text-accent")} />
                                            <Input
                                                {...registerForm.register("phone")}
                                                type="tel"
                                                className={cn(
                                                    "pl-10 h-12 bg-slate-950/50 text-white placeholder:text-slate-500 transition-all rounded-xl border",
                                                    registerForm.formState.errors.phone
                                                        ? "border-red-500 focus:ring-red-500/20 focus:border-red-500"
                                                        : "border-slate-800 focus:border-accent/50 focus:ring-accent/20"
                                                )}
                                                placeholder="Phone Number"
                                            />
                                        </div>
                                        {registerForm.formState.errors.phone && (
                                            <p className="text-xs text-red-400 pl-1">{registerForm.formState.errors.phone.message}</p>
                                        )}
                                    </div>
                                    <div className="space-y-1">
                                        <div className="relative group">
                                            <Mail className={cn("absolute left-3 top-3.5 h-5 w-5 transition-colors", registerForm.formState.errors.email ? "text-red-500" : "text-slate-500 group-focus-within:text-accent")} />
                                            <Input
                                                {...registerForm.register("email")}
                                                type="email"
                                                className={cn(
                                                    "pl-10 h-12 bg-slate-950/50 text-white placeholder:text-slate-500 transition-all rounded-xl border",
                                                    registerForm.formState.errors.email
                                                        ? "border-red-500 focus:ring-red-500/20 focus:border-red-500"
                                                        : "border-slate-800 focus:border-accent/50 focus:ring-accent/20"
                                                )}
                                                placeholder="Email (Optional)"
                                            />
                                        </div>
                                        {registerForm.formState.errors.email && (
                                            <p className="text-xs text-red-400 pl-1">{registerForm.formState.errors.email.message}</p>
                                        )}
                                    </div>
                                    <div className="space-y-1">
                                        <div className="relative group">
                                            <Lock className={cn("absolute left-3 top-3.5 h-5 w-5 transition-colors", registerForm.formState.errors.password ? "text-red-500" : "text-slate-500 group-focus-within:text-accent")} />
                                            <Input
                                                {...registerForm.register("password")}
                                                type="password"
                                                className={cn(
                                                    "pl-10 h-12 bg-slate-950/50 text-white placeholder:text-slate-500 transition-all rounded-xl border",
                                                    registerForm.formState.errors.password
                                                        ? "border-red-500 focus:ring-red-500/20 focus:border-red-500"
                                                        : "border-slate-800 focus:border-accent/50 focus:ring-accent/20"
                                                )}
                                                placeholder="Create Password"
                                            />
                                        </div>
                                        {registerForm.formState.errors.password && (
                                            <p className="text-xs text-red-400 pl-1">{registerForm.formState.errors.password.message}</p>
                                        )}
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-12 text-base font-medium rounded-xl shadow-lg shadow-accent/20"
                                    disabled={isLoading}
                                >
                                    {isLoading ? "Creating Account..." : "Create Account"}
                                </Button>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </div>
            </MotionWrapper>
        </main>
    );
}
