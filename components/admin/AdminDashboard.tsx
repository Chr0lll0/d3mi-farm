"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Database,
  ExternalLink,
  ImageOff,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { CattleStatusBadge, PaymentStatusBadge } from "@/components/StatusBadge";
import { formatAgeMonths, formatRupiah, formatWeight } from "@/lib/format";
import {
  CATTLE_STATUSES,
  PAYMENT_STATUSES,
  type Cattle,
  type CattleStatus,
  type Order,
  type PaymentStatus,
} from "@/lib/types";
import { CattleFormModal } from "./CattleFormModal";
import { OrderFormModal } from "./OrderFormModal";

interface AdminDashboardProps {
  initialCattle: Cattle[];
  initialOrders: Order[];
  databaseConfigured: boolean;
  s3Configured: boolean;
  databaseError?: string | null;
}

export function AdminDashboard({
  initialCattle,
  initialOrders,
  databaseConfigured,
  s3Configured,
  databaseError,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"cattle" | "orders">("cattle");
  const [cattleList, setCattleList] = useState<Cattle[]>(initialCattle);
  const [ordersList, setOrdersList] = useState<Order[]>(initialOrders);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | CattleStatus>("ALL");

  const [cattleModalOpen, setCattleModalOpen] = useState(false);
  const [editingCattle, setEditingCattle] = useState<Cattle | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);

  const [busyCattleId, setBusyCattleId] = useState<number | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function showToast(type: "success" | "error", message: string) {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }

  const stats = useMemo(() => {
    return {
      total: cattleList.length,
      available: cattleList.filter((c) => c.status === "TERSEDIA").length,
      booked: cattleList.filter((c) => c.status === "TERBOOKING").length,
      sold: cattleList.filter((c) => c.status === "TERJUAL").length,
    };
  }, [cattleList]);

  const filteredCattle = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cattleList.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.breed.toLowerCase().includes(q)
      );
    });
  }, [cattleList, searchQuery, statusFilter]);

  async function refreshAll() {
    setRefreshing(true);
    try {
      const [cattleRes, ordersRes] = await Promise.all([
        fetch("/api/cattle", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
      ]);
      if (cattleRes.ok) {
        const cData = (await cattleRes.json()) as { cattle?: Cattle[] };
        if (cData.cattle) setCattleList(cData.cattle);
      }
      if (ordersRes.ok) {
        const oData = (await ordersRes.json()) as { orders?: Order[] };
        if (oData.orders) setOrdersList(oData.orders);
      }
      showToast("success", "Data berhasil disinkronkan dari database Neon.");
    } catch {
      showToast("error", "Gagal menyegarkan data.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleQuickStatusChange(cattle: Cattle, nextStatus: CattleStatus) {
    if (cattle.status === nextStatus) return;
    setBusyCattleId(cattle.id);

    try {
      const res = await fetch(`/api/cattle/${cattle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        cattle?: Cattle;
        error?: string;
      };

      if (!res.ok || !data.cattle) {
        showToast("error", data.error ?? "Gagal mengubah status sapi.");
        return;
      }

      setCattleList((prev) =>
        prev.map((item) => (item.id === cattle.id ? data.cattle! : item))
      );
      showToast(
        "success",
        `Status ${cattle.code} diubah menjadi ${nextStatus}.`
      );
    } catch {
      showToast("error", "Terjadi kesalahan jaringan.");
    } finally {
      setBusyCattleId(null);
    }
  }

  async function handleDeleteCattle(cattle: Cattle) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus sapi ${cattle.code} (${cattle.breed})? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    setBusyCattleId(cattle.id);
    try {
      const res = await fetch(`/api/cattle/${cattle.id}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        showToast("error", data.error ?? "Gagal menghapus sapi.");
        return;
      }

      setCattleList((prev) => prev.filter((item) => item.id !== cattle.id));
      showToast("success", `Sapi ${cattle.code} berhasil dihapus.`);
    } catch {
      showToast("error", "Terjadi kesalahan jaringan saat menghapus data.");
    } finally {
      setBusyCattleId(null);
    }
  }

  async function handleOrderPaymentStatus(
    order: Order,
    nextStatus: PaymentStatus
  ) {
    if (order.payment_status === nextStatus) return;
    setBusyOrderId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payment_status: nextStatus }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        order?: Order;
        error?: string;
      };

      if (!res.ok || !data.order) {
        showToast("error", data.error ?? "Gagal mengubah status pembayaran.");
        return;
      }

      setOrdersList((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...data.order!,
                cattle_code: o.cattle_code,
                cattle_breed: o.cattle_breed,
              }
            : o
        )
      );

      // Reflect synced cattle status locally
      const syncedStatus: CattleStatus =
        nextStatus === "LUNAS"
          ? "TERJUAL"
          : nextStatus === "DP"
            ? "TERBOOKING"
            : "TERSEDIA";
      setCattleList((prev) =>
        prev.map((c) =>
          c.id === order.cattle_id ? { ...c, status: syncedStatus } : c
        )
      );

      showToast(
        "success",
        `Pembayaran #${order.id} diperbarui menjadi ${nextStatus}.`
      );
    } catch {
      showToast("error", "Terjadi kesalahan jaringan.");
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleDeleteOrder(order: Order) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus pesanan atas nama ${order.buyer_name}?`
    );
    if (!confirmed) return;

    setBusyOrderId(order.id);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("error", "Gagal menghapus pesanan.");
        return;
      }
      setOrdersList((prev) => prev.filter((o) => o.id !== order.id));
      showToast("success", "Pesanan berhasil dihapus.");
    } catch {
      showToast("error", "Terjadi kesalahan jaringan.");
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#0B2242] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0B2242] text-[#FAF6EE] border-b-4 border-[#A51420]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/logo.png"
              alt="Logo D3MI FARM"
              className="h-12 w-12 shrink-0 object-contain bg-transparent"
            />
            <div className="min-w-0">
              <div className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-wider truncate">
                ADMIN D3MI FARM
              </div>
              <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#F2DFBA]">
                Wonosobo Fattening · Manajemen Kandang
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refreshAll}
              disabled={refreshing}
              title="Segarkan data"
              className="inline-flex items-center gap-1.5 border-2 border-[#F2DFBA] px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-[#F2DFBA] hover:bg-[#F2DFBA] hover:text-[#0B2242] cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 bg-[#F2DFBA] border-2 border-[#FAF6EE] px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-[#0B2242] hover:bg-[#FAF6EE]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lihat Katalog</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-[#A51420] border-2 border-[#FAF6EE] px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-[#FAF6EE] hover:bg-[#FAF6EE] hover:text-[#0B2242] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Toast Feedback */}
        {toast && (
          <div
            className={`border-2 border-[#0B2242] px-4 py-3 text-xs font-extrabold uppercase tracking-wider flat-shadow ${
              toast.type === "success"
                ? "bg-[#0B2242] text-[#F2DFBA]"
                : "bg-[#A51420] text-[#FAF6EE]"
            }`}
          >
            {toast.message}
          </div>
        )}

        {/* Environment warnings */}
        {!databaseConfigured && (
          <div className="bg-[#F2DFBA] border-2 border-[#A51420] p-4 flex items-start gap-3">
            <Database className="h-5 w-5 text-[#A51420] shrink-0 mt-0.5" />
            <div className="text-xs font-semibold text-[#0B2242]">
              <strong>DATABASE_URL belum diisi.</strong> Lengkapi{" "}
              <code className="font-mono-code bg-[#FAF6EE] px-1">.env.local</code>{" "}
              untuk mulai mengelola tabel <code className="font-mono-code">cattle</code>{" "}
              dan <code className="font-mono-code">orders</code> di Neon.
            </div>
          </div>
        )}

        {databaseError && (
          <div className="bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] p-4 text-xs font-bold">
            {databaseError}
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#FAF6EE] border-2 border-[#0B2242] p-4 flat-shadow">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B2242]/70">
              Total Stok Sapi
            </div>
            <div className="font-mono-code text-3xl font-extrabold text-[#0B2242] mt-1">
              {stats.total}
            </div>
          </div>
          <div className="bg-[#0B2242] text-[#FAF6EE] border-2 border-[#0B2242] p-4 flat-shadow">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#F2DFBA]">
              Tersedia
            </div>
            <div className="font-mono-code text-3xl font-extrabold text-[#F2DFBA] mt-1">
              {stats.available}
            </div>
          </div>
          <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-4 flat-shadow">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B2242]">
              Terbooking
            </div>
            <div className="font-mono-code text-3xl font-extrabold text-[#0B2242] mt-1">
              {stats.booked}
            </div>
          </div>
          <div className="bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] p-4 flat-shadow">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#F2DFBA]">
              Terjual
            </div>
            <div className="font-mono-code text-3xl font-extrabold text-[#FAF6EE] mt-1">
              {stats.sold}
            </div>
          </div>
        </section>

        {/* Tab Bar + Primary Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#0B2242] pb-4">
          <div className="inline-flex border-2 border-[#0B2242] bg-[#F2DFBA]">
            <button
              type="button"
              onClick={() => setActiveTab("cattle")}
              className={`px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider cursor-pointer ${
                activeTab === "cattle"
                  ? "bg-[#0B2242] text-[#F2DFBA]"
                  : "text-[#0B2242] hover:bg-[#FAF6EE]"
              }`}
            >
              Manajemen Sapi ({cattleList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider border-l-2 border-[#0B2242] cursor-pointer ${
                activeTab === "orders"
                  ? "bg-[#0B2242] text-[#F2DFBA]"
                  : "text-[#0B2242] hover:bg-[#FAF6EE]"
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              Pesanan ({ordersList.length})
            </button>
          </div>

          {activeTab === "cattle" ? (
            <button
              type="button"
              disabled={!databaseConfigured}
              onClick={() => {
                setEditingCattle(null);
                setCattleModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] px-5 py-3 text-xs font-extrabold uppercase tracking-wider hover:bg-[#0B2242] disabled:opacity-50 flat-shadow cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Tambah Sapi Baru
            </button>
          ) : (
            <button
              type="button"
              disabled={!databaseConfigured || cattleList.length === 0}
              onClick={() => setOrderModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] px-5 py-3 text-xs font-extrabold uppercase tracking-wider hover:bg-[#0B2242] disabled:opacity-50 flat-shadow cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Catat Pesanan Baru
            </button>
          )}
        </div>

        {/* CATTLE MANAGEMENT TAB */}
        {activeTab === "cattle" && (
          <div className="space-y-4">
            {/* Search & Status Filter */}
            <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-3.5 flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0B2242]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kode sapi atau ras..."
                  className="w-full bg-[#FAF6EE] border-2 border-[#0B2242] pl-9 pr-3 py-2 text-sm font-semibold text-[#0B2242] focus:outline-none focus:bg-white"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["ALL", ...CATTLE_STATUSES] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`border-2 border-[#0B2242] px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider cursor-pointer ${
                      statusFilter === st
                        ? "bg-[#0B2242] text-[#F2DFBA]"
                        : "bg-[#FAF6EE] text-[#0B2242] hover:bg-[#0B2242] hover:text-[#FAF6EE]"
                    }`}
                  >
                    {st === "ALL" ? "Semua" : st}
                  </button>
                ))}
              </div>
            </div>

            {filteredCattle.length === 0 ? (
              <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-10 text-center flat-shadow">
                <p className="font-display text-2xl font-extrabold uppercase text-[#0B2242]">
                  Belum Ada Data Sapi
                </p>
                <p className="text-xs font-semibold text-[#0B2242]/75 mt-1">
                  Klik tombol &quot;Tambah Sapi Baru&quot; untuk menambahkan stok sapi
                  ke tabel cattle.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredCattle.map((item) => {
                  const isBusy = busyCattleId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="bg-[#FAF6EE] border-2 border-[#0B2242] p-4 flat-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      {/* Left: Photo + Core Info */}
                      <div className="flex items-start gap-4 min-w-0 flex-1">
                        <div className="h-20 w-24 shrink-0 bg-[#0B2242] border-2 border-[#0B2242] overflow-hidden flex items-center justify-center">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.code}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageOff className="h-6 w-6 text-[#F2DFBA]" />
                          )}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-code bg-[#0B2242] text-[#F2DFBA] px-2 py-0.5 text-xs font-extrabold">
                              {item.code}
                            </span>
                            <CattleStatusBadge status={item.status} />
                            {item.is_featured && (
                              <span className="inline-flex items-center gap-1 bg-[#A51420] text-[#FAF6EE] px-2 py-0.5 text-[10px] font-extrabold uppercase">
                                <Star className="h-3 w-3 fill-current" />
                                Unggulan
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-2xl font-extrabold uppercase text-[#0B2242] leading-tight">
                            {item.breed}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-[#0B2242]/80">
                            <span className="font-mono-code text-sm font-extrabold text-[#A51420]">
                              {formatRupiah(item.price)}
                            </span>
                            <span className="font-mono-code">
                              {formatWeight(item.weight_kg)}
                            </span>
                            <span>Umur: {formatAgeMonths(item.age_months)}</span>
                            <span>Poel: {item.is_poel ? "YA" : "BELUM"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right: 1-Click Status Buttons + Edit/Delete */}
                      <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                        <div className="flex items-center border-2 border-[#0B2242] bg-[#F2DFBA]">
                          {CATTLE_STATUSES.map((st) => {
                            const active = item.status === st;
                            const activeStyle =
                              st === "TERSEDIA"
                                ? "bg-[#0B2242] text-[#F2DFBA]"
                                : st === "TERBOOKING"
                                  ? "bg-[#F2DFBA] text-[#0B2242] underline decoration-2"
                                  : "bg-[#A51420] text-[#FAF6EE]";
                            return (
                              <button
                                key={st}
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleQuickStatusChange(item, st)}
                                className={`flex-1 px-2.5 py-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider border-r last:border-r-0 border-[#0B2242] transition-colors cursor-pointer disabled:opacity-50 ${
                                  active
                                    ? activeStyle
                                    : "bg-[#FAF6EE] text-[#0B2242]/75 hover:bg-[#0B2242] hover:text-[#FAF6EE]"
                                }`}
                              >
                                {st}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setEditingCattle(item);
                              setCattleModalOpen(true);
                            }}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-[#0B2242] text-[#F2DFBA] border-2 border-[#0B2242] px-3 py-2 text-xs font-extrabold uppercase hover:bg-[#F2DFBA] hover:text-[#0B2242] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDeleteCattle(item)}
                            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-[#FAF6EE] text-[#A51420] border-2 border-[#A51420] px-3 py-2 text-xs font-extrabold uppercase hover:bg-[#A51420] hover:text-[#FAF6EE] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="space-y-3">
            {ordersList.length === 0 ? (
              <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-10 text-center flat-shadow">
                <p className="font-display text-2xl font-extrabold uppercase text-[#0B2242]">
                  Belum Ada Data Pesanan
                </p>
                <p className="text-xs font-semibold text-[#0B2242]/75 mt-1">
                  Klik &quot;Catat Pesanan Baru&quot; untuk mencatat DP, pelunasan,
                  dan jadwal pengiriman sapi kurban.
                </p>
              </div>
            ) : (
              ordersList.map((order) => {
                const isBusy = busyOrderId === order.id;
                return (
                  <div
                    key={order.id}
                    className="bg-[#FAF6EE] border-2 border-[#0B2242] p-4 flat-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code bg-[#0B2242] text-[#F2DFBA] px-2 py-0.5 text-xs font-extrabold">
                          ORDER #{order.id}
                        </span>
                        <PaymentStatusBadge status={order.payment_status} />
                        {order.cattle_code && (
                          <span className="font-mono-code bg-[#F2DFBA] border border-[#0B2242] px-2 py-0.5 text-xs font-extrabold text-[#0B2242]">
                            {order.cattle_code} · {order.cattle_breed}
                          </span>
                        )}
                      </div>

                      <div className="font-display text-2xl font-extrabold uppercase text-[#0B2242]">
                        {order.buyer_name}
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-[#0B2242]/80">
                        <span className="font-mono-code">
                          WA: {order.buyer_whatsapp}
                        </span>
                        <span className="font-mono-code text-[#0B2242]">
                          DP: {formatRupiah(order.dp_amount)}
                        </span>
                        <span className="font-mono-code text-[#A51420]">
                          Total: {formatRupiah(order.total_price)}
                        </span>
                        {order.delivery_date && (
                          <span>Kirim: {order.delivery_date}</span>
                        )}
                      </div>

                      {order.delivery_address && (
                        <p className="text-xs text-[#0B2242]/75">
                          Alamat: {order.delivery_address}
                        </p>
                      )}
                      {order.notes && (
                        <p className="text-xs italic text-[#0B2242]/70">
                          Catatan: {order.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <div className="flex border-2 border-[#0B2242]">
                        {PAYMENT_STATUSES.map((ps) => {
                          const active = order.payment_status === ps;
                          return (
                            <button
                              key={ps}
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleOrderPaymentStatus(order, ps)}
                              className={`px-3 py-2 text-[11px] font-extrabold uppercase border-r last:border-r-0 border-[#0B2242] cursor-pointer ${
                                active
                                  ? ps === "BATAL"
                                    ? "bg-[#A51420] text-[#FAF6EE]"
                                    : "bg-[#0B2242] text-[#F2DFBA]"
                                  : "bg-[#FAF6EE] text-[#0B2242] hover:bg-[#F2DFBA]"
                              }`}
                            >
                              {ps}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteOrder(order)}
                        className="inline-flex items-center gap-1 bg-[#FAF6EE] text-[#A51420] border-2 border-[#A51420] px-3 py-2 text-xs font-extrabold uppercase hover:bg-[#A51420] hover:text-[#FAF6EE] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </main>

      {/* Cattle Create/Edit Modal */}
      {cattleModalOpen && (
        <CattleFormModal
          initialData={editingCattle}
          s3Configured={s3Configured}
          onClose={() => {
            setCattleModalOpen(false);
            setEditingCattle(null);
          }}
          onSaved={(saved, isEdit) => {
            if (isEdit) {
              setCattleList((prev) =>
                prev.map((item) => (item.id === saved.id ? saved : item))
              );
              showToast("success", `Data sapi ${saved.code} berhasil diperbarui.`);
            } else {
              setCattleList((prev) => [saved, ...prev]);
              showToast("success", `Sapi ${saved.code} berhasil ditambahkan.`);
            }
            setCattleModalOpen(false);
            setEditingCattle(null);
          }}
        />
      )}

      {/* Order Create Modal */}
      {orderModalOpen && (
        <OrderFormModal
          cattleList={cattleList}
          onClose={() => setOrderModalOpen(false)}
          onCreated={(created) => {
            setOrdersList((prev) => [created, ...prev]);
            const syncedStatus: CattleStatus =
              created.payment_status === "LUNAS"
                ? "TERJUAL"
                : created.payment_status === "DP"
                  ? "TERBOOKING"
                  : "TERSEDIA";
            setCattleList((prev) =>
              prev.map((c) =>
                c.id === created.cattle_id ? { ...c, status: syncedStatus } : c
              )
            );
            setOrderModalOpen(false);
            showToast(
              "success",
              `Pesanan atas nama ${created.buyer_name} berhasil dicatat.`
            );
          }}
        />
      )}
    </div>
  );
}
