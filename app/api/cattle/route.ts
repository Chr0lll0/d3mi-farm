import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  formatGalleryParam,
  getDb,
  isDatabaseConfigured,
  normalizeCattleRow,
} from "@/lib/db";
import { CATTLE_STATUSES, type CattleStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      cattle: [],
      databaseConfigured: false,
    });
  }

  try {
    const sql = getDb();
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status")?.toUpperCase() ?? "";
    const searchParam = searchParams.get("search")?.trim() ?? "";
    const sortParam = searchParams.get("sort") ?? "featured";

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

    let cattle = rows.map((row) => normalizeCattleRow(row as Record<string, unknown>));

    if (statusParam && CATTLE_STATUSES.includes(statusParam as CattleStatus)) {
      cattle = cattle.filter((item) => item.status === statusParam);
    }

    if (searchParam) {
      const q = searchParam.toLowerCase();
      cattle = cattle.filter(
        (item) =>
          item.code.toLowerCase().includes(q) ||
          item.breed.toLowerCase().includes(q)
      );
    }

    if (sortParam === "price_asc") {
      cattle.sort((a, b) => a.price - b.price);
    } else if (sortParam === "price_desc") {
      cattle.sort((a, b) => b.price - a.price);
    } else if (sortParam === "weight_asc") {
      cattle.sort((a, b) => a.weight_kg - b.weight_kg);
    } else if (sortParam === "weight_desc") {
      cattle.sort((a, b) => b.weight_kg - a.weight_kg);
    }

    return NextResponse.json({
      cattle,
      databaseConfigured: true,
    });
  } catch (error) {
    console.error("GET /api/cattle error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data katalog sapi dari database." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL belum dikonfigurasi di .env.local." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
    }

    const code = String(body.code ?? "").trim().toUpperCase();
    const breed = String(body.breed ?? "").trim();
    const weight_kg = Number(body.weight_kg);
    const price = Number(body.price);
    const age_months =
      body.age_months === null || body.age_months === undefined || body.age_months === ""
        ? null
        : Number(body.age_months);
    const is_poel = Boolean(body.is_poel);
    const rawStatus = String(body.status ?? "TERSEDIA").toUpperCase();
    const status: CattleStatus = CATTLE_STATUSES.includes(rawStatus as CattleStatus)
      ? (rawStatus as CattleStatus)
      : "TERSEDIA";
    const health_notes = body.health_notes ? String(body.health_notes).trim() : null;
    const image_url = body.image_url ? String(body.image_url).trim() : null;
    const galleryInput = Array.isArray(body.gallery_urls)
      ? body.gallery_urls.map((u) => String(u).trim()).filter(Boolean)
      : [];
    const video_url = body.video_url ? String(body.video_url).trim() : null;
    const is_featured = Boolean(body.is_featured);

    if (!code || !breed) {
      return NextResponse.json(
        { error: "Kode sapi dan ras wajib diisi." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(weight_kg) || weight_kg <= 0) {
      return NextResponse.json(
        { error: "Bobot (kg) harus berupa angka lebih dari 0." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Harga harus berupa angka lebih dari 0." },
        { status: 400 }
      );
    }

    if (age_months !== null && (!Number.isFinite(age_months) || age_months < 0)) {
      return NextResponse.json(
        { error: "Umur (bulan) tidak valid." },
        { status: 400 }
      );
    }

    const sql = getDb();
    const galleryParam = await formatGalleryParam(galleryInput);

    const rows = await sql`
      INSERT INTO cattle (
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
      )
      VALUES (
        ${code},
        ${breed},
        ${weight_kg},
        ${price},
        ${age_months},
        ${is_poel},
        ${status},
        ${health_notes},
        ${image_url},
        ${galleryParam},
        ${video_url},
        ${is_featured},
        NOW(),
        NOW()
      )
      RETURNING *
    `;

    const created = normalizeCattleRow(rows[0] as Record<string, unknown>);
    return NextResponse.json({ cattle: created }, { status: 201 });
  } catch (error: unknown) {
    console.error("POST /api/cattle error:", error);
    const pgCode =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "Kode sapi sudah digunakan. Gunakan kode sapi yang unik." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Gagal menambahkan data sapi ke database." },
      { status: 500 }
    );
  }
}
