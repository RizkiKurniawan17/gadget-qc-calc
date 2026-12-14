import { History, ShieldCheck, Smartphone } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col gap-4">
      <header className="liquid-glass sticky top-3 z-20 flex items-center justify-between rounded-3xl px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="liquid-pill flex h-10 w-10 items-center justify-center text-sky-600">
            <Smartphone className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-sky-700 uppercase">
              COD Inspector
            </p>
            <h1 className="text-base leading-tight font-bold text-slate-900">
              Gadget QC &amp; Nego
            </h1>
          </div>
        </div>

        <button
          type="button"
          aria-label="Buka riwayat QC"
          disabled
          className="liquid-pill flex h-10 w-10 items-center justify-center text-slate-700 disabled:opacity-60"
        >
          <History className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <section className="liquid-glass rounded-3xl p-5">
        <div className="mb-3 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-sky-800 liquid-pill">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Fondasi MVP Siap</span>
        </div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          Kalkulator QC &amp; Harga Nego Maksimal
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Struktur mobile-first dan tema iOS Liquid Glass sudah siap. Form input
          unit, checklist QC interaktif, panel hasil nego, dan riwayat lokal
          akan dibangun pada task berikutnya.
        </p>
      </section>
    </main>
  );
}
