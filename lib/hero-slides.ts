export interface HeroSlide {
  src: string;
  caption: string;
  alt?: string;
}

/**
 * Daftar foto slider pada Hero halaman utama (/).
 * Letakkan file gambar di folder `public/hero/` lalu edit daftar di bawah ini.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    src: "/hero/slide-1.webp",
    caption: "Kandang Fattening D3MI Farm Wonosobo",
    alt: "Suasana kandang penggemukan sapi kurban D3MI Farm Wonosobo",
  },
  {
    src: "/hero/slide-2.webp",
    caption: "Pakan Terjaga & Pengawasan Rutin",
    alt: "Pemberian pakan bernutrisi dan perawatan harian sapi di D3MI Farm",
  },
  {
    src: "/hero/slide-3.webp",
    caption: "Sapi Sehat & Terpantau Berkala",
    alt: "Sapi kurban sehat dan terawat di kandang D3MI Farm Wonosobo",
  },
  {
    src: "/hero/slide-4.webp",
    caption: "Siap Pantau Langsung di Lokasi",
    alt: "Kunjungan dan survei langsung sapi kurban di kandang Wonosobo",
  },
];
