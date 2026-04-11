"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useWorkshopSettings } from "@/hooks/useWorkshopSettings";
import { useUIStore } from "@/lib/store/ui-store";
import { WorkshopLayout } from "@/components/workshop-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { Loader2, Upload, Store, MapPin, Phone, Mail, FileText, Image as ImageIcon, Sun, Moon, Monitor, Palette, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { settings, loading: settingsLoading } = useWorkshopSettings();
  const { theme, setTheme } = useTheme();
  const setIsSettingsDirty = useUIStore((state) => state.setIsSettingsDirty);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Form State
  const [shopName, setShopName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [invoiceMessage, setInvoiceMessage] = useState("");
  const [taxRate, setTaxRate] = useState<number>(0);

  // Track original values for "Discard" and "isDirty" logic
  const [originalValues, setOriginalValues] = useState({
    shopName: "",
    address: "",
    phone: "",
    logoUrl: null as string | null,
    invoiceMessage: "",
    taxRate: 0,
  });

  const DEFAULT_INVOICE_MESSAGE = "Thank you for choosing our services. Please ensure payment is made within 7 days. For any queries regarding this invoice, please contact us.";

  useEffect(() => {
    if (settings) {
      const vals = {
        shopName: settings.shop_name || "",
        address: settings.address || "",
        phone: settings.phone || "",
        logoUrl: settings.logo_url || null,
        invoiceMessage: settings.invoice_message || DEFAULT_INVOICE_MESSAGE,
        taxRate: settings.tax_rate || 0,
      };
      setShopName(vals.shopName);
      setAddress(vals.address);
      setPhone(vals.phone);
      setLogoUrl(vals.logoUrl);
      setInvoiceMessage(vals.invoiceMessage);
      setTaxRate(vals.taxRate);
      setOriginalValues(vals);
    }
  }, [settings]);

  // Derived Dirty State
  const isDirty = 
    shopName !== originalValues.shopName ||
    address !== originalValues.address ||
    phone !== originalValues.phone ||
    logoUrl !== originalValues.logoUrl ||
    invoiceMessage !== originalValues.invoiceMessage ||
    taxRate !== originalValues.taxRate;

  // Sync with global store
  useEffect(() => {
    setIsSettingsDirty(isDirty);
    // Cleanup on unmount
    return () => setIsSettingsDirty(false);
  }, [isDirty, setIsSettingsDirty]);

  // Browser-level Unsaved Changes Guard
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) setUserEmail(user.email);
    });
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = e.target.files?.[0];
      if (!file) return;

      // 1MB limit
      if (file.size > 1048576) {
        toast.error("File size must be less than 1MB");
        return;
      }

      setUploading(true);
      // Fixed path: workshop_id/logo
      const workshopId = settings?.workshop_id || settings?.id; 
      const fileName = `${workshopId}/logo`;

      const { error: uploadError } = await supabase.storage
        .from('workshop-logos')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('workshop-logos')
        .getPublicUrl(fileName);

      setLogoUrl(publicUrl);
      toast.success("Logo uploaded. Click 'Save' to finalize.");
    } catch (error: any) {
      console.error("Error uploading logo:", error);
      toast.error("Upload failed: " + (error.message || "Unknown error"));
    } finally {
      setUploading(false);
    }
  };

  const extractPathFromUrl = (url: string) => {
    // Supabase public URL: .../storage/v1/object/public/workshop-logos/logos/filename.png
    const parts = url.split('workshop-logos/');
    return parts.length > 1 ? parts[1] : null;
  };

  const handleSave = async () => {
    if (!settings?.id) return;
    
    try {
      setLoading(true);

      // 1. Storage Cleanup: Delete old logo if it was replaced or removed
      if (originalValues.logoUrl && originalValues.logoUrl !== logoUrl) {
        const oldPath = extractPathFromUrl(originalValues.logoUrl);
        if (oldPath) {
          try {
            await supabase.storage.from('workshop-logos').remove([oldPath]);
          } catch (deleteError) {
            console.warn("Failed to delete old logo from storage:", deleteError);
            // Proceed anyway to ensure DB is updated
          }
        }
      }

      // 2. Validation
      if (!shopName || shopName.trim().length < 2) {
        toast.error("Workshop Name must be at least 2 characters");
        setLoading(false);
        return;
      }

      if (!address || address.trim().length < 5) {
        toast.error("Address must be at least 5 characters");
        setLoading(false);
        return;
      }

      const phoneRegex = /^\+?[\d\s\-()]{7,20}$/;
      if (!phoneRegex.test(phone)) {
        toast.error("Please enter a valid phone number");
        setLoading(false);
        return;
      }

      if (taxRate < 0 || taxRate > 100) {
        toast.error("Tax Rate must be between 0 and 100");
        setLoading(false);
        return;
      }

      if (invoiceMessage.length > 2000) {
        toast.error("Invoice Footer message is too long (max 2000 chars)");
        setLoading(false);
        return;
      }

      // 3. Update workshop_settings
      const { error: settingsError } = await supabase
        .from("workshop_settings")
        .update({
          shop_name: shopName,
          address,
          phone,
          logo_url: logoUrl,
          invoice_message: invoiceMessage,
          tax_rate: taxRate,
        })
        .eq("id", settings.id);

      if (settingsError) throw settingsError;

      // 3. Sync workshop.name
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("workshop_id")
          .eq("id", user.id)
          .single();

        if (profile?.workshop_id) {
          const { error: workshopError } = await (supabase as any)
            .from("workshop")
            .update({ name: shopName })
            .eq("id", profile.workshop_id);
          
          if (workshopError) console.warn("Failed to sync workshop name:", workshopError.message);
        }
      }

      toast.success("Settings saved successfully");
      
      // Update original values to clear isDirty without a full reload
      setOriginalValues({
        shopName,
        address,
        phone,
        logoUrl,
        invoiceMessage,
        taxRate,
      });

      // We still might want a reload to update the Layout (Sidebar Logo/Name)
      // but let's try just updating the local state first.
      // Actually, Sidebar is in WorkshopLayout which uses useWorkshopSettings.
      // We should probably rely on the window.location.reload() for total consistency across components.
      setIsSettingsDirty(false);
      window.location.reload();
    } catch (error: any) {
      console.error("Error saving settings:", error);
      toast.error(error.message || "Error saving settings");
    } finally {
      setLoading(false);
    }
  };

  const handleDiscard = () => {
    setShopName(originalValues.shopName);
    setAddress(originalValues.address);
    setPhone(originalValues.phone);
    setLogoUrl(originalValues.logoUrl);
    setInvoiceMessage(originalValues.invoiceMessage);
    setTaxRate(originalValues.taxRate);
    setIsSettingsDirty(false);
    toast.info("Changes discarded");
  };

  if (settingsLoading) {
    return (
      <WorkshopLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </WorkshopLayout>
    );
  }

  return (
    <WorkshopLayout>
      <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Workshop Settings</h1>
              <p className="text-muted-foreground mt-1 text-sm">Manage your business profile and invoice preferences.</p>
            </div>
            {isDirty && (
              <div className="self-start sm:self-auto bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-full text-xs font-bold uppercase animate-pulse whitespace-nowrap">
                Unsaved Changes
              </div>
            )}
          </div>

        <div className="grid gap-8">
          {/* General Section */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <Store className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>General Information</CardTitle>
                <CardDescription>Basic details about your workshop.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="shopName">Workshop Name</Label>
                <Input 
                  id="shopName" 
                  value={shopName} 
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="e.g. Precision Auto Works"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Business Email (Read-only)</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="email" 
                    value={userEmail || ""} 
                    disabled 
                    className="pl-10 bg-muted/50"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground px-1">Email is managed via your account authentication.</p>
              </div>
            </CardContent>
          </Card>

          {/* Contact Section */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Contact Details</CardTitle>
                <CardDescription>How customers can reach your shop.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Physical Address</Label>
                <Input 
                  id="address" 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Mechanic St, Auto City"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">WhatsApp Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="phone" 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 234 567 8900"
                    className="pl-10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Invoicing Section */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <FileText className="h-5 w-5" />
              </div>
              <div className="flex flex-col gap-1">
                <CardTitle>Invoicing Preferences</CardTitle>
                <CardDescription>Customize how your invoices look and what they say.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <Label>Workshop Logo</Label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div className="h-24 w-24 rounded-lg border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted/30 relative group">
                    {logoUrl ? (
                      <div className="relative h-full w-full">
                        <img src={logoUrl} alt="Workshop Logo" className="h-full w-full object-contain" />
                        {originalValues.logoUrl && originalValues.logoUrl !== logoUrl && (
                           <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                              <span className="bg-primary text-white text-[8px] px-1 rounded font-bold uppercase">Pending Change</span>
                           </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1">
                        <ImageIcon className="h-8 w-8 text-muted-foreground/40" />
                        {originalValues.logoUrl && (
                          <span className="text-[8px] text-destructive font-bold uppercase">Pending Delete</span>
                        )}
                      </div>
                    )}
                    {uploading && (
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="relative overflow-hidden">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          disabled={uploading}
                          className="pointer-events-none"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          {logoUrl ? "Change Logo" : "Upload Logo"}
                        </Button>
                        <input 
                          type="file" 
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          disabled={uploading}
                        />
                      </div>
                      {logoUrl && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setLogoUrl(null)}
                          disabled={uploading}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Max size 1MB. Recommended: Square PNG or JPG.
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="invoiceMessage">Invoice Footer Message</Label>
                <Textarea 
                  id="invoiceMessage" 
                  value={invoiceMessage} 
                  onChange={(e) => setInvoiceMessage(e.target.value)}
                  placeholder="Enter a message to appear at the bottom of all invoices..."
                  className="min-h-[100px] resize-none"
                />
                <p className="text-xs text-muted-foreground"> This message will appear as the "Terms & Conditions" or "Footer" on your PDFs.</p>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="taxRate">Default Tax Rate (%)</Label>
                <div className="flex items-center gap-2 w-full max-w-[160px]">
                  <Input 
                    id="taxRate" 
                    type="number" 
                    value={taxRate} 
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    min="0"
                    max="100"
                    step="0.01"
                    className="min-w-0"
                  />
                  <span className="text-sm font-medium shrink-0">%</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Default tax applied to new invoices.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Appearance Section */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="bg-primary/10 p-2 rounded-lg text-primary">
                <Palette className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Customize how RevTrack looks on your device.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Button
                  variant={theme === "light" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("light")}
                  className="flex items-center gap-2"
                >
                  <Sun className="h-4 w-4" />
                  Light Mode
                </Button>
                <Button
                  variant={theme === "dark" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("dark")}
                  className="flex items-center gap-2"
                >
                  <Moon className="h-4 w-4" />
                  Dark Mode
                </Button>
                <Button
                  variant={theme === "system" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("system")}
                  className="flex items-center gap-2"
                >
                  <Monitor className="h-4 w-4" />
                  System Default
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                This setting is saved locally to your browser and device.
              </p>
            </CardContent>
          </Card>

          {/* Platform Support Section */}
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="bg-primary/20 p-2 rounded-lg text-primary">
                <Wrench className="h-5 w-5" />
              </div>
              <div>
                <CardTitle>Platform Support</CardTitle>
                <CardDescription>Technical assistance and account inquiries.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                RevTrack is a professional product developed and maintained by <strong>Nexum Technologies</strong>. 
                If you encounter any technical issues or need administrative assistance, please contact our support team.
              </p>
              <div className="flex items-center gap-2 text-primary font-semibold">
                <Phone className="h-4 w-4" />
                <span>+94 77 833 8019</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5">
             <CardContent className="pt-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <div className="text-sm text-primary/80 font-medium">
                   Don't forget to save your changes.
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Button 
                    variant="ghost" 
                    onClick={handleDiscard} 
                    disabled={loading || uploading || !isDirty}
                    className="w-full sm:w-auto"
                  >
                    Discard Changes
                  </Button>
                  <Button 
                    onClick={handleSave} 
                    disabled={loading || uploading || !isDirty} 
                    className={cn(
                      "w-full sm:w-auto px-8 shadow-lg transition-all duration-300",
                      isDirty ? "shadow-primary/40 scale-105" : "shadow-primary/20"
                    )}
                  >
                    {loading || uploading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {uploading ? "Uploading..." : "Saving..."}
                      </>
                    ) : (
                      "Save All Changes"
                    )}
                  </Button>
                </div>
             </CardContent>
          </Card>
        </div>
      </div>
    </WorkshopLayout>
  );
}
