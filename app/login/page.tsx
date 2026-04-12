"use client";

export const dynamic = "force-dynamic";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { Chrome, Loader2, Mail } from "lucide-react";

function LoginContent() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isEmailLoading, setIsEmailLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const searchParams = useSearchParams();
    const router = useRouter();

    const supabase = createClient();

    const error = searchParams.get("error");

    useEffect(() => {
        console.log("Current error param:", error); // Check your browser console!
        if (error === "access_denied") {
            toast.error("Access Denied: Your account has not been invited.", {
                duration: 5000,
            });
        }
    }, [error]);

    const handleGoogleLogin = async () => {
        setIsGoogleLoading(true);
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                    queryParams: {
                        prompt: "select_account",
                        ...(email ? { login_hint: email } : {}),
                    },
                },
            });

            if (error) {
                if (
                    error.message.includes("Signups not allowed") ||
                    error.message.includes("not found")
                ) {
                    router.push("/login?error=access_denied");
                } else {
                    toast.error(
                        "Could not authenticate with Google: " + error.message,
                    );
                }
                setIsGoogleLoading(false);
            }
        } catch (err: any) {
            toast.error("An unexpected error occurred during Google sign-in.");
            setIsGoogleLoading(false);
        }
    };

    const handleEmailLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsEmailLoading(true);

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            toast.error(error.message || "Invalid login credentials");
            setIsEmailLoading(false);
        } else {
            router.refresh();
            router.push("/");
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-muted/30 p-4 md:p-8">
            <div className="flex-grow flex items-center justify-center w-full">
                <Card className="w-full max-w-[400px] shadow-xl border-t-4 border-t-primary rounded-xl overflow-hidden">
                    <CardHeader className="space-y-1 pb-6 text-center">
                        <div className="flex justify-center mb-4">
                            <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                                <Mail className="h-6 w-6" />
                            </div>
                        </div>
                        <CardTitle className="text-2xl font-bold tracking-tight">
                            Workshop Login
                        </CardTitle>
                        <CardDescription>
                            Enter your credentials to access the dashboard
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Button
                            variant="outline"
                            type="button"
                            className="w-full h-12 text-base font-semibold border-2 hover:bg-muted/50 transition-all flex items-center justify-center gap-3"
                            onClick={handleGoogleLogin}
                            disabled={isGoogleLoading || isEmailLoading}
                        >
                            {isGoogleLoading
                                ? <Loader2 className="h-5 w-5 animate-spin" />
                                : <Chrome className="h-5 w-5" />}
                            Sign in with Google
                        </Button>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-card px-2 text-muted-foreground">
                                    Or continue with email
                                </span>
                            </div>
                        </div>

                        <form onSubmit={handleEmailLogin} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="h-11 border-2 focus-visible:ring-primary"
                                />
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">Password</Label>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)}
                                    className="h-11 border-2 focus-visible:ring-primary"
                                />
                            </div>
                            <Button
                                className="w-full h-12 text-base font-bold shadow-md hover:shadow-lg transition-all"
                                type="submit"
                                disabled={isEmailLoading || isGoogleLoading}
                            >
                                {isEmailLoading && (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                )}
                                Sign In
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
            <footer className="mt-auto py-8 text-center w-full text-muted-foreground/50 text-xs tracking-tight animate-fade-in">
                <p>
                    © {new Date().getFullYear()}{" "}
                    Nexum Technologies. All rights reserved.
                </p>
            </footer>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4 md:p-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            }
        >
            <LoginContent />
        </Suspense>
    );
}
