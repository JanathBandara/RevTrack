"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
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
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
    Eye,
    EyeOff,
    Loader2,
    Lock,
    Mail,
    MapPin,
    Phone,
    Store,
    User,
    Wrench,
    Upload,
    Image as ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function OnboardingPage() {
    const router = useRouter();

    // Form States
    const [fullName, setFullName] = useState("");
    const [workshopName, setWorkshopName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [address, setAddress] = useState("");
    const [logoUrl, setLogoUrl] = useState<string | null>(null);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // UI States
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!fullName || fullName.trim().length < 2) {
            toast.error("Full Name must be at least 2 characters");
            return;
        }

        if (!workshopName || workshopName.trim().length < 2) {
            toast.error("Workshop Name must be at least 2 characters");
            return;
        }

        const phoneRegex = /^\+?[\d\s\-()]{7,20}$/;
        if (!phoneRegex.test(phone)) {
            toast.error("Please enter a valid phone number");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            toast.error("Please enter a valid email address");
            return;
        }

        if (!address || address.trim().length < 5) {
            toast.error("Address must be at least 5 characters");
            return;
        }

        if (!password || !confirmPassword) {
            toast.error("Password fields are mandatory");
            return;
        }

        if (password.length < 8) {
            toast.error("Password must be at least 8 characters");
            return;
        }

        const complexityRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
        if (!complexityRegex.test(password)) {
            toast.error(
                "Password must contain uppercase, lowercase, and a number",
            );
            return;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        try {
            setLoading(true);

            // 0. Get current user
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/login");
                return;
            }

            // 1. Pre-validation & Update Password
            // Do this first to gracefully catch "different from the old password" and to
            // ensure any auth session churn occurs before we start modifying the DB.
            const { error: passwordError } = await supabase.auth.updateUser({
                password: password,
            });

            if (passwordError) {
                if (passwordError.message.includes("different from the old password")) {
                    toast.error("Please choose a new password for your security.");
                    return; // Halt form submission
                }
                console.warn("Password update issue:", passwordError.message);
                throw new Error("Failed to set your backup password. " + passwordError.message);
            }

            // 2. Insert into workshop
            const { data: workshop, error: workshopError } =
                await (supabase as any)
                    .from("workshop")
                    .insert({
                        name: workshopName,
                    })
                    .select("id")
                    .single();

            if (workshopError) {
                console.error("Workshop creation failed", workshopError);
                throw new Error(
                    "Failed to create workshop identity. " +
                        workshopError.message,
                );
            }

            const newWorkshopId = Number(workshop.id);

            // 2. Upload Logo if exists
            let finalLogoUrl = null;
            if (logoFile) {
                try {
                    setUploading(true);
                    // Use a fixed path: [workshop_id]/logo
                    const fileName = `${newWorkshopId}/logo`;
                    const { data, error: uploadError } = await supabase.storage
                        .from('workshop-logos')
                        .upload(fileName, logoFile, { upsert: true });

                    if (uploadError) throw uploadError;

                    const { data: { publicUrl } } = supabase.storage
                        .from('workshop-logos')
                        .getPublicUrl(fileName);
                    
                    finalLogoUrl = publicUrl;
                } catch (err: any) {
                    console.warn("Logo upload failed, but workshop was created:", err);
                    toast.error("Workshop created, but logo upload failed. You can add it later in Settings.");
                } finally {
                    setUploading(false);
                }
            }

            // 3. Insert into workshop_settings
            const { error: settingsError } = await supabase
                .from("workshop_settings")
                .insert({
                    workshop_id: newWorkshopId,
                    shop_name: workshopName,
                    phone: phone,
                    email: email,
                    address: address,
                    logo_url: finalLogoUrl,
                });

            if (settingsError) {
                console.error(
                    "Workshop settings creation failed",
                    settingsError,
                );
                throw new Error(
                    "Failed to save workshop settings. " +
                        settingsError.message,
                );
            }

            // 3. Update profiles
            console.log("Linking profile to workshop:", newWorkshopId);
            const { error: profileError } = await supabase
                .from("profiles")
                .update({
                    workshop_id: newWorkshopId,
                    full_name: fullName,
                })
                .eq("id", user.id);

            if (profileError) {
                console.error("Profile update failed", profileError);
                throw new Error(
                    "Failed to link workshop to your profile. " +
                        profileError.message,
                );
            }

            // 5. Refresh Session & Redirect
            toast.success("Workshop setup complete!");
            const { error: refreshError } = await supabase.auth.refreshSession();
            
            setTimeout(() => {
                if (!refreshError) {
                    window.location.assign('/');
                } else {
                    router.push('/login');
                }
            }, 500);
        } catch (error: any) {
            console.error("Onboarding error:", error);
            toast.error(
                error.message || "Something went wrong during onboarding",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-muted/40 py-12 px-4 sm:px-6 flex items-center justify-center">
            <Card className="w-full max-w-xl shadow-lg border-border">
                <CardHeader className="space-y-1 text-center pb-8 border-b border-border/50">
                    <div className="flex justify-center mb-4">
                        <div className="bg-primary/10 p-4 rounded-full">
                            <Wrench className="h-10 w-10 text-primary" />
                        </div>
                    </div>
                    <CardTitle className="text-3xl font-bold tracking-tight">
                        Set Up Your Workshop
                    </CardTitle>
                    <CardDescription className="text-base mt-2">
                        Complete your business profile to get started with
                        <span className="font-semibold text-primary ml-1">RevTrack by Nexum Technologies</span>.
                    </CardDescription>
                </CardHeader>

                <CardContent className="pt-8">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Section 1: Business Identity */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-4">
                                <Store className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">
                                    Business Identity
                                </h3>
                            </div>

                            <div className="space-y-3">
                                <Label htmlFor="fullName">
                                    Your Full Name{" "}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="fullName"
                                    placeholder="e.g. John Doe"
                                    value={fullName}
                                    onChange={(e) =>
                                        setFullName(e.target.value)}
                                    className="h-11"
                                    disabled={loading}
                                    required
                                />
                            </div>

                            <div className="space-y-3 mt-4">
                                <Label htmlFor="workshopName">
                                    Workshop Name{" "}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="workshopName"
                                    placeholder="e.g. Joe's Garage"
                                    value={workshopName}
                                    onChange={(e) =>
                                        setWorkshopName(e.target.value)}
                                    className="h-11"
                                    disabled={loading}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                    <Label htmlFor="phone">
                                        WhatsApp Number{" "}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="phone"
                                            placeholder="+1 234 567 8900"
                                            value={phone}
                                            onChange={(e) =>
                                                setPhone(e.target.value)}
                                            className="pl-10 h-11"
                                            disabled={loading}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <Label htmlFor="email">
                                        Business Email{" "}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="contact@shop.com"
                                            value={email}
                                            onChange={(e) =>
                                                setEmail(e.target.value)}
                                            className="pl-10 h-11"
                                            disabled={loading}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Separator className="bg-border/50" />

                        {/* Section 2: Physical Location */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-4">
                                <MapPin className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">
                                    Location Details
                                </h3>
                            </div>

                            <div className="space-y-3">
                                <Label htmlFor="address">
                                    Physical Address{" "}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="address"
                                    placeholder="123 Mechanic Lane, Auto City"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    className="h-11"
                                    disabled={loading}
                                    required
                                />
                            </div>
                        </div>

                        <Separator className="bg-border/50" />

                        {/* Section 2.5: Workshop Logo */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-4">
                                <ImageIcon className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">
                                    Workshop Logo (Optional)
                                </h3>
                            </div>
                            <CardDescription className="mb-4">
                                This will appear on all your generated invoices for a professional look.
                            </CardDescription>

                            <div className="flex items-center gap-6">
                                <div className="h-24 w-24 rounded-lg border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted/30 relative">
                                    {logoPreview ? (
                                        <img src={logoPreview} alt="Logo Preview" className="h-full w-full object-contain" />
                                    ) : (
                                        <ImageIcon className="h-8 w-8 text-muted-foreground/20" />
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <div className="relative overflow-hidden inline-block">
                                        <Button 
                                            type="button" 
                                            variant="outline" 
                                            size="sm"
                                            disabled={uploading}
                                        >
                                            <Upload className="h-4 w-4 mr-2" />
                                            {logoUrl ? "Change Logo" : "Upload Logo"}
                                        </Button>
                                        <input 
                                            type="file" 
                                            className="absolute inset-0 opacity-0 cursor-pointer" 
                                            accept="image/*"
                                            disabled={loading}
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (!file) return;
                                                if (file.size > 1048576) {
                                                    toast.error("File size must be less than 1MB");
                                                    return;
                                                }
                                                setLogoFile(file);
                                                // Create local preview
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    setLogoPreview(reader.result as string);
                                                };
                                                reader.readAsDataURL(file);
                                            }}
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground">Max 1MB. PNG/JPG recommended.</p>
                                </div>
                            </div>
                        </div>

                        <Separator className="bg-border/50" />

                        {/* Section 3: Security */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Lock className="h-5 w-5 text-primary" />
                                <h3 className="text-lg font-semibold">
                                    Security Setup
                                </h3>
                            </div>
                            <CardDescription className="mb-4">
                                Set a master password. This is essential for
                                Google-authenticated users who need an email
                                login backup.
                            </CardDescription>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                    <Label htmlFor="password">
                                        New Password{" "}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            type={showPassword
                                                ? "text"
                                                : "password"}
                                            placeholder="Min. 8 chars, 1 uppercase, 1 number"
                                            value={password}
                                            onChange={(e) =>
                                                setPassword(e.target.value)}
                                            className="pr-10 h-11"
                                            disabled={loading}
                                            required
                                            minLength={8}
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(!showPassword)}
                                            className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {showPassword
                                                ? <EyeOff className="h-4 w-4" />
                                                : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <Label htmlFor="confirmPassword">
                                        Confirm Password{" "}
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id="confirmPassword"
                                            type={showConfirmPassword
                                                ? "text"
                                                : "password"}
                                            placeholder="Match your password"
                                            value={confirmPassword}
                                            onChange={(e) =>
                                                setConfirmPassword(
                                                    e.target.value,
                                                )}
                                            className="pr-10 h-11"
                                            disabled={loading}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    !showConfirmPassword,
                                                )}
                                            className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {showConfirmPassword
                                                ? <EyeOff className="h-4 w-4" />
                                                : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20 transition-all"
                            disabled={loading || uploading || !fullName || !workshopName || !phone ||
                                !email || !address || !password ||
                                !confirmPassword ||
                                (password !== confirmPassword)}
                        >
                            {loading || uploading ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    {uploading ? "Uploading Logo..." : "Creating Your Workshop..."}
                                </>
                            ) : (
                                "Complete Business Setup"
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
            <div className="mt-8 text-center text-muted-foreground/60 text-[10px]">
                <p>© {new Date().getFullYear()} Nexum Technologies. All rights reserved.</p>
                <p className="mt-1 font-medium italic">
                    RevTrack is a professional product of Nexum Technologies
                </p>
            </div>
        </div>
    );
}
