'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, ShieldCheck, RefreshCw, Flag, CheckCircle2, XCircle } from 'lucide-react';

type Report = {
  id: string;
  reporter_id: string;
  photo_id: string | null;
  comment_id: string | null;
  reason: string;
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
  created_at: string;
};

export default function AdminPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError(''); setNotice('');
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { location.assign('/login'); return; }
    const { data: admin, error: adminError } = await supabase.rpc('is_clickme_admin');
    if (adminError) { setError('Jalankan migration Stage 6 terlebih dahulu.'); setAllowed(false); setLoading(false); return; }
    if (!admin) { setAllowed(false); setLoading(false); return; }
    setAllowed(true);
    const { data, error: queryError } = await supabase.from('content_reports').select('id,reporter_id,photo_id,comment_id,reason,status,created_at').order('created_at', { ascending: false }).limit(100);
    if (queryError) setError(queryError.message);
    else setReports((data || []) as Report[]);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function updateStatus(report: Report, status: Report['status']) {
    const supabase = createClient();
    const { error: updateError } = await supabase.from('content_reports').update({ status }).eq('id', report.id);
    if (updateError) { setError(updateError.message); return; }
    setReports(items => items.map(item => item.id === report.id ? { ...item, status } : item));
    setNotice('Status laporan berhasil diperbarui.');
  }

  const pending = reports.filter(report => report.status === 'pending').length;
  return <main className="min-h-screen px-5 py-7 md:px-8">
    <header className="mx-auto flex max-w-5xl items-center justify-between"><Link href="/" className="text-xl font-black">clickme<span className="text-rose">.</span></Link><Link href="/gallery" className="text-sm font-semibold text-stone-500">Kembali ke Gallery</Link></header>
    <section className="mx-auto mt-10 max-w-5xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500"><ArrowLeft size={16}/> Beranda</Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[.25em] text-rose">SAFE COMMUNITY</p><h1 className="mt-2 flex items-center gap-3 text-4xl font-black"><ShieldCheck/> Admin Dashboard</h1><p className="mt-2 text-sm text-stone-500">Kelola laporan konten CLICKME.</p></div><button onClick={() => void load()} className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-3 text-sm font-bold"><RefreshCw size={15}/> Refresh</button></div>
      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</p>}
      {!loading && !allowed && !error && <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-8 text-center"><ShieldCheck className="mx-auto text-stone-400" size={34}/><h2 className="mt-3 text-xl font-bold">Akses admin dibatasi</h2><p className="mt-2 text-sm text-stone-500">Akun ini belum terdaftar sebagai administrator CLICKME.</p></div>}
      {allowed && <><div className="mt-8 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-stone-200 bg-white p-5"><p className="text-xs font-bold text-stone-400">TOTAL LAPORAN</p><p className="mt-2 text-3xl font-black">{reports.length}</p></div><div className="rounded-2xl border border-stone-200 bg-white p-5"><p className="text-xs font-bold text-stone-400">MENUNGGU</p><p className="mt-2 text-3xl font-black">{pending}</p></div><div className="rounded-2xl border border-stone-200 bg-white p-5"><p className="text-xs font-bold text-stone-400">SELESAI / DITOLAK</p><p className="mt-2 text-3xl font-black">{reports.filter(r => r.status === 'resolved' || r.status === 'dismissed').length}</p></div></div>
      <div className="mt-8 overflow-hidden rounded-2xl border border-stone-200 bg-white"><div className="flex items-center justify-between border-b border-stone-100 p-5"><h2 className="font-bold">Daftar laporan</h2><span className="text-xs text-stone-400">Maksimal 100 laporan terbaru</span></div>
        {loading ? <p className="p-10 text-center text-sm text-stone-400">Memuat laporan…</p> : reports.length === 0 ? <p className="p-10 text-center text-sm text-stone-400">Belum ada laporan.</p> : <div className="divide-y divide-stone-100">{reports.map(report => <article key={report.id} className="p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="flex items-center gap-2"><Flag size={15} className="text-rose"/><span className="text-xs font-bold uppercase tracking-wider text-stone-400">{report.photo_id ? 'Foto' : 'Komentar'}</span><span className="rounded-full bg-stone-100 px-2 py-1 text-[10px] font-bold uppercase text-stone-500">{report.status}</span></div><p className="mt-3 whitespace-pre-wrap text-sm font-semibold">{report.reason}</p><p className="mt-2 break-all text-[11px] text-stone-400">ID laporan: {report.id}</p><p className="mt-1 text-[11px] text-stone-400">Dibuat: {new Date(report.created_at).toLocaleString('id-ID')}</p><p className="mt-1 break-all text-[11px] text-stone-400">Konten: {report.photo_id || report.comment_id}</p></div><div className="flex flex-wrap gap-2">{report.status !== 'reviewing' && report.status !== 'resolved' && report.status !== 'dismissed' && <button onClick={() => void updateStatus(report, 'reviewing')} className="rounded-full border border-stone-200 px-3 py-2 text-xs font-bold">Tinjau</button>}{report.status !== 'resolved' && <button onClick={() => void updateStatus(report, 'resolved')} className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-2 text-xs font-bold text-white"><CheckCircle2 size={13}/> Selesaikan</button>}{report.status !== 'dismissed' && <button onClick={() => void updateStatus(report, 'dismissed')} className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-3 py-2 text-xs font-bold"><XCircle size={13}/> Tolak</button>}</div></div></article>)}</div>}
      </div></>}
    </section>
  </main>;
}
