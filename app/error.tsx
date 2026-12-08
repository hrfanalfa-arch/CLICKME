'use client';

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('CLICKME application error:', error); }, [error]);

  return (
    <main className="grid min-h-screen place-items-center px-6 py-16">
      <section className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-bold tracking-[.25em] text-rose">OOPS, SOMETHING WENT WRONG</p>
        <h1 className="mt-3 text-3xl font-black">Halaman mengalami kendala.</h1>
        <p className="mt-3 text-sm leading-6 text-stone-500">Coba muat ulang halaman. Jika masalah terus muncul, periksa konfigurasi Supabase dan log deployment Vercel.</p>
        <button onClick={() => reset()} className="mt-6 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white">Coba lagi</button>
        {error.digest && <p className="mt-4 text-xs text-stone-400">Kode: {error.digest}</p>}
      </section>
    </main>
  );
}
