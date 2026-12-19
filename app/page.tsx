import { CattleCatalog } from "@/components/CattleCatalog";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { LocationSection } from "@/components/LocationSection";
import { Navbar } from "@/components/Navbar";
import { getDb, isDatabaseConfigured, normalizeCattleRow } from "@/lib/db";
import type { Cattle } from "@/lib/types";

export const dynamic = "force-dynamic";

async function loadCattle(): Promise<{
  cattle: Cattle[];
  databaseConfigured: boolean;
  databaseError: string | null;
}> {
  if (!isDatabaseConfigured()) {
    return {
      cattle: [],
      databaseConfigured: false,
      databaseError: null,
    };
  }

  try {
    const sql = getDb();
    const rows = await sql`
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
      ORDER BY
        is_featured DESC,
        CASE status
          WHEN 'TERSEDIA' THEN 0
          WHEN 'TERBOOKING' THEN 1
          ELSE 2
        END ASC,
        created_at DESC,
        id DESC
    `;

    return {
      cattle: rows.map((row) => normalizeCattleRow(row as Record<string, unknown>)),
      databaseConfigured: true,
      databaseError: null,
    };
  } catch (error) {
    console.error("Failed to fetch cattle on Home page:", error);
    return {
      cattle: [],
      databaseConfigured: true,
      databaseError:
        "Gagal terhubung ke database Neon. Periksa kembali nilai DATABASE_URL dan pastikan tabel cattle tersedia.",
    };
  }
}

export default async function HomePage() {
  const { cattle, databaseConfigured, databaseError } = await loadCattle();
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#0B2242]">
      <Navbar whatsappNumber={whatsappNumber} />
      <main className="flex-1">
        <HeroSection whatsappNumber={whatsappNumber} />
        <CattleCatalog
          initialCattle={cattle}
          databaseConfigured={databaseConfigured}
          databaseError={databaseError}
          whatsappNumber={whatsappNumber}
        />
        <LocationSection whatsappNumber={whatsappNumber} />
      </main>
      <Footer whatsappNumber={whatsappNumber} />
    </div>
  );
}
