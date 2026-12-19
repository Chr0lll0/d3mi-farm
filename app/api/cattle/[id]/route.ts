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

function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL belum dikonfigurasi." },
      { status: 500 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID sapi tidak valid." }, { status: 400 });
  }

  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM cattle WHERE id = ${id} LIMIT 1`;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Data sapi tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({
      cattle: normalizeCattleRow(rows[0] as Record<string, unknown>),
    });
  } catch (error) {
    console.error("GET /api/cattle/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail sapi." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL belum dikonfigurasi." },
      { status: 500 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID sapi tidak valid." }, { status: 400 });
  }

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
    }

    const sql = getDb();
    const existingRows = await sql`SELECT * FROM cattle WHERE id = ${id} LIMIT 1`;
    if (existingRows.length === 0) {
      return NextResponse.json({ error: "Data sapi tidak ditemukan." }, { status: 404 });
    }

    const current = normalizeCattleRow(existingRows[0] as Record<string, unknown>);

    const code =
      body.code !== undefined ? String(body.code).trim().toUpperCase() : current.code;
    const breed =
      body.breed !== undefined ? String(body.breed).trim() : current.breed;
    const weight_kg =
      body.weight_kg !== undefined ? Number(body.weight_kg) : current.weight_kg;
    const price = body.price !== undefined ? Number(body.price) : current.price;
    const age_months =
      body.age_months !== undefined
        ? body.age_months === null || body.age_months === ""
          ? null
          : Number(body.age_months)
        : current.age_months;
    const is_poel =
      body.is_poel !== undefined ? Boolean(body.is_poel) : current.is_poel;

    let status: CattleStatus = current.status;
    if (body.status !== undefined) {
      const candidate = String(body.status).toUpperCase();
      if (!CATTLE_STATUSES.includes(candidate as CattleStatus)) {
        return NextResponse.json(
          { error: "Status sapi harus TERSEDIA, TERBOOKING, atau TERJUAL." },
          { status: 400 }
        );
      }
      status = candidate as CattleStatus;
    }

    const health_notes =
      body.health_notes !== undefined
        ? body.health_notes
          ? String(body.health_notes).trim()
          : null
        : current.health_notes;
    const image_url =
      body.image_url !== undefined
        ? body.image_url
          ? String(body.image_url).trim()
          : null
        : current.image_url;
    const galleryInput =
      body.gallery_urls !== undefined
        ? Array.isArray(body.gallery_urls)
          ? body.gallery_urls.map((u) => String(u).trim()).filter(Boolean)
          : []
        : current.gallery_urls;
    const video_url =
      body.video_url !== undefined
        ? body.video_url
          ? String(body.video_url).trim()
          : null
        : current.video_url;
    const is_featured =
      body.is_featured !== undefined
        ? Boolean(body.is_featured)
        : current.is_featured;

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

    const galleryParam = await formatGalleryParam(galleryInput);

    const updatedRows = await sql`
      UPDATE cattle
      SET
        code = ${code},
        breed = ${breed},
        weight_kg = ${weight_kg},
        price = ${price},
        age_months = ${age_months},
        is_poel = ${is_poel},
        status = ${status},
        health_notes = ${health_notes},
        image_url = ${image_url},
        gallery_urls = ${galleryParam},
        video_url = ${video_url},
        is_featured = ${is_featured},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    return NextResponse.json({
      cattle: normalizeCattleRow(updatedRows[0] as Record<string, unknown>),
    });
  } catch (error: unknown) {
    console.error("PATCH /api/cattle/[id] error:", error);
    const pgCode =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "Kode sapi sudah digunakan oleh sapi lain." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Gagal memperbarui data sapi." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL belum dikonfigurasi." },
      { status: 500 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID sapi tidak valid." }, { status: 400 });
  }

  try {
    const sql = getDb();
    const deleted = await sql`DELETE FROM cattle WHERE id = ${id} RETURNING id`;
    if (deleted.length === 0) {
      return NextResponse.json({ error: "Data sapi tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id });
  } catch (error: unknown) {
    console.error("DELETE /api/cattle/[id] error:", error);
    const pgCode =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (pgCode === "23503") {
      return NextResponse.json(
        {
          error:
            "Sapi ini terhubung dengan data pesanan (orders). Hapus atau ubah pesanan terkait terlebih dahulu.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Gagal menghapus data sapi." },
      { status: 500 }
    );
  }
}
