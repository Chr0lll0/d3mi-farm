"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import {
  PAYMENT_STATUSES,
  type Cattle,
  type Order,
  type PaymentStatus,
} from "@/lib/types";

interface OrderFormModalProps {
  cattleList: Cattle[];
  onClose: () => void;
  onCreated: (order: Order) => void;
}

export function OrderFormModal({
  cattleList,
  onClose,
  onCreated,
}: OrderFormModalProps) {
  const defaultCattle =
    cattleList.find((c) => c.status === "TERSEDIA") ?? cattleList[0];

  const [cattleId, setCattleId] = useState(
    defaultCattle ? String(defaultCattle.id) : ""
  );
  const [buyerName, setBuyerName] = useState("");
  const [buyerWhatsapp, setBuyerWhatsapp] = useState("");
  const [dpAmount, setDpAmount] = useState("0");
  const [totalPrice, setTotalPrice] = useState(
    defaultCattle ? String(defaultCattle.price) : ""
  );
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("DP");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSelectCattle(nextId: string) {
    setCattleId(nextId);
    const chosen = cattleList.find((c) => String(c.id) === nextId);
    if (chosen) {
      setTotalPrice(String(chosen.price));
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cattle_id: Number(cattleId),
          buyer_name: buyerName.trim(),
          buyer_whatsapp: buyerWhatsapp.trim(),
          dp_amount: Number(dpAmount || 0),
          total_price: Number(totalPrice),
          payment_status: paymentStatus,
          delivery_address: deliveryAddress.trim() || null,
          delivery_date: deliveryDate.trim() || null,
          notes: notes.trim() || null,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        order?: Order;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setError(data.error ?? "Gagal mencatat pesanan.");
        return;
      }

      const chosen = cattleList.find((c) => c.id === data.order!.cattle_id);
      onCreated({
        ...data.order,
        cattle_code: chosen?.code ?? null,
        cattle_breed: chosen?.breed ?? null,
      });
    } catch {
      setError("Terjadi kesalahan jaringan saat menyimpan pesanan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2242]/80 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#FAF6EE] border-4 border-[#0B2242] flat-shadow-crimson"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-[#0B2242] text-[#FAF6EE] px-5 py-4 border-b-4 border-[#A51420]">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F2DFBA]">
              Pencatatan Transaksi
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase">
              Catat Pesanan Baru
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pesanan"
            className="bg-[#A51420] text-[#FAF6EE] border-2 border-[#FAF6EE] p-1.5 hover:bg-[#FAF6EE] hover:text-[#0B2242]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {error && (
            <div className="bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] p-3 text-xs font-bold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
              Pilih Sapi *
            </label>
            <select
              required
              value={cattleId}
              onChange={(e) => handleSelectCattle(e.target.value)}
              className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-bold text-[#0B2242]"
            >
              {cattleList.length === 0 && (
                <option value="">Belum ada data sapi</option>
              )}
              {cattleList.map((c) => (
                <option key={c.id} value={c.id}>
                  [{c.status}] {c.code} — {c.breed} ({formatRupiah(c.price)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Nama Pembeli *
              </label>
              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Nama lengkap / Panitia Kurban"
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-semibold text-[#0B2242]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Nomor WhatsApp Pembeli *
              </label>
              <input
                type="text"
                required
                value={buyerWhatsapp}
                onChange={(e) => setBuyerWhatsapp(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-mono-code font-bold text-[#0B2242]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Nominal DP (Rp)
              </label>
              <input
                type="number"
                min="0"
                required
                value={dpAmount}
                onChange={(e) => setDpAmount(e.target.value)}
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-mono-code font-bold text-[#0B2242]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Total Harga (Rp) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={totalPrice}
                onChange={(e) => setTotalPrice(e.target.value)}
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-mono-code font-bold text-[#0B2242]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Status Pembayaran
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-extrabold text-[#0B2242]"
              >
                {PAYMENT_STATUSES.map((ps) => (
                  <option key={ps} value={ps}>
                    {ps}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Tanggal Pengiriman
              </label>
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-semibold text-[#0B2242]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
              Alamat Pengiriman
            </label>
            <textarea
              rows={2}
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Alamat lengkap lokasi pengiriman / masjid / rumah..."
              className="w-full bg-white border-2 border-[#0B2242] px-3 py-2 text-sm font-medium text-[#0B2242]"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
              Catatan Tambahan
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Misal: kirim H-1 pagi, sertakan tali tambang..."
              className="w-full bg-white border-2 border-[#0B2242] px-3 py-2 text-sm font-medium text-[#0B2242]"
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t-2 border-[#0B2242]">
            <button
              type="button"
              onClick={onClose}
              className="border-2 border-[#0B2242] bg-[#FAF6EE] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0B2242]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || cattleList.length === 0}
              className="bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] px-7 py-3 text-xs font-extrabold uppercase tracking-wider hover:bg-[#0B2242] disabled:opacity-50 flat-shadow cursor-pointer"
            >
              {saving ? "Menyimpan..." : "Simpan Pesanan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
