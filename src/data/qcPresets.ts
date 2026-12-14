import type { QCCategoryMeta, QCCheckItem, RegionType } from "@/types/qc";

export const DEFAULT_TARGET_PROFIT = 300_000;

export const REGION_TYPES: readonly RegionType[] = [
  "Resmi iBox",
  "Inter All Operator",
  "WiFi Only",
] as const;

export const QC_CATEGORIES: readonly QCCategoryMeta[] = [
  {
    id: "screen",
    label: "Layar & Biometrik",
    shortLabel: "Layar",
  },
  {
    id: "battery",
    label: "Baterai & Performa",
    shortLabel: "Baterai",
  },
  {
    id: "camera",
    label: "Kamera & Audio",
    shortLabel: "Kamera",
  },
  {
    id: "connectivity",
    label: "Konektivitas & Sinyal",
    shortLabel: "Sinyal",
  },
  {
    id: "physical",
    label: "Fisik & Kelengkapan",
    shortLabel: "Fisik",
  },
] as const;

export const QC_PRESET_ITEMS: readonly QCCheckItem[] = [
  // Layar & Biometrik
  {
    id: "screen-biometric",
    category: "screen",
    label: "Face ID / Touch ID Off",
    description: "Biometrik gagal setup atau tidak bisa mendeteksi",
    isIssue: false,
    deductionAmount: 450_000,
  },
  {
    id: "screen-truetone",
    category: "screen",
    label: "True Tone Hilang",
    description: "Indikasi layar pernah diganti tanpa copy EEPROM",
    isIssue: false,
    deductionAmount: 100_000,
  },
  {
    id: "screen-replaced",
    category: "screen",
    label: "Layar Gantian (Non-Original)",
    description: "Panel LCD/OLED aftermarket atau muncul pesan Unknown Part",
    isIssue: false,
    deductionAmount: 500_000,
  },
  {
    id: "screen-defect",
    category: "screen",
    label: "Layar Shadow / Burn-in / Gores Dalam",
    description: "Ada bayangan tipis, dead pixel, white spot, atau retak rambut",
    isIssue: false,
    deductionAmount: 300_000,
  },

  // Baterai & Performa
  {
    id: "battery-service",
    category: "battery",
    label: "Battery Health < 80% / Service",
    description: "Kapasitas baterai drop dan perlu penggantian",
    isIssue: false,
    deductionAmount: 250_000,
  },
  {
    id: "battery-boosted",
    category: "battery",
    label: "Baterai Suntikan / Unknown Part",
    description: "Indikasi BH diboost (3uTools beda) atau pesan baterai tidak dikenal",
    isIssue: false,
    deductionAmount: 250_000,
  },
  {
    id: "battery-performance",
    category: "battery",
    label: "Performa Lag / Cepat Panas",
    description: "Unit throttling berat, overheat tidak wajar, atau sempat restart",
    isIssue: false,
    deductionAmount: 350_000,
  },

  // Kamera & Audio
  {
    id: "camera-lens",
    category: "camera",
    label: "Kamera Depan / Belakang Bermasalah",
    description: "Fokus getar, ada bintik debu/jamur, atau lensa retak",
    isIssue: false,
    deductionAmount: 350_000,
  },
  {
    id: "camera-flash",
    category: "camera",
    label: "Flash / Senter Tidak Nyala",
    description: "Lampu LED flash mati atau redup tidak normal",
    isIssue: false,
    deductionAmount: 150_000,
  },
  {
    id: "camera-audio",
    category: "camera",
    label: "Speaker / Mic Sember atau Mati",
    description: "Earpiece pelan, speaker bawah pecah, atau mic rekaman bisu",
    isIssue: false,
    deductionAmount: 200_000,
  },

  // Konektivitas & Sinyal
  {
    id: "connectivity-imei",
    category: "connectivity",
    label: "Sinyal / IMEI Bermasalah",
    description: "Tidak ada layanan, sinyal sering hilang, atau IMEI terblokir",
    isIssue: false,
    deductionAmount: 700_000,
  },
  {
    id: "connectivity-wireless",
    category: "connectivity",
    label: "WiFi / Bluetooth Lemah atau Mati",
    description: "Toggle abu-abu, susah konek, atau jangkauan sangat pendek",
    isIssue: false,
    deductionAmount: 300_000,
  },

  // Fisik & Kelengkapan
  {
    id: "physical-body",
    category: "physical",
    label: "Body / Bezel Lecet atau Penyok",
    description: "Dent di sudut frame, jamur casing, atau backdoor retak",
    isIssue: false,
    deductionAmount: 250_000,
  },
  {
    id: "physical-incomplete",
    category: "physical",
    label: "Kelengkapan Batangan",
    description: "Hanya unit saja tanpa box original dan aksesori bawaan",
    isIssue: false,
    deductionAmount: 150_000,
  },
] as const;

export function createInitialQCCheckItems(): QCCheckItem[] {
  return QC_PRESET_ITEMS.map((item) => ({ ...item }));
}
