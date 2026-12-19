"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  Image as ImageIcon,
  Link2,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { CATTLE_STATUSES, type Cattle, type CattleStatus } from "@/lib/types";

interface CattleFormModalProps {
  initialData: Cattle | null;
  s3Configured: boolean;
  onClose: () => void;
  onSaved: (saved: Cattle, isEdit: boolean) => void;
}

export function CattleFormModal({
  initialData,
  s3Configured,
  onClose,
  onSaved,
}: CattleFormModalProps) {
  const isEdit = Boolean(initialData);

  const [code, setCode] = useState(initialData?.code ?? "");
  const [breed, setBreed] = useState(initialData?.breed ?? "");
  const [weightKg, setWeightKg] = useState(
    initialData ? String(initialData.weight_kg) : ""
  );
  const [price, setPrice] = useState(initialData ? String(initialData.price) : "");
  const [ageMonths, setAgeMonths] = useState(
    initialData?.age_months !== null && initialData?.age_months !== undefined
      ? String(initialData.age_months)
      : ""
  );
  const [isPoel, setIsPoel] = useState(initialData?.is_poel ?? true);
  const [status, setStatus] = useState<CattleStatus>(
    initialData?.status ?? "TERSEDIA"
  );
  const [healthNotes, setHealthNotes] = useState(initialData?.health_notes ?? "");
  const [imageUrl, setImageUrl] = useState(initialData?.image_url ?? "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(
    initialData?.gallery_urls ?? []
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState(initialData?.video_url ?? "");
  const [isFeatured, setIsFeatured] = useState(initialData?.is_featured ?? false);

  const [photoInputMode, setPhotoInputMode] = useState<"upload" | "url">(
    s3Configured ? "upload" : "url"
  );
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = (await res.json().catch(() => ({}))) as {
      url?: string;
      error?: string;
    };

    if (!res.ok || !data.url) {
      throw new Error(data.error ?? "Gagal mengunggah foto ke S3.");
    }

    return data.url;
  }

  async function handleMainFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploadingMain(true);
    try {
      const url = await uploadFile(file);
      setImageUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setUploadingMain(false);
      e.target.value = "";
    }
  }

  async function handleGalleryFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploadingGallery(true);
    try {
      const url = await uploadFile(file);
      setGalleryUrls((prev) => [...prev, url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload galeri gagal.");
    } finally {
      setUploadingGallery(false);
      e.target.value = "";
    }
  }

  function handleAddGalleryUrl() {
    const clean = newGalleryUrl.trim();
    if (!clean) return;
    setGalleryUrls((prev) => [...prev, clean]);
    setNewGalleryUrl("");
  }

  function handleRemoveGalleryItem(index: number) {
    setGalleryUrls((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload = {
        code: code.trim().toUpperCase(),
        breed: breed.trim(),
        weight_kg: Number(weightKg),
        price: Number(price),
        age_months: ageMonths.trim() === "" ? null : Number(ageMonths),
        is_poel: isPoel,
        status,
        health_notes: healthNotes.trim() || null,
        image_url: imageUrl.trim() || null,
        gallery_urls: galleryUrls.map((u) => u.trim()).filter(Boolean),
        video_url: videoUrl.trim() || null,
        is_featured: isFeatured,
      };

      const endpoint = isEdit ? `/api/cattle/${initialData!.id}` : "/api/cattle";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as {
        cattle?: Cattle;
        error?: string;
      };

      if (!res.ok || !data.cattle) {
        setError(data.error ?? "Gagal menyimpan data sapi.");
        return;
      }

      onSaved(data.cattle, isEdit);
    } catch {
      setError("Terjadi kesalahan jaringan saat menyimpan data sapi.");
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
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FAF6EE] border-4 border-[#0B2242] flat-shadow-crimson"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between bg-[#0B2242] text-[#FAF6EE] px-5 py-4 border-b-4 border-[#A51420]">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#F2DFBA]">
              Manajemen Stok Kandang
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase">
              {isEdit ? `Edit Sapi ${initialData?.code}` : "Tambah Sapi Baru"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="bg-[#A51420] text-[#FAF6EE] border-2 border-[#FAF6EE] p-1.5 hover:bg-[#FAF6EE] hover:text-[#0B2242]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {error && (
            <div className="bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] p-3 text-xs font-bold">
              {error}
            </div>
          )}

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Kode Sapi *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Contoh: D3M-001"
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-mono-code font-bold text-[#0B2242] uppercase focus:outline-none focus:border-[#A51420]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Ras / Jenis Sapi *
              </label>
              <input
                type="text"
                required
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="Contoh: Limousin Cross, Simental, PO"
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-semibold text-[#0B2242] focus:outline-none focus:border-[#A51420]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Bobot Hidup (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                min="1"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="Contoh: 465"
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-mono-code font-bold text-[#0B2242] focus:outline-none focus:border-[#A51420]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Harga (Rupiah) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Contoh: 28500000"
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-mono-code font-bold text-[#0B2242] focus:outline-none focus:border-[#A51420]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Umur (Bulan)
              </label>
              <input
                type="number"
                min="0"
                value={ageMonths}
                onChange={(e) => setAgeMonths(e.target.value)}
                placeholder="Contoh: 28"
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-mono-code font-bold text-[#0B2242] focus:outline-none focus:border-[#A51420]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
                Status Stok
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CattleStatus)}
                className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-extrabold text-[#0B2242] focus:outline-none focus:border-[#A51420]"
              >
                {CATTLE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Checkboxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-3 bg-[#F2DFBA] border-2 border-[#0B2242] p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isPoel}
                onChange={(e) => setIsPoel(e.target.checked)}
                className="h-4 w-4 accent-[#0B2242]"
              />
              <div>
                <div className="text-xs font-extrabold uppercase text-[#0B2242]">
                  Sudah Poel (Syarat Kurban)
                </div>
                <div className="text-[11px] font-medium text-[#0B2242]/75">
                  Tandai jika gigi sapi sudah berganti / cukup umur
                </div>
              </div>
            </label>

            <label className="flex items-center gap-3 bg-[#F2DFBA] border-2 border-[#0B2242] p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#A51420]"
              />
              <div>
                <div className="text-xs font-extrabold uppercase text-[#0B2242]">
                  Jadikan Sapi Unggulan
                </div>
                <div className="text-[11px] font-medium text-[#0B2242]/75">
                  Diprioritaskan di urutan paling atas katalog (mode Unggulan)
                </div>
              </div>
            </label>
          </div>

          {/* Main Photo: Upload S3 OR URL Input */}
          <div className="bg-[#F2DFBA] border-2 border-[#0B2242] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B2242]">
                <ImageIcon className="h-4 w-4 text-[#A51420]" />
                Foto Utama Sapi
              </div>
              <div className="inline-flex border-2 border-[#0B2242] bg-[#FAF6EE]">
                <button
                  type="button"
                  onClick={() => setPhotoInputMode("upload")}
                  className={`inline-flex items-center gap-1 px-3 py-1 text-[11px] font-extrabold uppercase cursor-pointer ${
                    photoInputMode === "upload"
                      ? "bg-[#0B2242] text-[#F2DFBA]"
                      : "text-[#0B2242]"
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload S3
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoInputMode("url")}
                  className={`inline-flex items-center gap-1 px-3 py-1 text-[11px] font-extrabold uppercase cursor-pointer ${
                    photoInputMode === "url"
                      ? "bg-[#0B2242] text-[#F2DFBA]"
                      : "text-[#0B2242]"
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Link URL
                </button>
              </div>
            </div>

            {photoInputMode === "upload" ? (
              <div className="space-y-2">
                {!s3Configured && (
                  <div className="bg-[#FAF6EE] border-2 border-[#A51420] px-3 py-2 text-[11px] font-semibold text-[#0B2242]">
                    Konfigurasi S3 di <code className="font-mono-code">.env.local</code>{" "}
                    belum lengkap. Anda tetap bisa memakai tab <strong>Link URL</strong>{" "}
                    sebagai alternatif.
                  </div>
                )}
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#0B2242] bg-[#FAF6EE] p-4 text-center cursor-pointer hover:bg-white">
                  {uploadingMain ? (
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase text-[#0B2242]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Mengunggah ke S3...
                    </span>
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-[#A51420] mb-1" />
                      <span className="text-xs font-extrabold uppercase text-[#0B2242]">
                        Pilih File Foto (JPG / PNG / WEBP · Maks 10 MB)
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleMainFileChange}
                    disabled={uploadingMain}
                    className="hidden"
                  />
                </label>
                {imageUrl && (
                  <div className="text-[11px] font-mono-code text-[#0B2242] break-all bg-[#FAF6EE] border border-[#0B2242] px-2.5 py-1.5">
                    {imageUrl}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://contoh.com/foto-sapi.jpg"
                  className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-medium text-[#0B2242] focus:outline-none focus:border-[#A51420]"
                />
              </div>
            )}

            {/* Preview */}
            {imageUrl && (
              <div className="flex items-center gap-3 bg-[#FAF6EE] border-2 border-[#0B2242] p-2">
                <img
                  src={imageUrl}
                  alt="Preview foto utama"
                  className="h-16 w-20 object-cover border border-[#0B2242] bg-[#0B2242]"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-extrabold uppercase text-[#0B2242]">
                    Preview Foto Utama
                  </div>
                  <div className="text-[11px] text-[#0B2242]/70 truncate">
                    {imageUrl}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  className="bg-[#A51420] text-[#FAF6EE] p-1.5 border border-[#0B2242]"
                  title="Hapus foto utama"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Optional Gallery Photos */}
          <div className="bg-[#FAF6EE] border-2 border-[#0B2242] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B2242]">
                Galeri Foto Tambahan (Opsional)
              </span>
              <label className="inline-flex items-center gap-1.5 bg-[#0B2242] text-[#F2DFBA] px-3 py-1.5 text-[11px] font-extrabold uppercase cursor-pointer hover:bg-[#A51420] hover:text-[#FAF6EE]">
                {uploadingGallery ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Upload...
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5" />
                    Upload Foto Galeri
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleGalleryFileChange}
                  disabled={uploadingGallery}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={newGalleryUrl}
                onChange={(e) => setNewGalleryUrl(e.target.value)}
                placeholder="Atau tempel URL foto tambahan lalu klik Tambah..."
                className="flex-1 bg-white border-2 border-[#0B2242] px-3 py-2 text-xs font-medium text-[#0B2242] focus:outline-none focus:border-[#A51420]"
              />
              <button
                type="button"
                onClick={handleAddGalleryUrl}
                className="inline-flex items-center gap-1 bg-[#F2DFBA] text-[#0B2242] border-2 border-[#0B2242] px-3 py-2 text-xs font-extrabold uppercase hover:bg-[#0B2242] hover:text-[#F2DFBA] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah
              </button>
            </div>

            {galleryUrls.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {galleryUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative aspect-square border-2 border-[#0B2242] bg-[#0B2242]"
                  >
                    <img
                      src={url}
                      alt={`Galeri #${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryItem(idx)}
                      className="absolute top-1 right-1 bg-[#A51420] text-[#FAF6EE] p-1 border border-[#FAF6EE]"
                      aria-label="Hapus foto galeri"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* YouTube Video URL */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
              URL Video YouTube (Opsional)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
              className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-medium text-[#0B2242] focus:outline-none focus:border-[#A51420]"
            />
          </div>

          {/* Health Notes */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1">
              Catatan Kesehatan
            </label>
            <textarea
              rows={3}
              value={healthNotes}
              onChange={(e) => setHealthNotes(e.target.value)}
              placeholder="Contoh: Sehat, vaksin PMK lengkap, nafsu makan lahap, bebas cacat fisik..."
              className="w-full bg-white border-2 border-[#0B2242] px-3 py-2.5 text-sm font-medium text-[#0B2242] focus:outline-none focus:border-[#A51420]"
            />
          </div>

          {/* Submit Footer */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t-2 border-[#0B2242]">
            <button
              type="button"
              onClick={onClose}
              className="border-2 border-[#0B2242] bg-[#FAF6EE] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0B2242] hover:bg-[#F2DFBA] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploadingMain || uploadingGallery}
              className="bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] px-7 py-3 text-xs font-extrabold uppercase tracking-wider hover:bg-[#0B2242] disabled:opacity-50 cursor-pointer flat-shadow"
            >
              {saving
                ? "Menyimpan..."
                : isEdit
                  ? "Simpan Perubahan"
                  : "Simpan Data Sapi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
