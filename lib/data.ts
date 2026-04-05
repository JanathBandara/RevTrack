// Types for the Workshop Management System - Exact Database Schema

export type JobStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "WAITING_PARTS"
  | "COMPLETED"
  | "DELIVERED"
  | "CANCELLED";

export type InvoiceStatus = "UNPAID" | "PAID" | "CANCELLED";
export type PaymentMethod = "CASH" | "CARD" | "TRANSFER" | "CHECK";
export type InvoiceItemType = "PART" | "LABOR";

// customer table
export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}

// vehicle table (linked to customer via customer_id)
export interface Vehicle {
  id: string;
  customer_id: string;
  reg_number: string;
  make: string;
  model: string;
  year: number;
  current_mileage: number;
  last_service_date: Date | null;
}

// job table (linked to vehicle via vehicle_id)
export interface Job {
  id: string;
  vehicle_id: string;
  status: JobStatus;
  complaint: string;
  mileage_in: number;
  scheduled_date: Date;
  mechanic_notes: string;
  job_number: string;
  inspection_photos?: string[];
  completed_date: Date | null;
  created_at: Date;
  updated_at: Date;
}

// invoices table (linked to job via job_id)
export interface Invoice {
  id: string;
  job_id: string;
  status: InvoiceStatus;
  total_amount: number;
  discount_amount: number;
  payment_method: PaymentMethod | null;
  created_at: Date;
}

// invoice_items table (linked to invoice via invoice_id)
export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  unit_cost: number;
  type: InvoiceItemType;
}

// Mock Customers
export const customers: Customer[] = [
  {
    id: "cust-1",
    name: "John Anderson",
    phone: "(555) 123-4567",
    email: "john.anderson@email.com",
    address: "123 Main Street, Springfield, IL 62701",
  },
  {
    id: "cust-2",
    name: "Sarah Mitchell",
    phone: "(555) 234-5678",
    email: "sarah.m@email.com",
    address: "456 Oak Avenue, Springfield, IL 62702",
  },
  {
    id: "cust-3",
    name: "Mike Rodriguez",
    phone: "(555) 345-6789",
    email: "m.rodriguez@email.com",
    address: "789 Pine Road, Springfield, IL 62703",
  },
  {
    id: "cust-4",
    name: "Emily Chen",
    phone: "(555) 456-7890",
    email: "emily.chen@email.com",
    address: "321 Elm Street, Springfield, IL 62704",
  },
  {
    id: "cust-5",
    name: "David Thompson",
    phone: "(555) 567-8901",
    email: "d.thompson@email.com",
    address: "654 Maple Drive, Springfield, IL 62705",
  },
];

// Mock Vehicles
export const vehicles: Vehicle[] = [
  {
    id: "veh-1",
    customer_id: "cust-1",
    reg_number: "ABC-1234",
    make: "Toyota",
    model: "Camry",
    year: 2020,
    current_mileage: 45000,
    last_service_date: new Date("2026-01-27"),
  },
  {
    id: "veh-2",
    customer_id: "cust-2",
    reg_number: "XYZ-5678",
    make: "Ford",
    model: "F-150",
    year: 2019,
    current_mileage: 62500,
    last_service_date: new Date("2026-01-28"),
  },
  {
    id: "veh-3",
    customer_id: "cust-3",
    reg_number: "DEF-9012",
    make: "Honda",
    model: "Civic",
    year: 2021,
    current_mileage: 28000,
    last_service_date: new Date("2026-01-26"),
  },
  {
    id: "veh-4",
    customer_id: "cust-4",
    reg_number: "GHI-3456",
    make: "BMW",
    model: "X5",
    year: 2022,
    current_mileage: 15000,
    last_service_date: new Date("2026-01-23"),
  },
  {
    id: "veh-5",
    customer_id: "cust-5",
    reg_number: "JKL-7890",
    make: "Chevrolet",
    model: "Silverado",
    year: 2018,
    current_mileage: 78000,
    last_service_date: new Date("2026-01-27"),
  },
  {
    id: "veh-6",
    customer_id: "cust-1",
    reg_number: "MNO-2345",
    make: "Tesla",
    model: "Model 3",
    year: 2023,
    current_mileage: 8000,
    last_service_date: new Date("2026-01-29"),
  },
];

// Mock Jobs
export const jobs: Job[] = [
  {
    id: "job-1",
    vehicle_id: "veh-1",
    status: "IN_PROGRESS",
    complaint:
      "Full synthetic oil change with 21-point inspection. Customer reported slight engine noise.",
    mileage_in: 45000,
    scheduled_date: new Date("2026-01-27"),
    mechanic_notes:
      "Found minor valve cover leak. Recommended replacement. Customer approved additional repair.",
    job_number: "JOB-1001",
    completed_date: null,
    created_at: new Date("2026-01-25"),
    updated_at: new Date("2026-01-27"),
  },
  {
    id: "job-2",
    vehicle_id: "veh-2",
    status: "WAITING_PARTS",
    complaint:
      "Front and rear brake pad replacement. Rotors to be inspected for wear.",
    mileage_in: 62000,
    scheduled_date: new Date("2026-01-28"),
    mechanic_notes:
      "Rotors are within spec, no replacement needed. Waiting for premium brake pads - ETA tomorrow.",
    job_number: "JOB-1002",
    completed_date: null,
    created_at: new Date("2026-01-24"),
    updated_at: new Date("2026-01-26"),
  },
  {
    id: "job-3",
    vehicle_id: "veh-3",
    status: "PENDING",
    complaint:
      "Customer reports AC not cooling. Full system diagnostic required.",
    mileage_in: 28000,
    scheduled_date: new Date("2026-01-27"),
    mechanic_notes: "",
    job_number: "JOB-1003",
    completed_date: null,
    created_at: new Date("2026-01-26"),
    updated_at: new Date("2026-01-26"),
  },
  {
    id: "job-4",
    vehicle_id: "veh-4",
    status: "DELIVERED",
    complaint:
      "Full tire rotation with wheel balancing. Check tire pressure and condition.",
    mileage_in: 15000,
    scheduled_date: new Date("2026-01-23"),
    mechanic_notes:
      "All tires rotated and balanced. Front left showing early wear - recommended alignment check in 3 months.",
    job_number: "JOB-1004",
    completed_date: null,
    created_at: new Date("2026-01-22"),
    updated_at: new Date("2026-01-23"),
  },
  {
    id: "job-5",
    vehicle_id: "veh-5",
    status: "IN_PROGRESS",
    complaint: "Full transmission fluid flush and filter replacement.",
    mileage_in: 78000,
    scheduled_date: new Date("2026-01-27"),
    mechanic_notes:
      "Old fluid very dark - good call on the service. Installing new filter now.",
    job_number: "JOB-1005",
    completed_date: null,
    created_at: new Date("2026-01-26"),
    updated_at: new Date("2026-01-27"),
  },
  {
    id: "job-6",
    vehicle_id: "veh-6",
    status: "PENDING",
    complaint:
      "Customer reported slow charging. Full battery diagnostic needed.",
    mileage_in: 8000,
    scheduled_date: new Date("2026-01-29"),
    mechanic_notes: "",
    job_number: "JOB-1006",
    completed_date: null,
    created_at: new Date("2026-01-27"),
    updated_at: new Date("2026-01-27"),
  },
  {
    id: "job-7",
    vehicle_id: "veh-2",
    status: "PENDING",
    complaint:
      "Customer reports clunking noise from front end. Full suspension inspection.",
    mileage_in: 62500,
    scheduled_date: new Date("2026-01-30"),
    mechanic_notes: "",
    job_number: "JOB-1007",
    completed_date: null,
    created_at: new Date("2026-01-27"),
    updated_at: new Date("2026-01-27"),
  },
  {
    id: "job-8",
    vehicle_id: "veh-3",
    status: "COMPLETED",
    complaint: "Check engine light on. Diagnostic and repair as needed.",
    mileage_in: 27500,
    scheduled_date: new Date("2026-01-26"),
    mechanic_notes:
      "Replaced O2 sensor. CEL cleared. Test drive complete, no issues.",
    job_number: "JOB-1008",
    completed_date: null,
    created_at: new Date("2026-01-24"),
    updated_at: new Date("2026-01-26"),
  },
];

// Mock Invoices
export const invoices: Invoice[] = [
  {
    id: "inv-1",
    job_id: "job-1",
    status: "UNPAID",
    total_amount: 363.92,
    discount_amount: 0,
    payment_method: null,
    created_at: new Date("2026-01-25"),
  },
  {
    id: "inv-2",
    job_id: "job-2",
    status: "UNPAID",
    total_amount: 335.97,
    discount_amount: 0,
    payment_method: null,
    created_at: new Date("2026-01-24"),
  },
  {
    id: "inv-3",
    job_id: "job-3",
    status: "UNPAID",
    total_amount: 89.99,
    discount_amount: 0,
    payment_method: null,
    created_at: new Date("2026-01-26"),
  },
  {
    id: "inv-4",
    job_id: "job-4",
    status: "PAID",
    total_amount: 89.99,
    discount_amount: 0,
    payment_method: "CARD",
    created_at: new Date("2026-01-22"),
  },
  {
    id: "inv-5",
    job_id: "job-5",
    status: "UNPAID",
    total_amount: 419.88,
    discount_amount: 0,
    payment_method: null,
    created_at: new Date("2026-01-26"),
  },
  {
    id: "inv-6",
    job_id: "job-6",
    status: "UNPAID",
    total_amount: 149.99,
    discount_amount: 0,
    payment_method: null,
    created_at: new Date("2026-01-27"),
  },
  {
    id: "inv-7",
    job_id: "job-7",
    status: "UNPAID",
    total_amount: 75.0,
    discount_amount: 0,
    payment_method: null,
    created_at: new Date("2026-01-27"),
  },
  {
    id: "inv-8",
    job_id: "job-8",
    status: "UNPAID",
    total_amount: 245.0,
    discount_amount: 0,
    payment_method: null,
    created_at: new Date("2026-01-24"),
  },
];

// Mock Invoice Items
export const invoiceItems: InvoiceItem[] = [
  // Job 1 - Oil Change + Valve Cover
  {
    id: "item-1",
    invoice_id: "inv-1",
    description: "Full Synthetic Oil (5W-30)",
    quantity: 5,
    unit_price: 12.99,
    unit_cost: 0,
    type: "PART",
  },
  {
    id: "item-2",
    invoice_id: "inv-1",
    description: "Oil Filter",
    quantity: 1,
    unit_price: 18.99,
    unit_cost: 0,
    type: "PART",
  },
  {
    id: "item-3",
    invoice_id: "inv-1",
    description: "Valve Cover Gasket",
    quantity: 1,
    unit_price: 45.0,
    unit_cost: 0,
    type: "PART",
  },
  {
    id: "item-4",
    invoice_id: "inv-1",
    description: "Oil Change Labor",
    quantity: 1,
    unit_price: 49.99,
    unit_cost: 0,
    type: "LABOR",
  },
  {
    id: "item-5",
    invoice_id: "inv-1",
    description: "Valve Cover Gasket Replacement",
    quantity: 2,
    unit_price: 85.0,
    unit_cost: 0,
    type: "LABOR",
  },
  // Job 2 - Brake Pads
  {
    id: "item-6",
    invoice_id: "inv-2",
    description: "Premium Brake Pads (Front)",
    quantity: 1,
    unit_price: 89.99,
    unit_cost: 0,
    type: "PART",
  },
  {
    id: "item-7",
    invoice_id: "inv-2",
    description: "Premium Brake Pads (Rear)",
    quantity: 1,
    unit_price: 79.99,
    unit_cost: 0,
    type: "PART",
  },
  {
    id: "item-8",
    invoice_id: "inv-2",
    description: "Brake Fluid",
    quantity: 1,
    unit_price: 15.99,
    unit_cost: 0,
    type: "PART",
  },
  {
    id: "item-9",
    invoice_id: "inv-2",
    description: "Brake Pad Installation Labor",
    quantity: 2,
    unit_price: 75.0,
    unit_cost: 0,
    type: "LABOR",
  },
  // Job 3 - AC Diagnostic
  {
    id: "item-10",
    invoice_id: "inv-3",
    description: "AC System Diagnostic",
    quantity: 1,
    unit_price: 89.99,
    unit_cost: 0,
    type: "LABOR",
  },
  // Job 4 - Tire Rotation
  {
    id: "item-11",
    invoice_id: "inv-4",
    description: "Tire Rotation",
    quantity: 1,
    unit_price: 29.99,
    unit_cost: 0,
    type: "LABOR",
  },
  {
    id: "item-12",
    invoice_id: "inv-4",
    description: "Wheel Balancing (4 wheels)",
    quantity: 4,
    unit_price: 15.0,
    unit_cost: 0,
    type: "LABOR",
  },
  // Job 5 - Transmission Service
  {
    id: "item-13",
    invoice_id: "inv-5",
    description: "Transmission Fluid (ATF)",
    quantity: 12,
    unit_price: 8.99,
    unit_cost: 0,
    type: "PART",
  },
  {
    id: "item-14",
    invoice_id: "inv-5",
    description: "Transmission Filter",
    quantity: 1,
    unit_price: 35.0,
    unit_cost: 0,
    type: "PART",
  },
  {
    id: "item-15",
    invoice_id: "inv-5",
    description: "Transmission Gasket",
    quantity: 1,
    unit_price: 22.0,
    unit_cost: 0,
    type: "PART",
  },
  {
    id: "item-16",
    invoice_id: "inv-5",
    description: "Transmission Service Labor",
    quantity: 3,
    unit_price: 85.0,
    unit_cost: 0,
    type: "LABOR",
  },
  // Job 6 - Battery Diagnostic
  {
    id: "item-17",
    invoice_id: "inv-6",
    description: "EV Battery Diagnostic",
    quantity: 1,
    unit_price: 149.99,
    unit_cost: 0,
    type: "LABOR",
  },
  // Job 7 - Suspension Inspection
  {
    id: "item-18",
    invoice_id: "inv-7",
    description: "Suspension Diagnostic",
    quantity: 1,
    unit_price: 75.0,
    unit_cost: 0,
    type: "LABOR",
  },
  // Job 8 - Check Engine Light
  {
    id: "item-19",
    invoice_id: "inv-8",
    description: "O2 Sensor",
    quantity: 1,
    unit_price: 125.0,
    unit_cost: 0,
    type: "PART",
  },
  {
    id: "item-20",
    invoice_id: "inv-8",
    description: "Diagnostic + O2 Sensor Replacement",
    quantity: 1,
    unit_price: 120.0,
    unit_cost: 0,
    type: "LABOR",
  },
];

// Helper functions to get related data
export function getCustomerById(id: string): Customer | undefined {
  return customers.find((c) => c.id === id);
}

export function getVehicleById(id: string): Vehicle | undefined {
  return vehicles.find((v) => v.id === id);
}

export function getJobById(id: string): Job | undefined {
  return jobs.find((j) => j.id === id);
}

export function getInvoiceByJobId(jobId: string): Invoice | undefined {
  return invoices.find((i) => i.job_id === jobId);
}

export function getInvoiceItemsByInvoiceId(invoiceId: string): InvoiceItem[] {
  return invoiceItems.filter((i) => i.invoice_id === invoiceId);
}

export function getVehiclesByCustomerId(customerId: string): Vehicle[] {
  return vehicles.filter((v) => v.customer_id === customerId);
}

export function getCustomerByVehicleId(
  vehicleId: string,
): Customer | undefined {
  const vehicle = getVehicleById(vehicleId);
  if (!vehicle) return undefined;
  return getCustomerById(vehicle.customer_id);
}

export function getJobsByStatus(status: JobStatus): Job[] {
  return jobs.filter((j) => j.status === status);
}

export function getJobsWithDetails() {
  return jobs.map((job) => {
    const vehicle = getVehicleById(job.vehicle_id);
    const customer = vehicle ? getCustomerById(vehicle.customer_id) : undefined;
    const invoice = getInvoiceByJobId(job.id);
    const items = invoice ? getInvoiceItemsByInvoiceId(invoice.id) : [];
    return {
      ...job,
      vehicle,
      customer,
      invoice,
      invoiceItems: items,
    };
  });
}

export function calculateInvoiceTotal(items: InvoiceItem[]): number {
  return items.reduce(
    (total, item) => total + item.quantity * item.unit_price,
    0,
  );
}

export function getUrgentJobs() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const twoDaysFromNow = new Date(today);
  twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);

  return jobs
    .filter((j) => {
      const scheduledDate = new Date(j.scheduled_date);
      scheduledDate.setHours(0, 0, 0, 0);
      return (
        scheduledDate <= twoDaysFromNow &&
        j.status !== "COMPLETED" &&
        j.status !== "DELIVERED"
      );
    })
    .sort((a, b) => a.scheduled_date.getTime() - b.scheduled_date.getTime())
    .map((job) => {
      const vehicle = getVehicleById(job.vehicle_id);
      const customer = vehicle
        ? getCustomerById(vehicle.customer_id)
        : undefined;
      return { ...job, vehicle, customer };
    });
}

export function getTodaysJobs() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return jobs.filter((j) => {
    const scheduledDate = new Date(j.scheduled_date);
    scheduledDate.setHours(0, 0, 0, 0);
    return (
      scheduledDate.getTime() === today.getTime() &&
      j.status !== "COMPLETED" &&
      j.status !== "DELIVERED"
    );
  });
}

export function getPendingRevenue(): number {
  return jobs
    .filter((j) => j.status !== "COMPLETED" && j.status !== "DELIVERED")
    .reduce((total, job) => {
      const invoice = getInvoiceByJobId(job.id);
      return total + (invoice?.total_amount || 0);
    }, 0);
}

export function getActiveVehiclesCount(): number {
  const activeVehicleIds = new Set(
    jobs
      .filter((j) => j.status !== "COMPLETED" && j.status !== "DELIVERED")
      .map((j) => j.vehicle_id),
  );
  return activeVehicleIds.size;
}

export function searchCustomers(query: string): Customer[] {
  const lowerQuery = query.toLowerCase();
  return customers.filter(
    (c) =>
      c.name.toLowerCase().includes(lowerQuery) ||
      c.phone.includes(query) ||
      c.email.toLowerCase().includes(lowerQuery),
  );
}

export function searchVehicles(query: string): Vehicle[] {
  const lowerQuery = query.toLowerCase();
  return vehicles.filter(
    (v) =>
      v.reg_number.toLowerCase().includes(lowerQuery) ||
      v.make.toLowerCase().includes(lowerQuery) ||
      v.model.toLowerCase().includes(lowerQuery),
  );
}

export function getJobsByScheduledDate(
  date: Date,
): ReturnType<typeof getJobsWithDetails> {
  const dateKey = date.toISOString().split("T")[0];
  return getJobsWithDetails().filter(
    (job) => job.scheduled_date.toISOString().split("T")[0] === dateKey,
  );
}

export function getJobsByVehicleId(
  vehicleId: string,
): ReturnType<typeof getJobsWithDetails> {
  return getJobsWithDetails().filter((job) => job.vehicle_id === vehicleId);
}

export function updateVehicleOwner(
  vehicleId: string,
  newCustomerId: string,
): void {
  const vehicle = getVehicleById(vehicleId);
  if (vehicle) {
    vehicle.customer_id = newCustomerId;
  }
}

export function updateVehicleMileage(vehicleId: string, mileage: number): void {
  const vehicle = getVehicleById(vehicleId);
  if (vehicle) {
    vehicle.current_mileage = mileage;
  }
}

export function updateVehicleServiceDate(vehicleId: string, date: Date): void {
  const vehicle = getVehicleById(vehicleId);
  if (vehicle) {
    vehicle.last_service_date = date;
  }
}
