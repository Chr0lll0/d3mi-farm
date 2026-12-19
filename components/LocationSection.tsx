import { Clock, ExternalLink, MapPin, MessageCircle, Navigation } from "lucide-react";
import { buildGeneralWhatsAppUrl } from "@/lib/format";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  InstagramIcon,
} from "./InstagramIcon";
import { ParallaxLayer } from "./ParallaxLayer";

interface LocationSectionProps {
  whatsappNumber?: string;
}

export function LocationSection({ whatsappNumber }: LocationSectionProps) {
  const waHref = buildGeneralWhatsAppUrl(
    whatsappNumber,
    "Halo D3MI FARM Wonosobo, saya ingin menjadwalkan kunjungan survei ke kandang."
  );

  return (
    <section id="lokasi" className="bg-[#F2DFBA] py-14 sm:py-20 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ParallaxLayer mode="viewport" speed={0.07} maxOffset={12} className="mb-8">
          <div className="inline-block bg-[#0B2242] text-[#F2DFBA] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.2em] mb-2">
            Kunjungan & Survei Langsung
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#0B2242]">
            LOKASI KANDANG WONOSOBO
          </h2>
        </ParallaxLayer>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Info Panel */}
          <ParallaxLayer
            mode="viewport"
            speed={-0.06}
            maxOffset={12}
            className="lg:col-span-5 bg-[#0B2242] text-[#FAF6EE] border-2 border-[#0B2242] p-6 sm:p-8 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-5">
              <div>
                <div className="font-display text-3xl font-extrabold uppercase text-[#F2DFBA]">
                  D3MI FARM — WONOSOBO FATTENING
                </div>
                <p className="text-sm text-[#FAF6EE]/85 mt-2 leading-relaxed">
                  Kandang penggemukan sapi kurban kami berlokasi di Kabupaten
                  Wonosobo, Jawa Tengah. Pembeli sangat disarankan datang langsung
                  untuk melihat kondisi sapi, cek gigi (poel), dan penimbangan.
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t-2 border-[#F2DFBA]/30">
                <div className="flex items-start gap-3">
                  <div className="bg-[#A51420] border-2 border-[#F2DFBA] p-2 shrink-0">
                    <MapPin className="h-4 w-4 text-[#FAF6EE]" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#F2DFBA]">
                      Alamat Kandang
                    </div>
                    <div className="text-sm font-semibold text-[#FAF6EE]">
                      D3MI Farm Wonosobo
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-[#A51420] border-2 border-[#F2DFBA] p-2 shrink-0">
                    <Clock className="h-4 w-4 text-[#FAF6EE]" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#F2DFBA]">
                      Jam Kunjungan Kandang
                    </div>
                    <div className="text-sm font-semibold text-[#FAF6EE]">
                      Setiap hari, 08.30 – 17.00 WIB (Konfirmasi WA sebelum datang)
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-[#A51420] border-2 border-[#FAF6EE] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#FAF6EE] hover:bg-[#FAF6EE] hover:text-[#0B2242] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  Jadwalkan Survei
                </a>
                <a
                  href="https://maps.app.goo.gl/WCDfzii7ZQ3zN95t5"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#F2DFBA] border-2 border-[#FAF6EE] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0B2242] hover:bg-[#FAF6EE] transition-colors"
                >
                  <Navigation className="h-4 w-4" />
                  Buka di Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-between gap-2 bg-transparent border border-[#F2DFBA] px-4 py-2.5 text-xs font-bold text-[#F2DFBA] hover:bg-[#F2DFBA] hover:text-[#0B2242] transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <InstagramIcon className="h-4 w-4 shrink-0" />
                  <span className="font-mono-code font-extrabold">
                    {INSTAGRAM_HANDLE}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                  Update Harian Kandang
                  <ExternalLink className="h-3.5 w-3.5" />
                </span>
              </a>
            </div>
          </ParallaxLayer>

          {/* Embedded Google Maps Wonosobo */}
          <ParallaxLayer
            mode="viewport"
            speed={0.08}
            maxOffset={14}
            className="lg:col-span-7 bg-[#FAF6EE] border-4 border-[#0B2242] min-h-[340px] sm:min-h-[420px]"
          >
            <iframe
              title="Peta Lokasi Kandang D3MI Farm Wonosobo"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3955.612663963926!2d110.03659619999999!3d-7.5079401!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7a9700413b9501%3A0x40c23f9acfabc06c!2sD3MI%20Farm%20Wonosobo!5e0!3m2!1sen!2sid!4v1797690462824!5m2!1sen!2sid"
              className="h-full w-full min-h-[340px] sm:min-h-[420px] block"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </ParallaxLayer>
        </div>
      </div>
    </section>
  );
}
