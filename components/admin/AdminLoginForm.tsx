"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldAlert } from "lucide-react";

interface AdminLoginFormProps {
  passwordConfigured: boolean;
}

export function AdminLoginForm({ passwordConfigured }: AdminLoginFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? "Login gagal. Periksa password Anda.");
        return;
      }

      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B2242] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#FAF6EE] border-4 border-[#F2DFBA] p-6 sm:p-8 flat-shadow-crimson">
        <div className="flex flex-col items-center text-center mb-6">
          <img
            src="/logo.png"
            alt="Logo D3MI FARM"
            className="h-24 w-24 object-contain bg-transparent mb-3"
          />
          <span className="bg-[#A51420] text-[#FAF6EE] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.2em]">
            Panel Internal
          </span>
          <h1 className="font-display text-4xl font-extrabold uppercase text-[#0B2242] mt-2">
            ADMIN D3MI FARM
          </h1>
          <p className="text-xs font-semibold text-[#0B2242]/75 mt-1">
            Wonosobo Fattening (Est. 2020) · Manajemen Stok & Pesanan
          </p>
        </div>

        {!passwordConfigured && (
          <div className="mb-5 bg-[#F2DFBA] border-2 border-[#A51420] p-3.5 text-xs font-semibold text-[#0B2242] flex items-start gap-2.5">
            <ShieldAlert className="h-5 w-5 shrink-0 text-[#A51420]" />
            <div>
              <strong>ADMIN_PASSWORD belum diisi.</strong> Tambahkan{" "}
              <code className="font-mono-code bg-[#FAF6EE] px-1">ADMIN_PASSWORD</code>{" "}
              di file <code className="font-mono-code bg-[#FAF6EE] px-1">.env.local</code>{" "}
              lalu restart server agar bisa login.
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 bg-[#A51420] text-[#FAF6EE] border-2 border-[#0B2242] p-3 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-extrabold uppercase tracking-wider text-[#0B2242] mb-1.5"
            >
              Password Admin
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0B2242]" />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                placeholder="Masukkan password admin..."
                className="w-full bg-white border-2 border-[#0B2242] pl-10 pr-10 py-3 text-sm font-semibold text-[#0B2242] focus:outline-none focus:border-[#A51420]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0B2242] hover:text-[#A51420]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !passwordConfigured}
            className="w-full bg-[#0B2242] text-[#F2DFBA] border-2 border-[#0B2242] py-3.5 text-sm font-extrabold uppercase tracking-wider hover:bg-[#A51420] hover:text-[#FAF6EE] disabled:opacity-50 transition-colors cursor-pointer flat-shadow"
          >
            {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t-2 border-[#0B2242]/20 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B2242] hover:text-[#A51420]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Katalog Pembeli
          </Link>
        </div>
      </div>
    </div>
  );
}
