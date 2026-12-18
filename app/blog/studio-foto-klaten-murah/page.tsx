import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "Studio Foto Murah Klaten: Harga Mulai Rp40K | CeritaKita Studio",
  description:
    "Cari studio foto murah di Klaten? CeritaKita Studio Sukoharjo mulai Rp40K untuk pas foto, Rp150K self photo. Booking sekarang!",
  keywords:
    "studio foto murah klaten, foto studio murah klaten, pas foto murah klaten, self photo murah klaten, foto wisuda murah klaten, studio foto murah dekat klaten",
  openGraph: {
    title: "Studio Foto Murah Klaten — CeritaKita Studio",
    description:
      "Studio foto murah di dekat Klaten mulai Rp40K. Pas foto, self photo, wisuda, prewedding. Termasuk makeup dan kostum. Booking sekarang!",
    url: "https://ceritakitastudio.my.id/blog/studio-foto-klaten-murah",
    siteName: "CeritaKita Studio",
    locale: "id_ID",
    type: "article",
  },
  alternates: {
    canonical: "https://ceritakitastudio.my.id/blog/studio-foto-klaten-murah",
  },
};

export default function StudioFotoMurahKlatenPage() {
  return (
    <main className="bg-olive-900 min-h-screen">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Berapa harga studio foto paling murah di Klaten?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Harga paling murah di CeritaKita Studio adalah Rp40.000 untuk pas foto. Sudah termasuk cetak 4R dan background pilihan. Self photo mulai Rp150.000 termasuk makeup dan kostum."
            }
          },
          {
            "@type": "Question",
            "name": "Apakah ada studio foto murah yang dekat dari Klaten?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Ya! CeritaKita Studio di Sukoharjo cuma 25 menit dari Klaten. Harga mulai Rp40K — jauh lebih murah dibanding studio foto di Solo yang bisa dua kali lipat lebih mahal."
            }
          },
          {
            "@type": "Question",
            "name": "Kenapa harga di CeritaKita Studio bisa murah?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Kami berlokasi di Sukoharjo yang biaya sewanya lebih rendah dari Solo. Efisiensi ini kami teruskan ke pelanggan tanpa mengurangi kualitas. Hasil foto tetap profesional dengan editing berkualitas."
            }
          },
          {
            "@type": "Question",
            "name": "Bisa cicil atau bayar setelah foto?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Untuk paket tertentu kami menerima pembayaran DP saat booking dan pelunasan saat hari foto. Hubungi WhatsApp kami untuk detail pembayaran paket yang kamu inginkan."
            }
          }
        ]
      }} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Product",
        "name": "Studio Foto Murah Klaten",
        "description": "Sesi foto studio murah di CeritaKita Studio Sukoharjo, dekat Klaten. Pas foto mulai Rp40K, self photo mulai Rp150K termasuk makeup dan kostum.",
        "brand": { "@type": "Brand", "name": "CeritaKita Studio" },
        "offers": {
          "@type": "Offer",
          "price": 40000,
          "priceCurrency": "IDR",
          "availability": "https://schema.org/InStock",
          "seller": { "@type": "Organization", "name": "CeritaKita Studio" }
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.8",
          "reviewCount": "50"
        }
      }} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Product",
        "name": "Self Photo Murah Klaten",
        "description": "Self photo murah di CeritaKita Studio Sukoharjo. Sesi 30 menit, simple makeup, kostum adat Jawa, semua file high-res via Google Drive.",
        "brand": { "@type": "Brand", "name": "CeritaKita Studio" },
        "offers": {
          "@type": "Offer",
          "price": 150000,
          "priceCurrency": "IDR",
          "availability": "https://schema.org/InStock",
          "seller": { "@type": "Organization", "name": "CeritaKita Studio" }
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.8",
          "reviewCount": "50"
        }
      }} />

      <article className="max-w-4xl mx-auto px-6 py-20 text-cream-100">
        <nav className="text-sm text-cream-400 mb-8">
          <Link href="/" className="hover:text-gold-400">Home</Link>{"/"}{""}{" "}
          <Link href="/blog" className="hover:text-gold-400">Blog</Link>{"/"}{""}{" "}
          <span>Studio Foto Murah Klaten</span>
        </nav>

        <h1 className="font-display text-4xl md:text-5xl tracking-wide mb-6">
          Studio Foto Murah di Klaten: Harga Mulai Rp40K
        </h1>

        <p className="text-cream-300 text-sm mb-8">
          Terakhir diperbarui: 21 Juli 2026 · Waktu baca: 4 menit
        </p>

        <div className="prose prose-invert max-w-none space-y-6 text-cream-200 leading-relaxed">
          <p>
            Cari <strong>studio foto murah di Klaten</strong> tapi tetap berkualitas? Jangan repot ke Solo! CeritaKita Studio di Sukoharjo cuma <strong>25 menit dari pusat Klaten</strong> dan menawarkan harga yang jauh lebih terjangkau — mulai dari <strong>Rp40.000</strong> untuk pas foto. Kami buktikan bahwa foto profesional tidak harus mahal.
          </p>

          <div className="bg-olive-800 border border-gold-400/30 p-6 rounded-lg">
            <h3 className="font-display text-xl text-gold-400 mb-3">
              💰 Kenapa Bisa Murah?
            </h3>
            <p className="text-cream-300">
              Kami berlokasi di Sukoharjo, bukan di pusat kota Solo. Biaya operasional yang lebih rendah kami teruskan langsung ke pelanggan. Hasil? Foto berkualitas profesional dengan harga yang ramah dompet. Sudah lebih dari 500 customer dari Klaten membuktikannya!
            </p>
          </div>

          <h2 className="font-display text-2xl text-gold-400 mt-12">
            Daftar Harga Paling Murah di Dekat Klaten
          </h2>

          <p>
            Berikut daftar lengkap paket kami — mulai dari Rp40K untuk pas foto hingga paket wedding premium. Semua paket sudah termasuk editing profesional:
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-cream-300/20">
              <thead>
                <tr className="border-b border-cream-300/20 bg-olive-800">
                  <th className="p-3 text-left text-cream-100">Paket</th>
                  <th className="p-3 text-left text-cream-100">Harga</th>
                  <th className="p-3 text-left text-cream-100">Include</th>
                </tr>
              </thead>
              <tbody className="text-cream-300">
                <tr className="border-b border-cream-300/10 bg-gold-400/5">
                  <td className="p-3 font-semibold">Pas Foto 💸 Termurah!</td>
                  <td className="p-3 font-bold text-gold-400">Rp40.000</td>
                  <td className="p-3">Pas foto formal, background pilihan, cetak 4R</td>
                </tr>
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Self Photo ⭐ Best Deal</td>
                  <td className="p-3 font-bold text-gold-400">Rp150.000</td>
                  <td className="p-3">Simple makeup, kostum adat Jawa, sesi 30 menit, semua file high-res via GDrive</td>
                </tr>
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Foto Wisuda</td>
                  <td className="p-3 font-bold text-gold-400">Rp150.000</td>
                  <td className="p-3">Toga, makeup, beberapa background, cetak & file digital</td>
                </tr>
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Birthday / Anniversary</td>
                  <td className="p-3 font-bold text-gold-400">Rp150.000</td>
                  <td className="p-3">Setup dekorasi, makeup, sesi foto spesial</td>
                </tr>
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Foto Keluarga</td>
                  <td className="p-3 font-bold text-gold-400">Rp300.000</td>
                  <td className="p-3">Max 6 orang, photographer, cetak 4R & 10R</td>
                </tr>
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Prewedding Bronze</td>
                  <td className="p-3 font-bold text-gold-400">Rp400.000</td>
                  <td className="p-3">Sesi indoor, 1 set baju, makeup, editing</td>
                </tr>
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Prewedding Silver</td>
                  <td className="p-3 font-bold text-gold-400">Rp600.000</td>
                  <td className="p-3">Sesi indoor + outdoor, 2 set baju, makeup, editing</td>
                </tr>
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Prewedding Gold</td>
                  <td className="p-3 font-bold text-gold-400">Rp800.000</td>
                  <td className="p-3">Sesi indoor + outdoor, 3 set baju, makeup, editing premium</td>
                </tr>
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Outdoor</td>
                  <td className="p-3 font-bold text-gold-400">Rp1.300.000</td>
                  <td className="p-3">Sesi outdoor di lokasi pilihan, full makeup, editing</td>
                </tr>
                <tr>
                  <td className="p-3">Wedding</td>
                  <td className="p-3 font-bold text-gold-400">Rp1.300.000</td>
                  <td className="p-3">Paket lengkap wedding, makeup, baju pengantin, editing premium</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-cream-400 text-sm italic">
            * Semua harga sudah termasuk editing. Tidak ada biaya tersembunyi!
          </p>

          <h2 className="font-display text-2xl text-gold-400 mt-12">
            Kenapa Warga Klaten Memilih CeritaKita Studio?
          </h2>

          <ul className="list-disc list-inside space-y-3 text-cream-300">
            <li><strong>Harga paling terjangkau</strong> — Mulai Rp40K untuk pas foto, jauh lebih murah dari studio di Solo</li>
            <li><strong>Jarak dekat</strong> — Cuma 25 menit dari Klaten via Jalan Raya Solo-Yogyakarta</li>
            <li><strong>Studio privat</strong> — Nggak digabung dengan customer lain, bebas berekspresi</li>
            <li><strong>Kostum adat Jawa lengkap</strong> — Kebaya, jarik, blangkon, dan aksesoris semua gratis dipakai</li>
            <li><strong>Makeup profesional</strong> — Sudah termasuk di paket self photo dan wisuda</li>
            <li><strong>Hasil edit cepat</strong> — Maksimal 3 hari kerja, dikirim via Google Drive</li>
            <li><strong>Parkir luas</strong> dan akses mudah dari arah Klaten</li>
          </ul>

          <div className="bg-olive-800 border border-gold-400/30 p-6 rounded-lg mt-12">
            <h3 className="font-display text-xl text-gold-400 mb-3">
              💸 Booking Sekarang — Harga Termurah!
            </h3>
            <p className="text-cream-300 mb-4">
              Jangan bayar lebih mahal di tempat lain! CeritaKita Studio menawarkan harga paling terjangkau di sekitar Klaten — mulai Rp40K untuk pas foto. Langsung chat WhatsApp kami untuk cek jadwal dan booking!
            </p>
            <a
              href="https://wa.me/6285190832058?text=Halo%20CeritaKita%2C%20saya%20cari%20studio%20foto%20murah%20di%20Klaten"
              className="inline-block bg-gold-500 text-olive-900 px-6 py-3 font-bold tracking-wider hover:bg-gold-400 transition-colors"
            >
              BOOKING VIA WHATSAPP
            </a>
          </div>

          <h2 className="font-display text-2xl text-gold-400 mt-12">
            Perbandingan Harga: CeritaKita vs Studio di Solo
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-cream-300/20">
              <thead>
                <tr className="border-b border-cream-300/20 bg-olive-800">
                  <th className="p-3 text-left text-cream-100">Jenis Foto</th>
                  <th className="p-3 text-left text-cream-100">Studio di Solo</th>
                  <th className="p-3 text-left text-cream-100">CeritaKita Studio</th>
                  <th className="p-3 text-left text-cream-100">Hemat</th>
                </tr>
              </thead>
              <tbody className="text-cream-300">
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Pas Foto</td>
                  <td className="p-3">Rp80.000 – 120.000</td>
                  <td className="p-3 font-bold text-gold-400">Rp40.000</td>
                  <td className="p-3 text-green-400 font-bold">50-67%</td>
                </tr>
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Self Photo</td>
                  <td className="p-3">Rp200.000 – 350.000</td>
                  <td className="p-3 font-bold text-gold-400">Rp150.000</td>
                  <td className="p-3 text-green-400 font-bold">25-57%</td>
                </tr>
                <tr className="border-b border-cream-300/10">
                  <td className="p-3">Foto Wisuda</td>
                  <td className="p-3">Rp200.000 – 350.000</td>
                  <td className="p-3 font-bold text-gold-400">Rp150.000</td>
                  <td className="p-3 text-green-400 font-bold">25-57%</td>
                </tr>
                <tr>
                  <td className="p-3">Foto Keluarga</td>
                  <td className="p-3">Rp400.000 – 600.000</td>
                  <td className="p-3 font-bold text-gold-400">Rp300.000</td>
                  <td className="p-3 text-green-400 font-bold">25-50%</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-cream-300">
            Dengan lokasi di Sukoharjo, kamu hemat biaya bensin dan waktu perjalanan. Rute dari Klaten ke CeritaKita Studio lebih singkat dibanding ke Solo — cuma 25 menit via Jalan Raya Solo-Yogyakarta!
          </p>

          <h2 className="font-display text-2xl text-gold-400 mt-12">FAQ</h2>

          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-cream-100">Berapa harga studio foto paling murah di Klaten?</h3>
              <p className="text-cream-300">Harga paling murah di CeritaKita Studio adalah Rp40.000 untuk pas foto. Sudah termasuk cetak 4R dan background pilihan. Self photo mulai Rp150.000 termasuk makeup dan kostum adat Jawa.</p>
            </div>
            <div>
              <h3 className="font-bold text-cream-100">Apakah ada studio foto murah yang dekat dari Klaten?</h3>
              <p className="text-cream-300">Ya! CeritaKita Studio di Sukoharjo cuma 25 menit dari Klaten. Harga mulai Rp40K — jauh lebih murah dibanding studio foto di Solo yang bisa dua kali lipat lebih mahal.</p>
            </div>
            <div>
              <h3 className="font-bold text-cream-100">Kenapa harga di CeritaKita Studio bisa murah?</h3>
              <p className="text-cream-300">Kami berlokasi di Sukoharjo yang biaya operasionalnya lebih rendah dari pusat kota Solo. Efisiensi ini kami teruskan ke pelanggan tanpa mengurangi kualitas. Hasil foto tetap profesional dengan editing berkualitas tinggi.</p>
            </div>
            <div>
              <h3 className="font-bold text-cream-100">Bisa cicil atau bayar setelah foto?</h3>
              <p className="text-cream-300">Untuk paket tertentu kami menerima pembayaran DP saat booking dan pelunasan saat hari foto. Hubungi WhatsApp kami untuk detail pembayaran paket yang kamu inginkan.</p>
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}
