import type { Cattle } from "./types";

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatWeight(weightKg: number): string {
  const safe = Number.isFinite(weightKg) ? weightKg : 0;
  return `${new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 1,
  }).format(safe)} kg`;
}

export function formatAgeMonths(ageMonths: number | null | undefined): string {
  if (ageMonths === null || ageMonths === undefined || !Number.isFinite(ageMonths)) {
    return "-";
  }
  const years = Math.floor(ageMonths / 12);
  const months = ageMonths % 12;
  if (years > 0 && months > 0) {
    return `${ageMonths} bln (${years} th ${months} bln)`;
  }
  if (years > 0) {
    return `${ageMonths} bln (${years} tahun)`;
  }
  return `${ageMonths} bulan`;
}

export function extractYouTubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    let videoId: string | null = null;

    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v");
      } else if (parsed.pathname.startsWith("/embed/")) {
        videoId = parsed.pathname.split("/embed/")[1]?.split("/")[0] ?? null;
      } else if (parsed.pathname.startsWith("/shorts/")) {
        videoId = parsed.pathname.split("/shorts/")[1]?.split("/")[0] ?? null;
      } else if (parsed.pathname.startsWith("/live/")) {
        videoId = parsed.pathname.split("/live/")[1]?.split("/")[0] ?? null;
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return null;
    }

    return `https://www.youtube.com/embed/${videoId}?rel=0`;
  } catch {
    return null;
  }
}

export function normalizeWhatsAppNumber(raw?: string | null): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppOrderUrl(
  cattle: Pick<Cattle, "code" | "breed" | "weight_kg" | "price">,
  rawNumber?: string | null
): string {
  const phone = normalizeWhatsAppNumber(rawNumber);
  const message = [
    "Halo D3MI FARM Wonosobo,",
    "Saya tertarik memesan sapi kurban berikut:",
    "",
    `Kode Sapi : ${cattle.code}`,
    `Ras       : ${cattle.breed}`,
    `Bobot     : ${formatWeight(cattle.weight_kg)}`,
    `Harga     : ${formatRupiah(cattle.price)}`,
    "",
    "Mohon info ketersediaan dan jadwal survei kandang. Terima kasih.",
  ].join("\n");

  const encoded = encodeURIComponent(message);
  return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function buildGeneralWhatsAppUrl(rawNumber?: string | null, customMessage?: string): string {
  const phone = normalizeWhatsAppNumber(rawNumber);
  const text =
    customMessage ??
    "Halo D3MI FARM Wonosobo, saya ingin berkonsultasi mengenai ketersediaan sapi kurban tahun ini.";
  const encoded = encodeURIComponent(text);
  return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}
