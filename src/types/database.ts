export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export interface Database {
    public: {
        Tables: {
            customer: {
                Row: {
                    id: string;
                    created_at: string;
                    name: string;
                    phone: string;
                    email: string | null;
                    address: string | null;
                };
                Insert: {
                    id?: string;
                    created_at?: string;
                    name: string;
                    phone: string;
                    email?: string | null;
                    address?: string | null;
                };
                Update: {
                    id?: string;
                    created_at?: string;
                    name?: string;
                    phone?: string;
                    email?: string | null;
                    address?: string | null;
                };
                Relationships: [];
            };
            vehicle: {
                Row: {
                    id: string;
                    created_at: string;
                    customer_id: string;
                    reg_number: string;
                    make: string;
                    model: string;
                    year: number | null;
                    vin: string | null;
                    current_mileage: number | null;
                    last_service_date: string | null;
                };
                Insert: {
                    id?: string;
                    created_at?: string;
                    customer_id: string;
                    reg_number: string;
                    make: string;
                    model: string;
                    year?: number | null;
                    vin?: string | null;
                    current_mileage?: number | null;
                    last_service_date?: string | null;
                };
                Update: {
                    id?: string;
                    created_at?: string;
                    customer_id?: string;
                    reg_number?: string;
                    make?: string;
                    model?: string;
                    year?: number | null;
                    vin?: string | null;
                    current_mileage?: number | null;
                    last_service_date?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "vehicle_customer_id_fkey";
                        columns: ["customer_id"];
                        isOneToOne: false;
                        referencedRelation: "customer";
                        referencedColumns: ["id"];
                    },
                ];
            };
            job: {
                Row: {
                    id: string;
                    created_at: string;
                    updated_at: string;
                    vehicle_id: string;
                    status:
                        | "PENDING"
                        | "IN_PROGRESS"
                        | "WAITING_PARTS"
                        | "COMPLETED"
                        | "DELIVERED"
                        | "CANCELLED";
                    complaint: string;
                    mileage_in: number | null;
                    scheduled_date: string | null;
                    completed_date: string | null;
                    mechanic_notes: string | null;
                    job_number: string;
                };
                Insert: {
                    id?: string;
                    created_at?: string;
                    updated_at?: string;
                    vehicle_id: string;
                    status?:
                        | "PENDING"
                        | "IN_PROGRESS"
                        | "WAITING_PARTS"
                        | "COMPLETED"
                        | "DELIVERED"
                        | "CANCELLED";
                    complaint: string;
                    mileage_in?: number | null;
                    scheduled_date?: string | null;
                    completed_date?: string | null;
                    mechanic_notes?: string | null;
                    job_number?: string;
                };
                Update: {
                    id?: string;
                    created_at?: string;
                    updated_at?: string;
                    vehicle_id?: string;
                    status?:
                        | "PENDING"
                        | "IN_PROGRESS"
                        | "WAITING_PARTS"
                        | "COMPLETED"
                        | "DELIVERED"
                        | "CANCELLED";
                    complaint?: string;
                    mileage_in?: number | null;
                    scheduled_date?: string | null;
                    completed_date?: string | null;
                    mechanic_notes?: string | null;
                    job_number?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "job_vehicle_id_fkey";
                        columns: ["vehicle_id"];
                        isOneToOne: false;
                        referencedRelation: "vehicle";
                        referencedColumns: ["id"];
                    },
                ];
            };
            invoice: {
                Row: {
                    id: string;
                    created_at: string;
                    job_id: string;
                    status: "UNPAID" | "PAID" | "CANCELLED";
                    total_amount: number | null;
                    payment_method: string | null;
                };
                Insert: {
                    id?: string;
                    created_at?: string;
                    job_id: string;
                    status?: "UNPAID" | "PAID" | "CANCELLED";
                    total_amount?: number | null;
                    payment_method?: string | null;
                };
                Update: {
                    id?: string;
                    created_at?: string;
                    job_id?: string;
                    status?: "UNPAID" | "PAID" | "CANCELLED";
                    total_amount?: number | null;
                    payment_method?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "invoice_job_id_fkey";
                        columns: ["job_id"];
                        isOneToOne: false;
                        referencedRelation: "job";
                        referencedColumns: ["id"];
                    },
                ];
            };
            invoice_items: {
                Row: {
                    id: string;
                    workshop_id: number;
                    invoice_id: string;
                    description: string;
                    quantity: number | null;
                    unit_price: number;
                    type: "LABOR" | "PART" | null;
                };
                Insert: {
                    id?: string;
                    workshop_id: number;
                    invoice_id: string;
                    description: string;
                    quantity?: number | null;
                    unit_price: number;
                    type?: "LABOR" | "PART" | null;
                };
                Update: {
                    id?: string;
                    workshop_id?: number;
                    invoice_id?: string;
                    description?: string;
                    quantity?: number | null;
                    unit_price?: number;
                    type?: "LABOR" | "PART" | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "invoice_item_invoice_id_fkey";
                        columns: ["invoice_id"];
                        isOneToOne: false;
                        referencedRelation: "invoice";
                        referencedColumns: ["id"];
                    },
                ];
            };
            workshop_settings: {
                Row: {
                    id: number;
                    created_at: string;
                    shop_name: string;
                    address: string | null;
                    phone: string | null;
                    email: string | null;
                    logo_url: string | null;
                    tax_rate: number | null;
                };
                Insert: {
                    id?: number;
                    created_at?: string;
                    shop_name?: string;
                    address?: string | null;
                    phone?: string | null;
                    email?: string | null;
                    logo_url?: string | null;
                    tax_rate?: number | null;
                };
                Update: {
                    id?: number;
                    created_at?: string;
                    shop_name?: string;
                    address?: string | null;
                    phone?: string | null;
                    email?: string | null;
                    logo_url?: string | null;
                    tax_rate?: number | null;
                };
                Relationships: [];
            };
            profiles: {
                Row: {
                    id: string;
                    workshop_id: number;
                    created_at: string;
                };
                Insert: {
                    id: string;
                    workshop_id: number;
                    created_at?: string;
                };
                Update: {
                    id?: string;
                    workshop_id?: number;
                    created_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "profiles_workshop_id_fkey";
                        columns: ["workshop_id"];
                        isOneToOne: false;
                        referencedRelation: "workshop_settings";
                        referencedColumns: ["id"];
                    }
                ];
            };
        };
        Views: {
            [_ in never]: never;
        };
        Functions: {
            [_ in never]: never;
        };
        Enums: {
            [_ in never]: never;
        };
        CompositeTypes: {
            [_ in never]: never;
        };
    };
}
