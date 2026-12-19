"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  ImageOff,
  MessageCircle,
  PlayCircle,
  Scale,
  ShieldCheck,
  Star,
  X,
  XCircle,
} from "lucide-react";
import {
  buildWhatsAppOrderUrl,
  extractYouTubeEmbedUrl,
  formatAgeMonths,
  formatRupiah,
  formatWeight,
} from "@/lib/format";
import type { Cattle } from "@/lib/types";
import { CattleStatusBadge } from "./StatusBadge";

interface CattleDetailModalProps {
  cattle: Cattle | null;
  whatsappNumber?: string;
  onClose: () => void;
}

export function CattleDetailModal({
  cattle,
  whatsappNumber,
  onClose,
}: CattleDetailModalProps) {
  const photos = cattle
    ? Array.from(
        new Set(
          [cattle.image_url, ...(cattle.gallery_urls ?? [])].filter(
            (u): u is string => Boolean(u && u.trim())
          )
        )
      )
    : [];

  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const activePhoto =
    selectedPhoto && photos.includes(selectedPhoto)
      ? selectedPhoto
      : (photos[0] ?? "");

  useEffect(() => {
    if (!cattle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [cattle, onClose]);

  if (!cattle) return null;

  const youtubeEmbedUrl = extractYouTubeEmbedUrl(cattle.video_url);
  const waUrl = buildWhatsAppOrderUrl(cattle, whatsappNumber);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B2242]/80 p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cattle-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] bg-[#FAF6EE] border-4 border-[#0B2242] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Top Header — Close button always visible */}
        <div className="shrink-0 flex items-center justify-between gap-3 bg-[#0B2242] text-[#FAF6EE] px-4 sm:px-6 py-3.5 border-b-4 border-[#A51420]">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-mono-code bg-[#F2DFBA] text-[#0B2242] px-2 py-0.5 text-xs sm:text-sm font-extrabold">
              {cattle.code}
            </span>
            <h3
              id="cattle-modal-title"
              className="font-display text-xl sm:text-3xl font-extrabold uppercase tracking-wide truncate"
            >
              {cattle.breed}
            </h3>
            <CattleStatusBadge status={cattle.status} size="sm" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail sapi"
            className="shrink-0 min-h-[44px] min-w-[44px] inline-flex items-center justify-center bg-[#A51420] text-[#FAF6EE] border-2 border-[#FAF6EE] hover:bg-[#FAF6EE] hover:text-[#0B2242] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Internal Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6">
            {/* Photos */}
            <div className="md:col-span-6 space-y-3">
              <div className="relative aspect-[4/3] w-full bg-[#0B2242] border-2 border-[#0B2242] overflow-hidden flex items-center justify-center">
                {activePhoto ? (
                  <img
                    src={activePhoto}
                    alt={`${cattle.code} - ${cattle.breed}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-[#F2DFBA] p-6 text-center">
                    <ImageOff className="h-10 w-10 mb-2" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Foto Belum Tersedia
                    </span>
                  </div>
                )}

                {cattle.is_featured && (
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 bg-[#A51420] text-[#FAF6EE] border-2 border-[#FAF6EE] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    Pilihan Unggulan
                  </span>
                )}
              </div>

              {photos.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {photos.map((photoUrl, idx) => {
                    const isSelected = photoUrl === activePhoto;
                    return (
                      <button
                        key={`${photoUrl}-${idx}`}
                        type="button"
                        onClick={() => setSelectedPhoto(photoUrl)}
                        className={`aspect-square overflow-hidden border-2 bg-[#0B2242] cursor-pointer ${
                          isSelected
                            ? "border-[#A51420] ring-2 ring-[#A51420]"
                            : "border-[#0B2242] opacity-80 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={photoUrl}
                          alt={`Galeri ${cattle.code} #${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Specifications */}
            <div className="md:col-span-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3.5">
                {/* Price Banner */}
                <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-4">
                  <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0B2242]/75">
                    Harga Sapi Kurban
                  </div>
                  <div className="font-mono-code text-2xl sm:text-4xl font-extrabold text-[#A51420] mt-1">
                    {formatRupiah(cattle.price)}
                  </div>
                </div>

                {/* Spec Tiles */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#FAF6EE] border-2 border-[#0B2242] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0B2242]/70">
                      <Scale className="h-3.5 w-3.5 text-[#A51420]" />
                      Bobot Hidup
                    </div>
                    <div className="font-mono-code text-lg font-extrabold text-[#0B2242] mt-1">
                      {formatWeight(cattle.weight_kg)}
                    </div>
                  </div>

                  <div className="bg-[#FAF6EE] border-2 border-[#0B2242] p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0B2242]/70">
                      <Calendar className="h-3.5 w-3.5 text-[#A51420]" />
                      Umur
                    </div>
                    <div className="text-sm font-extrabold text-[#0B2242] mt-1">
                      {formatAgeMonths(cattle.age_months)}
                    </div>
                  </div>

                  <div className="col-span-2 bg-[#FAF6EE] border-2 border-[#0B2242] p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B2242]/70">
                        Status Poel (Ganti Gigi)
                      </div>
                      <div className="text-sm font-extrabold text-[#0B2242] mt-0.5">
                        {cattle.is_poel
                          ? "Sudah Poel — Memenuhi Syarat Kurban"
                          : "Belum Poel"}
                      </div>
                    </div>
                    {cattle.is_poel ? (
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-[#0B2242]" />
                    ) : (
                      <XCircle className="h-6 w-6 shrink-0 text-[#A51420]" />
                    )}
                  </div>
                </div>

                {/* Health Notes */}
                <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-4">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#A51420]" />
                    Catatan Kesehatan
                  </div>
                  <p className="text-sm text-[#0B2242] leading-relaxed whitespace-pre-line">
                    {cattle.health_notes?.trim()
                      ? cattle.health_notes
                      : "Sehat, nafsu makan baik, bebas cacat fisik, dan rutin dipantau tim kandang D3MI FARM."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* YouTube Video Section */}
          {cattle.video_url && cattle.video_url.trim().length > 0 && (
            <div className="space-y-2.5 pt-2 border-t-2 border-[#0B2242]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0B2242]">
                  <PlayCircle className="h-4 w-4 text-[#A51420]" />
                  Video Sapi di Kandang
                </div>
                <a
                  href={cattle.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#A51420] hover:underline"
                >
                  Buka di YouTube
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {youtubeEmbedUrl ? (
                <div className="aspect-video w-full border-2 border-[#0B2242] bg-[#0B2242]">
                  <iframe
                    src={youtubeEmbedUrl}
                    title={`Video sapi ${cattle.code} - ${cattle.breed}`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <a
                  href={cattle.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#0B2242] text-[#F2DFBA] border-2 border-[#0B2242] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider"
                >
                  <PlayCircle className="h-4 w-4" />
                  Tonton Video Eksternal
                </a>
              )}
            </div>
          )}
        </div>

        {/* Fixed Bottom Sticky CTA Bar — Always accessible on mobile */}
        <div className="shrink-0 bg-[#F2DFBA] border-t-4 border-[#0B2242] px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="hidden sm:block text-xs font-bold text-[#0B2242]">
            {cattle.status === "TERJUAL"
              ? "Sapi ini sudah terjual. Hubungi kami untuk rekomendasi sapi serupa."
              : cattle.status === "TERBOOKING"
                ? "Sapi sedang terbooking. Konfirmasi ketersediaan via WhatsApp."
                : "Siap booking DP atau jadwalkan survei langsung ke kandang Wonosobo."}
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] w-full sm:w-auto inline-flex shrink-0 items-center justify-center gap-2 bg-[#A51420] border-2 border-[#0B2242] px-6 py-3 text-sm font-extrabold uppercase tracking-wider text-[#FAF6EE] hover:bg-[#0B2242] transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            Pesan via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
