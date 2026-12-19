import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb, isDatabaseConfigured, normalizeOrderRow } from "@/lib/db";
import { PAYMENT_STATUSES, type PaymentStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ orders: [], databaseConfigured: false });
  }

  try {
    const sql = getDb();
    const rows = await sql`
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
    `;

    const orders = rows.map((row) => normalizeOrderRow(row as Record<string, unknown>));
    return NextResponse.json({ orders, databaseConfigured: true });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data pesanan." },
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
      { error: "DATABASE_URL belum dikonfigurasi." },
      { status: 500 }
    );
  }

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
    }

    const cattle_id = Number(body.cattle_id);
    const buyer_name = String(body.buyer_name ?? "").trim();
    const buyer_whatsapp = String(body.buyer_whatsapp ?? "").trim();
    const dp_amount = Number(body.dp_amount ?? 0);
    const total_price = Number(body.total_price ?? 0);
    const rawPayment = String(body.payment_status ?? "DP").toUpperCase();
    const payment_status: PaymentStatus = PAYMENT_STATUSES.includes(
      rawPayment as PaymentStatus
    )
      ? (rawPayment as PaymentStatus)
      : "DP";
    const delivery_address = body.delivery_address
      ? String(body.delivery_address).trim()
      : null;
    const delivery_date = body.delivery_date ? String(body.delivery_date).trim() : null;
    const notes = body.notes ? String(body.notes).trim() : null;

    if (!Number.isInteger(cattle_id) || cattle_id <= 0) {
      return NextResponse.json({ error: "Pilih sapi terlebih dahulu." }, { status: 400 });
    }

    if (!buyer_name || !buyer_whatsapp) {
      return NextResponse.json(
        { error: "Nama pembeli dan nomor WhatsApp wajib diisi." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(dp_amount) || dp_amount < 0 || !Number.isFinite(total_price) || total_price <= 0) {
      return NextResponse.json(
        { error: "Nominal DP dan total harga tidak valid." },
        { status: 400 }
      );
    }

    const sql = getDb();
    const inserted = await sql`
      INSERT INTO orders (
        cattle_id,
        buyer_name,
        buyer_whatsapp,
        dp_amount,
        total_price,
        payment_status,
        delivery_address,
        delivery_date,
        notes,
        created_at,
        updated_at
      )
      VALUES (
        ${cattle_id},
        ${buyer_name},
        ${buyer_whatsapp},
        ${dp_amount},
        ${total_price},
        ${payment_status},
        ${delivery_address},
        ${delivery_date},
        ${notes},
        NOW(),
        NOW()
      )
      RETURNING *
    `;

    // Sync cattle status when an order is created
    if (payment_status === "DP") {
      await sql`UPDATE cattle SET status = 'TERBOOKING', updated_at = NOW() WHERE id = ${cattle_id}`;
    } else if (payment_status === "LUNAS") {
      await sql`UPDATE cattle SET status = 'TERJUAL', updated_at = NOW() WHERE id = ${cattle_id}`;
    }

    const order = normalizeOrderRow(inserted[0] as Record<string, unknown>);
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan data pesanan." },
      { status: 500 }
    );
  }
}
