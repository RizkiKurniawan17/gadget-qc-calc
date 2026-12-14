# TODO — Gadget QC & COD Nego Calculator (MVP)

Daftar task bertahap untuk membangun MVP sesuai [SPEC.md](./SPEC.md) dan [RULES.md](./RULES.md).

- [x] **Task 1: Inisialisasi Proyek & Fondasi Desain**
  - Inisialisasi proyek Next.js (App Router, `src/` directory), TypeScript (`strict`), Tailwind CSS, dan install `lucide-react` menggunakan `npm`.
  - Siapkan fondasi tampilan mobile-first bergaya iOS Liquid Glass di `src/app/globals.css` dan struktur dasar `src/app/layout.tsx` serta placeholder `src/app/page.tsx`.
  - Verifikasi dengan `npx tsc --noEmit` dan `npm run build`.

- [x] **Task 2: Model Data, Preset Checklist & Engine Kalkulasi**
  - Definisikan interface & type (`QCCategory`, `QCCheckItem`, `QCSession`, `DealStatus`) di `src/types/qc.ts`.
  - Buat daftar preset checklist default per kategori (Layar & Biometrik, Baterai & Performa, Kamera & Audio, Konektivitas & Fisik) beserta default nominal potongan di `src/data/qcPresets.ts`.
  - Buat fungsi kalkulasi murni (total potongan minus, max buy price, indikator deal, format Rupiah, generator teks ringkasan QC & poin nego) di `src/lib/calculator.ts`.
  - Verifikasi dengan `npx tsc --noEmit`.

- [x] **Task 3: Form Input Dasar Unit & Target Harga**
  - Buat komponen `src/components/UnitInfoForm.tsx` untuk input Nama/Model HP, Region/Tipe (Resmi iBox / Inter All Operator / WiFi Only), Harga Penawaran Penjual, Estimasi Harga Pasar Normal, Target Profit Minimal (default Rp 300.000), dan catatan opsional.
  - Pastikan semua input angka menolak nilai negatif dan memiliki label aksesibel.
  - Integrasikan ke `src/app/page.tsx` dan verifikasi dengan `npx tsc --noEmit` / `npm run build`.

- [x] **Task 4: Interactive QC Checklist & Minus Custom**
  - Buat komponen checklist terkelompok per kategori di `src/components/` (jaga tiap file `<200` baris) dengan status `Aman (Rp 0)` / `Minus` dan nominal potongan yang bisa diedit langsung.
  - Tambahkan fitur tambah & hapus **Minus Custom** untuk temuan di luar daftar preset.
  - Integrasikan state checklist ke `src/app/page.tsx` dan verifikasi dengan `npx tsc --noEmit` / `npm run build`.

- [ ] **Task 5: Sticky Bottom Summary & Copy Ringkasan Nego**
  - Buat panel hasil nego sticky/floating di bagian bawah (`src/components/NegotiationSummaryBar.tsx`) yang menampilkan real-time: Total Potongan Minus, Harga Nego Maksimal, dan badge status deal (`Worth It / Gas`, `Perlu Nego`, `Skip / Kemahalan`).
  - Tambahkan tombol **Copy Ringkasan** ke clipboard dengan feedback status tersalin, serta tombol reset sesi.
  - Verifikasi dengan `npx tsc --noEmit` / `npm run build`.

- [ ] **Task 6: Riwayat QC (`localStorage`) & Audit Akhir**
  - Buat custom hook `src/hooks/useQCHistory.ts` dengan `isMounted` guard dan `try/catch` untuk simpan, lihat ulang (muat ke form), dan hapus riwayat QC di `localStorage`.
  - Buat modal/drawer riwayat (`src/components/HistoryDrawer.tsx`) yang bisa ditutup dengan tombol `Esc` dan memiliki `aria-label` lengkap pada setiap tombol ikon.
  - Lakukan pengecekan akhir aksesibilitas, keamanan (tanpa `any`, tanpa `dangerouslySetInnerHTML`, tanpa angka negatif), serta jalankan `npx tsc --noEmit` dan `npm run build`.
