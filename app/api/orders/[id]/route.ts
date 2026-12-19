import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb, isDatabaseConfigured, normalizeOrderRow } from "@/lib/db";
import { PAYMENT_STATUSES, type PaymentStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

function parseId(raw: string): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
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
    return NextResponse.json({ error: "ID pesanan tidak valid." }, { status: 400 });
  }

  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
    }

    const sql = getDb();
    const existingRows = await sql`SELECT * FROM orders WHERE id = ${id} LIMIT 1`;
    if (existingRows.length === 0) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }

    const current = normalizeOrderRow(existingRows[0] as Record<string, unknown>);

    let payment_status: PaymentStatus = current.payment_status;
    if (body.payment_status !== undefined) {
      const candidate = String(body.payment_status).toUpperCase();
      if (!PAYMENT_STATUSES.includes(candidate as PaymentStatus)) {
        return NextResponse.json(
          { error: "Status pembayaran harus DP, LUNAS, atau BATAL." },
          { status: 400 }
        );
      }
      payment_status = candidate as PaymentStatus;
    }

    const buyer_name =
      body.buyer_name !== undefined ? String(body.buyer_name).trim() : current.buyer_name;
    const buyer_whatsapp =
      body.buyer_whatsapp !== undefined
        ? String(body.buyer_whatsapp).trim()
        : current.buyer_whatsapp;
    const dp_amount =
      body.dp_amount !== undefined ? Number(body.dp_amount) : current.dp_amount;
    const total_price =
      body.total_price !== undefined ? Number(body.total_price) : current.total_price;
    const delivery_address =
      body.delivery_address !== undefined
        ? body.delivery_address
          ? String(body.delivery_address).trim()
          : null
        : current.delivery_address;
    const delivery_date =
      body.delivery_date !== undefined
        ? body.delivery_date
          ? String(body.delivery_date).trim()
          : null
        : current.delivery_date;
    const notes =
      body.notes !== undefined
        ? body.notes
          ? String(body.notes).trim()
          : null
        : current.notes;

    const updatedRows = await sql`
      UPDATE orders
      SET
        buyer_name = ${buyer_name},
        buyer_whatsapp = ${buyer_whatsapp},
        dp_amount = ${dp_amount},
        total_price = ${total_price},
        payment_status = ${payment_status},
        delivery_address = ${delivery_address},
        delivery_date = ${delivery_date},
        notes = ${notes},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    // Sync cattle status when payment_status changes
    if (body.payment_status !== undefined) {
      if (payment_status === "DP") {
        await sql`UPDATE cattle SET status = 'TERBOOKING', updated_at = NOW() WHERE id = ${current.cattle_id}`;
      } else if (payment_status === "LUNAS") {
        await sql`UPDATE cattle SET status = 'TERJUAL', updated_at = NOW() WHERE id = ${current.cattle_id}`;
      } else if (payment_status === "BATAL") {
        await sql`UPDATE cattle SET status = 'TERSEDIA', updated_at = NOW() WHERE id = ${current.cattle_id}`;
      }
    }

    return NextResponse.json({
      order: normalizeOrderRow(updatedRows[0] as Record<string, unknown>),
    });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui pesanan." },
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
    return NextResponse.json({ error: "ID pesanan tidak valid." }, { status: 400 });
  }

  try {
    const sql = getDb();
    const deleted = await sql`DELETE FROM orders WHERE id = ${id} RETURNING id`;
    if (deleted.length === 0) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.error("DELETE /api/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus pesanan." },
      { status: 500 }
    );
  }
}
