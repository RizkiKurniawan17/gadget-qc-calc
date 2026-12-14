# Project Specification: Gadget QC & COD Nego Calculator

## 1. Tujuan Utama
Web aplikasi mobile-first untuk inspeksi cepat (Quality Control) HP/iPhone bekas saat COD, menghitung potongan biaya servis/minus secara otomatis dari harga pasar, serta mengeluarkan angka **Harga Nego Maksimal** agar target profit tetap aman tanpa perlu hitung manual di lokasi.

## 2. Tech Stack
- **Framework:** Next.js (App Router) + TypeScript (strict)
- **Styling:** Tailwind CSS + `lucide-react` (gaya iOS Liquid Glass, mobile-first)
- **State / Storage:** Browser `localStorage` (untuk menyimpan riwayat hasil QC)
- **Package Manager:** npm

## 3. Fitur Utama (MVP — Wajib Ada)
1. **Input Dasar Unit & Target:**
   - Nama/Model HP (misal: iPhone 11 Pro 256GB), Region/Tipe (Resmi iBox / Inter All Operator / WiFi Only).
   - Harga Penawaran Penjual (Asking Price).
   - Estimasi Harga Jual Kembali (Harga Pasar Normal).
   - Target Profit Minimal (dalam Rupiah, default misal Rp 300.000).
2. **Interactive QC Checklist (Dengan Potongan Otomatis):**
   - Daftar item pengecekan yang dikelompokkan per kategori:
     - **Layar & Biometrik:** Face ID / Touch ID, True Tone, Layar (Original/Gantian/Shadow/Gores).
     - **Baterai & Performa:** Battery Health & Cycle Count (Indikasi baterai suntikan/boosted, pesan *Unknown Part*), Performa/Lag.
     - **Kamera & Audio:** Kamera Depan/Belakang, Flash, Speaker & Mic.
     - **Konektivitas & Fisik:** Sinyal/IMEI, WiFi/Bluetooth, Kondisi Body/Lecet, Kelengkapan (Fullset / Batangan).
   - Setiap item punya status `Aman (Rp 0)` atau `Minus` dengan **nominal potongan yang bisa diedit langsung** (ada nilai default estimasi biaya servis/turun harga, tapi user bebas ubah angka potongannya sesuai kasus).
   - Tombol tambah **Minus Custom** jika ada kerusakan lain di luar daftar.
3. **Panel Hasil Nego (Sticky / Floating Bottom Summary di Mobile):**
   - Menampilkan secara *real-time*:
     - **Total Potongan Minus** (Rp)
     - **Harga Nego Maksimal (Max Buy Price):** `Harga Pasar - Target Profit - Total Potongan Minus`
     - **Indikator Deal:** Badge status otomatis membandingkan *Harga Penawaran Penjual* vs *Harga Nego Maksimal* (`Worth It / Gas`, `Perlu Nego`, atau `Skip / Kemahalan`).
4. **Copy Ringkasan QC & Poin Nego:**
   - Tombol **Copy Ringkasan** ke clipboard dalam format teks rapi (berisi daftar minus yang ditemukan + angka penawaran wajar) agar mudah dikirim via chat atau dipakai pegangan saat bicara dengan penjual.
5. **Riwayat QC (`localStorage`):**
   - Simpan hasil inspeksi ke riwayat lokal, lihat ulang, atau hapus riwayat.

## 4. Out of Scope (JANGAN Dibuat Dulu)
- Login / Autentikasi user
- Backend API / Database eksternal
- Upload foto unit
- Database harga pasar otomatis dari internet (input manual agar fleksibel)

## 5. Struktur Halaman (Routes)
- `/` — Halaman utama: Form Input Dasar, Checklist QC interaktif, dan Floating/Sticky Bar Hasil Nego.
- Modal/Drawer untuk melihat **Riwayat QC** yang tersimpan.

## 6. Model Data
```ts
export type QCCategory = 'screen' | 'battery' | 'camera' | 'connectivity' | 'physical';

export interface QCCheckItem {
  id: string;
  category: QCCategory;
  label: string;
  description?: string;
  isIssue: boolean;         // true = ada minus
  deductionAmount: number;  // nominal potongan dalam Rupiah
}

export interface QCSession {
  id: string;
  modelName: string;
  regionType: string;
  askingPrice: number;      // harga buka penjual
  marketPrice: number;      // estimasi harga jual kembali
  targetProfit: number;     // target cuan minimal
  items: QCCheckItem[];
  notes?: string;
  createdAt: string;
}