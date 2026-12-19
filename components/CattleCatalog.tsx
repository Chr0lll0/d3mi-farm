"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Database,
  Eye,
  ImageOff,
  MessageCircle,
  PlayCircle,
  Scale,
  Search,
  Star,
  X,
} from "lucide-react";
import {
  buildWhatsAppOrderUrl,
  formatRupiah,
  formatWeight,
} from "@/lib/format";
import type { Cattle, CattleStatus } from "@/lib/types";
import { CattleDetailModal } from "./CattleDetailModal";
import { ParallaxLayer } from "./ParallaxLayer";
import { CattleStatusBadge } from "./StatusBadge";

interface CattleCatalogProps {
  initialCattle: Cattle[];
  databaseConfigured: boolean;
  databaseError?: string | null;
  whatsappNumber?: string;
}

type StatusFilter = "ALL" | CattleStatus;
type SortOption =
  | "featured"
  | "price_asc"
  | "price_desc"
  | "weight_desc"
  | "weight_asc";

export function CattleCatalog({
  initialCattle,
  databaseConfigured,
  databaseError,
  whatsappNumber,
}: CattleCatalogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [selectedCattle, setSelectedCattle] = useState<Cattle | null>(null);

  const statusCounts = useMemo(() => {
    const counts = {
      ALL: initialCattle.length,
      TERSEDIA: 0,
      TERBOOKING: 0,
      TERJUAL: 0,
    };
    for (const item of initialCattle) {
      counts[item.status] += 1;
    }
    return counts;
  }, [initialCattle]);

  const filteredCattle = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = initialCattle.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.code.toLowerCase().includes(q) ||
        item.breed.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered];
    if (sortBy === "price_asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === "weight_desc") {
      sorted.sort((a, b) => b.weight_kg - a.weight_kg);
    } else if (sortBy === "weight_asc") {
      sorted.sort((a, b) => a.weight_kg - b.weight_kg);
    } else {
      sorted.sort((a, b) => {
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      });
    }

    return sorted;
  }, [initialCattle, searchQuery, statusFilter, sortBy]);

  const filterTabs: { key: StatusFilter; label: string }[] = [
    { key: "ALL", label: "Semua" },
    { key: "TERSEDIA", label: "Tersedia" },
    { key: "TERBOOKING", label: "Terbooking" },
    { key: "TERJUAL", label: "Terjual" },
  ];

  return (
    <section
      id="katalog"
      className="bg-[#FAF6EE] py-12 sm:py-20 border-b-4 border-[#0B2242] overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <ParallaxLayer
          mode="viewport"
          speed={0.08}
          maxOffset={12}
          className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-8"
        >
          <div>
            <div className="inline-block bg-[#A51420] text-[#FAF6EE] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.2em] mb-2">
              Stok Real-Time Kandang
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#0B2242]">
              KATALOG SAPI KURBAN
            </h2>
          </div>
          <p className="text-sm sm:text-base font-semibold text-[#0B2242]/80 max-w-lg">
            Pilih sapi untuk melihat detail bobot, umur, status poel, catatan
            kesehatan, video YouTube kandang, dan pesan langsung via WhatsApp.
          </p>
        </ParallaxLayer>

        {/* Mobile-First Controls Panel */}
        <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-3.5 sm:p-5 mb-6 sm:mb-8 space-y-3 sm:space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Full-Width Search (min-h-[44px]) */}
            <div className="lg:col-span-7 relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0B2242]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kode atau ras (mis. D3M-01, Limousin)..."
                className="w-full min-h-[44px] bg-[#FAF6EE] border-2 border-[#0B2242] pl-10 pr-11 py-2.5 text-sm font-semibold text-[#0B2242] placeholder:text-[#0B2242]/50 focus:outline-none focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-0 top-0 h-full min-w-[44px] inline-flex items-center justify-center text-[#A51420] hover:text-[#0B2242] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Easy-to-Tap Sort Dropdown (min-h-[44px]) */}
            <div className="lg:col-span-5 flex items-center gap-2 min-h-[44px] bg-[#FAF6EE] border-2 border-[#0B2242] px-3">
              <ArrowUpDown className="h-4 w-4 shrink-0 text-[#A51420]" />
              <label
                htmlFor="catalog-sort"
                className="text-xs font-extrabold uppercase tracking-wider text-[#0B2242] shrink-0"
              >
                Urutkan:
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full min-h-[42px] bg-transparent py-2 text-sm font-bold text-[#0B2242] focus:outline-none cursor-pointer"
              >
                <option value="featured">Unggulan & Terbaru</option>
                <option value="price_asc">Harga Termurah → Termahal</option>
                <option value="price_desc">Harga Termahal → Termurah</option>
                <option value="weight_desc">Bobot Terberat → Teringan</option>
                <option value="weight_asc">Bobot Teringan → Terberat</option>
              </select>
            </div>
          </div>

          {/* Single-Row Horizontally Scrollable Status Filter Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap no-scrollbar -mx-1 px-1 pb-0.5">
              {filterTabs.map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`shrink-0 min-h-[44px] inline-flex items-center gap-2 border-2 border-[#0B2242] px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                      active
                        ? "bg-[#0B2242] text-[#F2DFBA]"
                        : "bg-[#FAF6EE] text-[#0B2242] hover:bg-[#0B2242] hover:text-[#FAF6EE]"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono-code px-1.5 py-0.5 text-[11px] ${
                        active
                          ? "bg-[#A51420] text-[#FAF6EE]"
                          : "bg-[#F2DFBA] text-[#0B2242]"
                      }`}
                    >
                      {statusCounts[tab.key]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="shrink-0 text-xs font-extrabold uppercase tracking-wider text-[#0B2242]">
              Menampilkan{" "}
              <span className="font-mono-code text-[#A51420]">
                {filteredCattle.length}
              </span>{" "}
              dari{" "}
              <span className="font-mono-code">{initialCattle.length}</span> ekor
            </div>
          </div>
        </div>

        {/* Database not configured / Error states */}
        {!databaseConfigured ? (
          <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-6 sm:p-8 text-center">
            <Database className="h-10 w-10 text-[#A51420] mx-auto mb-3" />
            <h3 className="font-display text-2xl font-extrabold uppercase text-[#0B2242]">
              Koneksi Database Belum Diisi
            </h3>
            <p className="text-sm font-medium text-[#0B2242]/85 max-w-xl mx-auto mt-2">
              Isi <code className="font-mono-code bg-[#FAF6EE] px-1.5 py-0.5 border border-[#0B2242]">DATABASE_URL</code> di file{" "}
              <code className="font-mono-code bg-[#FAF6EE] px-1.5 py-0.5 border border-[#0B2242]">.env.local</code> dengan koneksi PostgreSQL Neon Anda, lalu restart server untuk menampilkan katalog sapi secara dinamis.
            </p>
          </div>
        ) : databaseError ? (
          <div className="bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] p-6">
            <h3 className="font-display text-2xl font-extrabold uppercase">
              Gagal Memuat Katalog
            </h3>
            <p className="text-sm mt-1">{databaseError}</p>
          </div>
        ) : filteredCattle.length === 0 ? (
          <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-8 sm:p-10 text-center">
            <h3 className="font-display text-3xl font-extrabold uppercase text-[#0B2242]">
              {initialCattle.length === 0
                ? "Belum Ada Stok Sapi Ditampilkan"
                : "Sapi Tidak Ditemukan"}
            </h3>
            <p className="text-sm font-semibold text-[#0B2242]/80 mt-2">
              {initialCattle.length === 0
                ? "Tambahkan data sapi melalui halaman Admin (/admin) agar muncul di katalog ini."
                : "Coba ubah kata kunci pencarian atau filter status untuk melihat sapi lainnya."}
            </p>
            {(searchQuery || statusFilter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("ALL");
                }}
                className="mt-4 min-h-[44px] inline-flex items-center gap-2 bg-[#0B2242] text-[#F2DFBA] border-2 border-[#0B2242] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider hover:bg-[#A51420] hover:text-[#FAF6EE] cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          /* Mobile-First Cattle Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredCattle.map((item) => {
              const waHref = buildWhatsAppOrderUrl(item, whatsappNumber);
              return (
                <article
                  key={item.id}
                  className="bg-[#FAF6EE] border-2 border-[#0B2242] flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {/* Crisp 4:3 Photo Header */}
                    <button
                      type="button"
                      onClick={() => setSelectedCattle(item)}
                      className="relative block aspect-[4/3] w-full bg-[#0B2242] border-b-2 border-[#0B2242] overflow-hidden text-left group cursor-pointer"
                    >
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={`${item.code} - ${item.breed}`}
                          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />
                      ) : (
                        <div className="h-full w-full flex flex-col items-center justify-center text-[#F2DFBA] p-4">
                          <ImageOff className="h-10 w-10 mb-2" />
                          <span className="text-xs font-extrabold uppercase tracking-wider">
                            Foto Belum Diunggah
                          </span>
                        </div>
                      )}

                      {/* Top Bar Overlays */}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2">
                        <span className="font-mono-code bg-[#0B2242] text-[#F2DFBA] border-2 border-[#F2DFBA] px-2.5 py-0.5 text-xs font-extrabold">
                          {item.code}
                        </span>
                        <CattleStatusBadge status={item.status} />
                      </div>

                      {/* Bottom Overlays */}
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                        {item.is_featured ? (
                          <span className="inline-flex items-center gap-1 bg-[#A51420] text-[#FAF6EE] border-2 border-[#FAF6EE] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                            <Star className="h-3 w-3 fill-current" />
                            Unggulan
                          </span>
                        ) : (
                          <span />
                        )}
                        {item.video_url && (
                          <span className="inline-flex items-center gap-1 bg-[#0B2242] text-[#FAF6EE] border-2 border-[#F2DFBA] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                            <PlayCircle className="h-3 w-3 text-[#F2DFBA]" />
                            Video
                          </span>
                        )}
                      </div>
                    </button>

                    {/* Clear At-a-Glance Hierarchy Body */}
                    <div className="p-4 sm:p-5 space-y-3.5">
                      {/* Code + Breed + Weight */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-mono-code text-xs font-extrabold uppercase tracking-wider text-[#0B2242]/70">
                            KODE {item.code}
                          </div>
                          <h3 className="font-display text-2xl sm:text-[26px] font-extrabold uppercase text-[#0B2242] leading-tight mt-0.5">
                            {item.breed}
                          </h3>
                        </div>
                        <div className="shrink-0 bg-[#0B2242] text-[#F2DFBA] px-2.5 py-1.5 text-right">
                          <div className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase tracking-wider text-[#F2DFBA]/80">
                            <Scale className="h-3 w-3" />
                            Bobot
                          </div>
                          <div className="font-mono-code text-sm sm:text-base font-extrabold leading-tight">
                            {formatWeight(item.weight_kg)}
                          </div>
                        </div>
                      </div>

                      {/* Prominent Price + Secondary Specs */}
                      <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#0B2242]/70">
                            Harga
                          </div>
                          <div className="font-mono-code text-xl sm:text-2xl font-extrabold text-[#A51420] leading-tight">
                            {formatRupiah(item.price)}
                          </div>
                        </div>
                        <div className="text-right text-[11px] font-extrabold text-[#0B2242] space-y-0.5 shrink-0">
                          <div>
                            Umur:{" "}
                            {item.age_months !== null
                              ? `${item.age_months} bln`
                              : "-"}
                          </div>
                          <div>Poel: {item.is_poel ? "YA" : "BELUM"}</div>
                        </div>
                      </div>

                      {item.health_notes && (
                        <p className="text-xs font-medium text-[#0B2242]/80 line-clamp-2">
                          {item.health_notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Thumb-Friendly Footer Actions (min-h-[44px]) */}
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCattle(item)}
                      className="min-h-[46px] inline-flex items-center justify-center gap-1.5 bg-[#0B2242] text-[#FAF6EE] border-2 border-[#0B2242] px-3 py-2.5 text-xs font-extrabold uppercase tracking-wider hover:bg-[#F2DFBA] hover:text-[#0B2242] transition-colors cursor-pointer"
                    >
                      <Eye className="h-4 w-4 shrink-0" />
                      Lihat Detail
                    </button>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[46px] inline-flex items-center justify-center gap-1.5 bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] px-3 py-2.5 text-xs font-extrabold uppercase tracking-wider hover:bg-[#0B2242] transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      Pesan WA
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <CattleDetailModal
        cattle={selectedCattle}
        whatsappNumber={whatsappNumber}
        onClose={() => setSelectedCattle(null)}
      />
    </section>
  );
}
