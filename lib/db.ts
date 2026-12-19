import { neon } from "@neondatabase/serverless";
import type { Cattle, CattleStatus, Order, PaymentStatus } from "./types";

let cachedGalleryColumnType: "array" | "json" | "text" | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getDb() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL belum dikonfigurasi. Isi DATABASE_URL di file .env.local terlebih dahulu."
    );
  }
  return neon(url);
}

function parseGalleryUrls(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .map((item) => (typeof item === "string" ? item.trim() : ""))
            .filter(Boolean);
        }
      } catch {
        // fallback below
      }
    }
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
      return trimmed
        .slice(1, -1)
        .split(",")
        .map((s) => s.replace(/^"|"$/g, "").trim())
        .filter(Boolean);
    }
    return trimmed
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : fallback;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function toNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toIsoString(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return new Date().toISOString();
}

export function normalizeCattleRow(row: Record<string, unknown>): Cattle {
  const rawStatus = String(row.status ?? "TERSEDIA").toUpperCase();
  const status: CattleStatus =
    rawStatus === "TERBOOKING" || rawStatus === "TERJUAL" ? rawStatus : "TERSEDIA";

  return {
    id: toNumber(row.id),
    code: String(row.code ?? ""),
    breed: String(row.breed ?? ""),
    weight_kg: toNumber(row.weight_kg),
    price: toNumber(row.price),
    age_months: toNullableNumber(row.age_months),
    is_poel: Boolean(row.is_poel),
    status,
    health_notes: row.health_notes ? String(row.health_notes) : null,
    image_url: row.image_url ? String(row.image_url) : null,
    gallery_urls: parseGalleryUrls(row.gallery_urls),
    video_url: row.video_url ? String(row.video_url) : null,
    is_featured: Boolean(row.is_featured),
    created_at: toIsoString(row.created_at),
    updated_at: toIsoString(row.updated_at),
  };
}

export function normalizeOrderRow(row: Record<string, unknown>): Order {
  const rawPayment = String(row.payment_status ?? "DP").toUpperCase();
  const payment_status: PaymentStatus =
    rawPayment === "LUNAS" || rawPayment === "BATAL" ? rawPayment : "DP";

  return {
    id: toNumber(row.id),
    cattle_id: toNumber(row.cattle_id),
    buyer_name: String(row.buyer_name ?? ""),
    buyer_whatsapp: String(row.buyer_whatsapp ?? ""),
    dp_amount: toNumber(row.dp_amount),
    total_price: toNumber(row.total_price),
    payment_status,
    delivery_address: row.delivery_address ? String(row.delivery_address) : null,
    delivery_date: row.delivery_date ? String(row.delivery_date) : null,
    notes: row.notes ? String(row.notes) : null,
    created_at: toIsoString(row.created_at),
    updated_at: toIsoString(row.updated_at),
    cattle_code: row.cattle_code ? String(row.cattle_code) : null,
    cattle_breed: row.cattle_breed ? String(row.cattle_breed) : null,
  };
}

/**
 * Detects whether cattle.gallery_urls is TEXT[], JSONB/JSON, or TEXT
 * so INSERT/UPDATE works smoothly without altering existing Neon tables.
 */
export async function getGalleryColumnType(): Promise<"array" | "json" | "text"> {
  if (cachedGalleryColumnType) return cachedGalleryColumnType;
  try {
    const sql = getDb();
    const rows = await sql`
      SELECT data_type
      FROM information_schema.columns
      WHERE table_name = 'cattle' AND column_name = 'gallery_urls'
      LIMIT 1
    `;
    const dataType = String(rows[0]?.data_type ?? "").toLowerCase();
    if (dataType === "array") {
      cachedGalleryColumnType = "array";
    } else if (dataType === "json" || dataType === "jsonb") {
      cachedGalleryColumnType = "json";
    } else {
      cachedGalleryColumnType = "text";
    }
  } catch {
    cachedGalleryColumnType = "array";
  }
  return cachedGalleryColumnType;
}

export async function formatGalleryParam(urls: string[]): Promise<string[] | string> {
  const clean = urls.map((u) => u.trim()).filter(Boolean);
  const colType = await getGalleryColumnType();
  if (colType === "array") return clean;
  return JSON.stringify(clean);
}
