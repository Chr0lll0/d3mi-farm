import { Award, Scale, ShieldCheck, Truck } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/format";
import { HERO_SLIDES } from "@/lib/hero-slides";
import { HeroSlider } from "./HeroSlider";
import { ParallaxLayer } from "./ParallaxLayer";

interface HeroSectionProps {
  whatsappNumber?: string;
}

const ADVANTAGES = [
  {
    icon: Award,
    tag: "EST. 2020",
    title: "Fattening Standar Wonosobo",
    description:
      "Penggemukan intensif dengan pakan konsentrat terukur dan hijauan pegunungan Wonosobo untuk bobot padat dan kualitas karkas maksimal.",
  },
  {
    icon: ShieldCheck,
    tag: "SYAR'I & SEHAT",
    title: "Sehat, Poel & Terpantau",
    description:
      "Setiap ekor dilengkapi catatan kesehatan berkala, bebas penyakit menular, serta transparansi umur dan status poel sesuai syariat kurban.",
  },
  {
    icon: Scale,
    tag: "TRANSPARAN",
    title: "Timbang Jujur & Video Asli",
    description:
      "Dokumentasi foto dan video kandang tanpa rekayasa. Pembeli dipersilakan survei dan cek timbang langsung di kandang kami.",
  },
  {
    icon: Truck,
    tag: "AMANAH",
    title: "Perawatan & Kirim Terjadwal",
    description:
      "Sapi pilihan Anda dirawat gratis hingga hari pengiriman, lengkap dengan armada pengantaran yang aman ke lokasi penyembelihan.",
  },
];

export function HeroSection({ whatsappNumber }: HeroSectionProps) {
  const waHref = buildGeneralWhatsAppUrl(whatsappNumber);

  return (
    <>
      {/* Editorial Hero with Subtle Parallax */}
      <section className="bg-[#0B2242] text-[#FAF6EE] border-b-2 border-[#0B2242] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Editorial Column (6 cols) */}
            <ParallaxLayer
              mode="hero"
              speed={-0.07}
              maxOffset={24}
              mobileFactor={0.35}
              className="lg:col-span-6 space-y-4"
            >
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#F2DFBA]">
                WONOSOBO FATTENING · EST. 2020
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-extrabold uppercase leading-[1.02] tracking-tight text-[#FAF6EE]">
                SAPI KURBAN PILIHAN, LANGSUNG DARI KANDANG.
              </h1>

              <p className="text-sm sm:text-base text-[#FAF6EE]/85 max-w-xl leading-relaxed line-clamp-2">
                Penggemukan sapi sehat di dataran tinggi Wonosobo dengan bobot
                nyata dan catatan kesehatan terbuka, siap survei langsung sebelum akad.
              </p>

              {/* Inline CTAs without offset shadows */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#katalog"
                  className="inline-flex min-h-[44px] items-center justify-center bg-[#A51420] border border-[#A51420] px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#FAF6EE] hover:bg-[#FAF6EE] hover:text-[#0B2242] hover:border-[#FAF6EE] transition-colors"
                >
                  Lihat Katalog
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center bg-transparent border border-[#F2DFBA] px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#FAF6EE] hover:bg-[#F2DFBA] hover:text-[#0B2242] transition-colors"
                >
                  Tanya via WhatsApp
                </a>
              </div>
            </ParallaxLayer>

            {/* Right Photo Slider Column (6 cols) */}
            <ParallaxLayer
              mode="hero"
              speed={0.08}
              maxOffset={28}
              mobileFactor={0.35}
              className="lg:col-span-6"
            >
              <HeroSlider slides={HERO_SLIDES} />
            </ParallaxLayer>
          </div>
        </div>
      </section>

      {/* Keunggulan Peternakan */}
      <section
        id="keunggulan"
        className="bg-[#F2DFBA] border-b-4 border-[#0B2242] py-12 sm:py-16 overflow-hidden"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ParallaxLayer
            mode="viewport"
            speed={0.08}
            maxOffset={12}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"
          >
            <div>
              <div className="inline-block bg-[#0B2242] text-[#F2DFBA] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.2em] mb-2">
                Keunggulan Peternakan
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#0B2242]">
                MENGAPA MEMILIH D3MI FARM?
              </h2>
            </div>
            <p className="text-sm sm:text-base font-semibold text-[#0B2242]/80 max-w-md">
              Standar pemeliharaan disiplin di dataran tinggi Wonosobo demi kualitas
              sapi kurban terbaik untuk ibadah Anda.
            </p>
          </ParallaxLayer>

          <ParallaxLayer mode="viewport" speed={0.12} maxOffset={14}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {ADVANTAGES.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="bg-[#FAF6EE] border-2 border-[#0B2242] p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="h-12 w-12 bg-[#0B2242] text-[#F2DFBA] border-2 border-[#0B2242] flex items-center justify-center">
                          <Icon className="h-6 w-6" />
                        </div>
                        <span className="bg-[#A51420] text-[#FAF6EE] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest">
                          {item.tag}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-extrabold uppercase text-[#0B2242] leading-tight mb-2">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#0B2242]/85 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </ParallaxLayer>
        </div>
      </section>
    </>
  );
}
