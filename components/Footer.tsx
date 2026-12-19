import Link from "next/link";
import { MapPin, MessageCircle, Shield } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/format";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  InstagramIcon,
} from "./InstagramIcon";

interface FooterProps {
  whatsappNumber?: string;
}

export function Footer({ whatsappNumber }: FooterProps) {
  const waHref = buildGeneralWhatsAppUrl(whatsappNumber);

  return (
    <footer className="bg-[#0B2242] text-[#FAF6EE] border-t-4 border-[#A51420] mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand */}
          <div className="md:col-span-6 flex items-start gap-4">
            <img
              src="/logo.png"
              alt="Logo D3MI FARM Wonosobo Fattening"
              className="h-16 w-16 shrink-0 object-contain bg-transparent"
            />
            <div>
              <div className="font-display text-3xl font-extrabold uppercase tracking-wider text-[#FAF6EE]">
                D3MI FARM
              </div>
              <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F2DFBA]">
                Wonosobo Fattening · Est. 2020
              </div>
              <p className="text-sm text-[#FAF6EE]/80 mt-2 max-w-md leading-relaxed">
                Peternakan penggemukan sapi kurban pilihan di Wonosobo. Mengutamakan
                kesehatan ternak, bobot jujur, dan pelayanan amanah sejak 2020.
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-2.5">
            <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F2DFBA]">
              Navigasi
            </div>
            <ul className="space-y-2 text-sm font-semibold">
              <li>
                <a href="#keunggulan" className="hover:text-[#F2DFBA] transition-colors">
                  Keunggulan Peternakan
                </a>
              </li>
              <li>
                <a href="#katalog" className="hover:text-[#F2DFBA] transition-colors">
                  Katalog Sapi Kurban
                </a>
              </li>
              <li>
                <a href="#lokasi" className="hover:text-[#F2DFBA] transition-colors">
                  Lokasi Kandang
                </a>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-[#F2DFBA] hover:underline"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Halaman Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#F2DFBA]">
              Kontak & Media Sosial
            </div>
            <div className="flex items-start gap-2 text-sm text-[#FAF6EE]/85">
              <MapPin className="h-4 w-4 shrink-0 text-[#F2DFBA] mt-0.5" />
              <span>D3MI Farm Wonosobo, Jawa Tengah</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#A51420] border-2 border-[#FAF6EE] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#FAF6EE] hover:bg-[#FAF6EE] hover:text-[#0B2242] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-transparent border-2 border-[#F2DFBA] px-4 py-2.5 text-xs font-extrabold tracking-wide text-[#F2DFBA] hover:bg-[#F2DFBA] hover:text-[#0B2242] transition-colors"
              >
                <InstagramIcon className="h-4 w-4" />
                {INSTAGRAM_HANDLE}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t-2 border-[#F2DFBA]/25 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-semibold text-[#FAF6EE]/70">
          <div>
            © {new Date().getFullYear()} D3MI FARM — Wonosobo Fattening (Est. 2020).
            Seluruh hak cipta dilindungi.
          </div>
          <div className="font-mono-code text-[#F2DFBA]">
            SEHAT · POEL · AMANAH
          </div>
        </div>
      </div>
    </footer>
  );
}
