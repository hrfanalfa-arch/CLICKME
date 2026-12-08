'use client';
import { FormEvent, Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

function LoginForm() {
  const params = useSearchParams();
  const [mode, setMode] = useState<'login'|'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(params.get('message') || '');
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const supabase = createClient();
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: name }, emailRedirectTo: `${location.origin}/auth/callback` }
        });
        if (error) throw error;
        setMessage('Pendaftaran diterima. Periksa email untuk mengonfirmasi akun sebelum masuk.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const requested = params.get('next') || '/gallery';
        const safeNext = requested.startsWith('/') && !requested.startsWith('//') ? requested : '/gallery';
        location.assign(safeNext);
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Terjadi kesalahan.'); }
    finally { setBusy(false); }
  }

  return <main className="min-h-screen grid place-items-center px-5 py-12">
    <div className="w-full max-w-md rounded-[2rem] border border-white bg-white/90 p-7 shadow-xl shadow-stone-200/50 md:p-9">
      <Link href="/" className="text-2xl font-black tracking-tight">clickme<span className="text-rose">.</span></Link>
      <p className="mt-8 text-xs font-bold tracking-[.25em] text-rose">YOUR LITTLE MEMORY CORNER</p>
      <h1 className="mt-2 text-3xl font-black">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
      <p className="mt-2 text-sm leading-6 text-stone-500">{mode === 'login' ? 'Masuk untuk menyimpan dan melihat kenanganmu.' : 'Buat akun CLICKME untuk mulai mengumpulkan momen.'}</p>
      <form onSubmit={submit} className="mt-7 space-y-4">
        {mode === 'signup' && <label className="block text-sm font-semibold">Nama pengguna<input required value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 font-normal outline-none focus:border-rose" placeholder="Nama kamu"/></label>}
        <label className="block text-sm font-semibold">Email<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 font-normal outline-none focus:border-rose" placeholder="nama@email.com"/></label>
        <label className="block text-sm font-semibold">Password<input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 font-normal outline-none focus:border-rose" placeholder="Minimal 8 karakter"/></label>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-800">{message}</p>}
        <button disabled={busy} className="w-full rounded-full bg-ink px-5 py-4 text-sm font-bold text-white disabled:opacity-50">{busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}</button>
      </form>
      <button onClick={()=>{setMode(mode==='login'?'signup':'login');setError('');setMessage('');}} className="mt-5 w-full text-center text-sm text-stone-500">{mode === 'login' ? 'Belum punya akun? ' : 'Sudah punya akun? '}<span className="font-bold text-rose">{mode === 'login' ? 'Daftar' : 'Login'}</span></button>
      <p className="mt-7 text-center text-xs leading-5 text-stone-400">Dengan melanjutkan, kamu menyetujui penggunaan CLICKME sesuai pengaturan privasi akunmu.</p>
    </div>
  </main>;
}

export default function LoginPage() {
  return <Suspense fallback={<main className="grid min-h-screen place-items-center text-sm text-stone-500">Loading…</main>}><LoginForm /></Suspense>;
}
