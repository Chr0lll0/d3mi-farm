"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, MessageCircle, Shield, X } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/format";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  InstagramIcon,
} from "./InstagramIcon";

interface NavbarProps {
  whatsappNumber?: string;
}

export function Navbar({ whatsappNumber }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const waHref = buildGeneralWhatsAppUrl(whatsappNumber);

  return (
    <header className="sticky top-0 z-40 bg-[#0B2242] text-[#FAF6EE] border-b-4 border-[#A51420]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="Logo D3MI FARM Wonosobo Fattening"
              className="h-12 w-12 shrink-0 object-contain bg-transparent"
            />
            <div className="leading-none">
              <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-wider text-[#FAF6EE] uppercase">
                D3MI FARM
              </div>
              <div className="text-[10px] sm:text-[11px] font-bold tracking-[0.18em] text-[#F2DFBA] uppercase mt-0.5">
                Wonosobo Fattening · Est. 2020
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <a
              href="#keunggulan"
              className="text-sm font-bold uppercase tracking-wider text-[#FAF6EE] hover:text-[#F2DFBA] transition-colors"
            >
              Keunggulan
            </a>
            <a
              href="#katalog"
              className="text-sm font-bold uppercase tracking-wider text-[#FAF6EE] hover:text-[#F2DFBA] transition-colors"
            >
              Katalog Sapi
            </a>
            <a
              href="#lokasi"
              className="text-sm font-bold uppercase tracking-wider text-[#FAF6EE] hover:text-[#F2DFBA] transition-colors"
            >
              Lokasi Kandang
            </a>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 border-2 border-[#F2DFBA] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F2DFBA] hover:bg-[#F2DFBA] hover:text-[#0B2242] transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#A51420] border-2 border-[#FAF6EE] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#FAF6EE] hover:bg-[#FAF6EE] hover:text-[#0B2242] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            className="md:hidden inline-flex items-center justify-center border-2 border-[#F2DFBA] p-2 text-[#F2DFBA] hover:bg-[#F2DFBA] hover:text-[#0B2242] transition-colors"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-[#0B2242] border-t-2 border-[#F2DFBA] px-4 py-4 space-y-2">
          <a
            href="#keunggulan"
            onClick={() => setMenuOpen(false)}
            className="block border-2 border-[#F2DFBA]/30 px-4 py-3 text-sm font-bold uppercase tracking-wider text-[#FAF6EE] hover:bg-[#F2DFBA] hover:text-[#0B2242]"
          >
            Keunggulan Peternakan
          </a>
          <a
            href="#katalog"
            onClick={() => setMenuOpen(false)}
            className="block border-2 border-[#F2DFBA]/30 px-4 py-3 text-sm font-bold uppercase tracking-wider text-[#FAF6EE] hover:bg-[#F2DFBA] hover:text-[#0B2242]"
          >
            Katalog Sapi Kurban
          </a>
          <a
            href="#lokasi"
            onClick={() => setMenuOpen(false)}
            className="block border-2 border-[#F2DFBA]/30 px-4 py-3 text-sm font-bold uppercase tracking-wider text-[#FAF6EE] hover:bg-[#F2DFBA] hover:text-[#0B2242]"
          >
            Lokasi Kandang Wonosobo
          </a>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 border-2 border-[#F2DFBA]/30 px-4 py-3 text-sm font-bold tracking-wide text-[#F2DFBA] hover:bg-[#F2DFBA] hover:text-[#0B2242]"
          >
            <InstagramIcon className="h-4 w-4" />
            Instagram {INSTAGRAM_HANDLE}
          </a>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <Link
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-1.5 border-2 border-[#F2DFBA] px-3 py-3 text-xs font-extrabold uppercase tracking-wider text-[#F2DFBA]"
            >
              <Shield className="h-4 w-4" />
              Panel Admin
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 bg-[#A51420] border-2 border-[#FAF6EE] px-3 py-3 text-xs font-extrabold uppercase tracking-wider text-[#FAF6EE]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
