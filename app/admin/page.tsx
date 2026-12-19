import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import {
  isAdminAuthenticated,
  isAdminPasswordConfigured,
} from "@/lib/auth";
import {
  getDb,
  isDatabaseConfigured,
  normalizeCattleRow,
  normalizeOrderRow,
} from "@/lib/db";
import { isS3Configured } from "@/lib/s3";
import type { Cattle, Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Panel | D3MI FARM — Wonosobo Fattening",
  robots: { index: false, follow: false },
};

async function loadAdminData(): Promise<{
  cattle: Cattle[];
  orders: Order[];
  databaseError: string | null;
}> {
  if (!isDatabaseConfigured()) {
    return { cattle: [], orders: [], databaseError: null };
  }

  try {
    const sql = getDb();
    const [cattleRows, orderRows] = await Promise.all([
      sql`
        SELECT
          id,
          code,
          breed,
          weight_kg,
          price,
          age_months,
          is_poel,
          status,
          health_notes,
          image_url,
          gallery_urls,
          video_url,
          is_featured,
          created_at,
          updated_at
        FROM cattle
        ORDER BY is_featured DESC, created_at DESC, id DESC
      `,
      sql`
        SELECT
          o.id,
          o.cattle_id,
          o.buyer_name,
          o.buyer_whatsapp,
          o.dp_amount,
          o.total_price,
          o.payment_status,
          o.delivery_address,
          o.delivery_date,
          o.notes,
          o.created_at,
          o.updated_at,
          c.code AS cattle_code,
          c.breed AS cattle_breed
        FROM orders o
        LEFT JOIN cattle c ON c.id = o.cattle_id
        ORDER BY o.created_at DESC, o.id DESC
      `,
    ]);

    return {
      cattle: cattleRows.map((row) =>
        normalizeCattleRow(row as Record<string, unknown>)
      ),
      orders: orderRows.map((row) =>
        normalizeOrderRow(row as Record<string, unknown>)
      ),
      databaseError: null,
    };
  } catch (error) {
    console.error("Failed to fetch admin data:", error);
    return {
      cattle: [],
      orders: [],
      databaseError:
        "Gagal terhubung ke database Neon. Periksa kembali nilai DATABASE_URL.",
    };
  }
}

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const passwordConfigured = isAdminPasswordConfigured();

  if (!authenticated) {
    return <AdminLoginForm passwordConfigured={passwordConfigured} />;
  }

  const databaseConfigured = isDatabaseConfigured();
  const s3Configured = isS3Configured();
  const { cattle, orders, databaseError } = await loadAdminData();

  return (
    <AdminDashboard
      initialCattle={cattle}
      initialOrders={orders}
      databaseConfigured={databaseConfigured}
      s3Configured={s3Configured}
      databaseError={databaseError}
    />
  );
}
