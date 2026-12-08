import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 py-16">
      <section className="text-center">
        <p className="text-xs font-bold tracking-[.25em] text-rose">404 · LOST IN THE MOMENT</p>
        <h1 className="mt-3 text-5xl font-black">Halaman tidak ditemukan.</h1>
        <p className="mt-4 text-sm text-stone-500">Alamat yang kamu buka mungkin sudah berubah.</p>
        <Link href="/" className="mt-7 inline-flex rounded-full bg-ink px-6 py-3 text-sm font-bold text-white">Kembali ke beranda</Link>
      </section>
    </main>
  );
}
