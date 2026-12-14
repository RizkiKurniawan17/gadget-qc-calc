# Agent Coding Rules — Gadget QC & COD Nego Calculator

## 1. Workflow Wajib
- **Baca dulu, baru kerja:** Selalu baca `SPEC.md` dan `TODO.md` sebelum menulis kode.
- **Plan sebelum eksekusi:** Sebutkan file yang akan dibuat/diubah dan tunggu konfirmasi sebelum edit kode.
- **1 Task per sesi:** Kerjakan hanya task yang diminta. Jangan tambah fitur di luar `SPEC.md`.

## 2. Aturan Next.js, TypeScript & Tailwind
- Gunakan **Next.js App Router** (`src/app/`) dan **TypeScript strict** (dilarang memakai `any`).
- Pisahkan data preset checklist default ke `src/data/qcPresets.ts`.
- Pisahkan logic kalkulasi (total potongan, max buy price, status deal, format Rupiah, generator teks ringkasan) ke `src/lib/calculator.ts`.
- Pisahkan logic `localStorage` ke custom hook `src/hooks/useQCHistory.ts` dengan `isMounted` guard dan `try/catch` agar aman dari hydration error & data korup.
- **Aksesibilitas & Keamanan:** Pastikan semua tombol ikon punya `aria-label`, modal bisa ditutup dengan tombol `Esc`, input angka tidak boleh negatif, dan tidak ada penggunaan `dangerouslySetInnerHTML`.

## 3. Manajemen Dependency & File
- Hanya izinkan `lucide-react` sebagai dependency tambahan. Dilarang install package lain tanpa izin eksplisit.
- Pecah UI ke `src/components/` agar setiap file tetap ringkas (<200 baris).

## 4. Verifikasi Sebelum Selesai
- Jalankan `npx tsc --noEmit` atau `npm run build` setelah setiap task selesai.
- Laporkan secara singkat file yang disentuh, hasil build, dan task selanjutnya.