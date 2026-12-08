# ⚡ EVCharge — Ekosistem Kendaraan Listrik & Charging Hub

**EVCharge** adalah platform web interaktif untuk ekosistem kendaraan listrik (Electric Vehicle / EV) di Indonesia. Platform ini dirancang untuk memudahkan pengguna dalam menjelajahi katalog kendaraan listrik (mobil & motor), menemukan lokasi stasiun pengisian daya (SPKLU) secara *real-time*, menghitung simulasi penghematan biaya energi (BBM vs Listrik), serta mendaftarkan kemitraan lokasi pengisian daya.

---

## 🚀 Fitur Utama

- ** Beranda (Hero & Overview):** Showcasing statistik ekosistem EV, keunggulan 4 pilar utama, dan model EV unggulan.
- ** Katalog EV Interaktif (`katalog-ev.html`):** 
  - Filter kendaraan berdasarkan tipe (Mobil Listrik & Motor Listrik), jenis port/soket (Type 2, CCS2, GB/T), jarak tempuh, dan rentang harga OTR.
  - Fitur *pagination* dan *Modal Window* untuk melihat detail spesifikasi teknis tiap kendaraan.
- ** Peta SPKLU (`spklu-charger.html`):** 
  - Pencarian lokasi SPKLU berdasarkan kota, nama tempat, atau jenis charger (AC Slow, DC Fast, Ultra Fast Charging).
  - Tautan petunjuk arah navigasi langsung ke Google Maps.
  - Informasi penawaran paket instalasi *Home Charger* (Wallbox 7 kW, 11 kW, dan 22 kW).
- ** Kalkulator Hemat & Edukasi (`kalkulator-edukasi.html`):** 
  - Kalkulator simulasi pembanding biaya operasional & pengurangan jejak emisi CO₂ bulanan/tahunan antara kendaraan BBM dan kendaraan listrik.
  - Artikel edukasi perawatan baterai, jenis soket pengisian, serta akordeon FAQ interaktif.
- ** Kontak & Kemitraan (`kontak-partner.html`):** 
  - Formulir pendaftaran kemitraan lokasi SPKLU (Ritel, Hotel, Kantor, SPBU).
  - Formulir dukungan teknis dan layanan pelanggan dengan validasi interaktif.

---

## 🛠️ Teknologi yang Digunakan

- **HTML5:** Struktur dokumen semantik dan aksesibel.
- **CSS3 (Custom CSS):** Responsive design tanpa framework eksternal, memanfaatkan CSS Grid, Flexbox, CSS Variables, dan `@media queries`.
- **Vanilla JavaScript (ES6+):** Logika kalkulator interaktif, filter katalog, pencarian SPKLU, kontrol modal window, dan event listener DOM tanpa dependensi/library pihak ketiga.

---

## 📁 Struktur Berkas Proyek

```text
evcharge-project/
├── index.html               # Halaman Utama / Beranda
├── katalog-ev.html          # Halaman Katalog Model EV
├── spklu-charger.html       # Halaman Peta SPKLU & Home Charger
├── kalkulator-edukasi.html  # Halaman Kalkulator Simulasi & Edukasi
├── kontak-partner.html      # Halaman Form Kemitraan & Kontak
├── css/
│   └── style.css            # Stylesheet Global & Responsive Breakpoints
├── js/
│   └── main.js              # Script Vanilla JS Utama
└── README.md                # Dokumentasi Proyek
```

---

## 💻 Cara Menjalankan Proyek

1. **Unduh / Clone Repositori**
   Unduh semua berkas ke dalam satu folder proyek.

2. **Jalankan Secara Lokal**
   Proyek ini dibangun menggunakan **Pure HTML/CSS/JS**, sehingga tidak memerlukan proses *build* atau instalasi Node.js (`npm install`).

   - Cukup buka file `index.html` langsung di peramban (browser) pilihan Anda (Chrome, Edge, Firefox, Safari).
   - Atau gunakan ekstensi **Live Server** di VS Code untuk pengalaman pengembangan lokal yang lebih responsif.

---

## 📱 Responsivitas & Aksesibilitas

Platform ini telah dioptimalkan untuk berbagai ukuran layar:
- **Desktop** (> 1024px)
- **Tablet** (640px – 960px)
- **Mobile** (< 640px)

Tersedia pula fitur aksesibilitas seperti `skip-link` untuk pembaca layar (*screen reader*) serta dukungan `@media (prefers-reduced-motion: reduce)` bagi pengguna yang sensitif terhadap animasi.

---

## 📄 Lisensi

© 2025 **EVCharge Indonesia**. Dibangun untuk mendukung masa depan mobilitas bersih & berkelanjutan.