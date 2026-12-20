import { asset } from '../lib/assets';
import { useState } from 'react';

export function LandingPage({ onGoRegister, onGoLogin }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#eef8f1] text-[#111827]">
      <header className="border-b border-[#cfe6d7] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2.5 px-4 py-3 sm:px-6 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <img
              src={asset('images/metro-logo.png')}
              alt="Logo Metro Store"
              className="h-7 w-7 shrink-0 object-contain sm:h-8 sm:w-8"
            />
            <span className="truncate text-base font-extrabold tracking-tight text-[#166b34] sm:text-lg">
              Metro Store
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onGoLogin}
              className="rounded-lg border border-[#d7e7dc] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#f2f9f4] sm:px-4 sm:text-sm"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={onGoRegister}
              className="rounded-lg bg-[#166b34] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#115529] sm:px-4 sm:text-sm"
            >
              Daftar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-7">
        <section className="rounded-2xl border border-[#c7e3d0] bg-gradient-to-br from-[#e6f5eb] via-[#eef8f1] to-[#dcefe3] p-4 sm:rounded-3xl sm:p-8 lg:p-10">
          <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-12">
            <div className="min-w-0 space-y-3.5 sm:space-y-4 lg:col-span-6">
              <span className="inline-block rounded-full border border-[#c7e3d0] bg-white px-3 py-1 text-[11px] font-medium text-[#374151] sm:px-3.5 sm:text-xs">
                Marketplace Mahasiswa Universitas Andalas
              </span>

              <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-[#111827] sm:text-3xl lg:text-4xl">
                Temukan Kebutuhanmu.{' '}
                <span className="text-[#166b34]">Jual yang Tak Terpakai.</span>
              </h1>

              <p className="max-w-lg text-xs leading-relaxed text-[#4b5563] sm:text-sm">
                Metro Store adalah tempat mahasiswa Unand jual beli barang dan
                jasa, nego harga langsung di chat, lalu bertemu lewat COD di
                kampus. Tanpa pembayaran online.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3">
                <button
                  type="button"
                  onClick={onGoRegister}
                  className="rounded-lg bg-[#166b34] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115529] sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  Daftar Sekarang
                </button>
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="rounded-lg border border-[#d7e7dc] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#f2f9f4] sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  Masuk
                </button>
              </div>
            </div>

            <div className="min-w-0 space-y-2.5 sm:space-y-3 lg:col-span-6">
              <div className="flex justify-start sm:pl-4">
                <div className="max-w-full rounded-full border border-[#d7e7dc] bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#111827] shadow-2xs sm:px-4 sm:py-2 sm:text-xs">
                  Kalkulatornya Rp 280.000 ya, Kak?
                </div>
              </div>

              <div className="flex justify-end">
                <div className="max-w-full rounded-full bg-[#166b34] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-2xs sm:px-4 sm:py-2 sm:text-xs">
                  Deal! COD di Perpustakaan Pusat
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#c7e3d0] bg-white shadow-sm">
                {!imgError ? (
                  <img
                    src={asset('images/hero-cod.png')}
                    alt="Mahasiswa melakukan transaksi COD dan menyerahkan barang"
                    onError={() => setImgError(true)}
                    className="h-48 w-full object-cover object-top sm:h-60 lg:h-64"
                  />
                ) : (
                  <div className="flex h-48 flex-col items-center justify-center gap-1 bg-[#f8fcf9] p-4 text-center text-xs text-[#5b6672] sm:h-60 lg:h-64">
                    <p className="font-semibold text-[#111827]">
                      File /images/hero-cod.png belum terdeteksi
                    </p>
                    <p className="break-all">
                      Simpan gambar di{' '}
                      <code className="rounded bg-[#eaf5ee] px-1.5 py-0.5 text-[#166b34]">
                        public/images/hero-cod.png
                      </code>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-[#d7e7dc] bg-white p-5 sm:p-6">
            <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#eaf5ee] text-sm text-[#166b34]">
              🛍️
            </div>
            <h2 className="text-base font-bold text-[#111827]">Marketplace</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5b6672] sm:text-sm">
              Jual barang bekas atau tawarkan jasamu, dan beli dari sesama
              mahasiswa. Harga bisa dinego sampai sepakat.
            </p>
          </div>

          <div className="min-w-0 rounded-2xl border border-[#d7e7dc] bg-white p-5 sm:p-6">
            <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#eaf5ee] text-sm text-[#166b34]">
              🔍
            </div>
            <h2 className="text-base font-bold text-[#111827]">Need It</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5b6672] sm:text-sm">
              Butuh sesuatu tapi belum ketemu? Pasang kebutuhan dan anggaran
              acuan, lalu penjual yang datang menawarkan. Anggaran hanya acuan,
              penawaran boleh lebih tinggi.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#cfe6d7] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-1.5 px-4 py-4 text-xs text-[#5b6672] sm:flex-row sm:items-center sm:gap-2 sm:px-6">
          <p>Metro Store · Marketplace Mahasiswa Universitas Andalas</p>
          <p>Pertemuan di lokasi, tanpa pembayaran di app/online.</p>
        </div>
      </footer>
    </div>
  );
}