export type CattleStatus = "TERSEDIA" | "TERBOOKING" | "TERJUAL";

export type PaymentStatus = "DP" | "LUNAS" | "BATAL";

export interface Cattle {
  id: number;
  code: string;
  breed: string;
  weight_kg: number;
  price: number;
  age_months: number | null;
  is_poel: boolean;
  status: CattleStatus;
  health_notes: string | null;
  image_url: string | null;
  gallery_urls: string[];
  video_url: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface CattleInput {
  code: string;
  breed: string;
  weight_kg: number;
  price: number;
  age_months?: number | null;
  is_poel?: boolean;
  status?: CattleStatus;
  health_notes?: string | null;
  image_url?: string | null;
  gallery_urls?: string[];
  video_url?: string | null;
  is_featured?: boolean;
}

export interface Order {
  id: number;
  cattle_id: number;
  buyer_name: string;
  buyer_whatsapp: string;
  dp_amount: number;
  total_price: number;
  payment_status: PaymentStatus;
  delivery_address: string | null;
  delivery_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  cattle_code?: string | null;
  cattle_breed?: string | null;
}

export interface OrderInput {
  cattle_id: number;
  buyer_name: string;
  buyer_whatsapp: string;
  dp_amount: number;
  total_price: number;
  payment_status?: PaymentStatus;
  delivery_address?: string | null;
  delivery_date?: string | null;
  notes?: string | null;
}

export const CATTLE_STATUSES: CattleStatus[] = [
  "TERSEDIA",
  "TERBOOKING",
  "TERJUAL",
];

export const PAYMENT_STATUSES: PaymentStatus[] = ["DP", "LUNAS", "BATAL"];
