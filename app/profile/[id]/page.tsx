'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, UserRound, Camera } from 'lucide-react';
import { NavControls } from '@/components/NavControls';

type Photo = { id:string; title:string; url:string; created_at:string };
type Profile = { username:string|null; full_name:string|null; avatar_url:string|null; created_at:string };

export default function PublicProfilePage() {
  const params = useParams<{ id:string }>();
  const id = params.id;
  const [profile,setProfile] = useState<Profile|null>(null);
  const [photos,setPhotos] = useState<Photo[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const sb = createClient();
      const { data: prof, error: pErr } = await sb.from('profiles').select('username,full_name,avatar_url,created_at').eq('id',id).single();
      if (pErr) throw new Error('Profil tidak ditemukan.');
      setProfile(prof);
      const { data: ph, error } = await sb.from('photos').select('id,title,storage_path,created_at').eq('user_id',id).eq('visibility','public').order('created_at',{ascending:false}).limit(60);
      if (error) throw error;
      const rows = await Promise.all((ph||[]).map(async p => {
        const { data: signed } = await sb.storage.from('clickme-photos').createSignedUrl(p.storage_path,1800);
        return { id:p.id, title:p.title, url:signed?.signedUrl||'', created_at:p.created_at } as Photo;
      }));
      setPhotos(rows.filter(p=>p.url));
    } catch (e) { setError(e instanceof Error ? e.message : 'Gagal memuat profil.'); }
    finally { setLoading(false); }
  },[id]);
  useEffect(()=>{void load();},[load]);

  return <main className="min-h-screen px-5 py-6 md:px-8">
    <header className="mx-auto flex max-w-6xl items-center justify-between"><Link href="/" className="text-2xl font-black">clickme<span className="text-rose">.</span></Link><div className="flex items-center gap-2"><NavControls /><Link href="/community" className="rounded-full border bg-white px-4 py-2 text-sm">Community</Link></div></header>
    <section className="mx-auto mt-10 max-w-6xl">
      <Link href="/community" className="inline-flex items-center gap-2 text-sm text-stone-500"><ArrowLeft size={15}/> Community</Link>
      {error && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {loading ? <p className="py-20 text-center text-stone-400">Memuat profil…</p> : profile && <div className="mt-6">
        <div className="flex flex-wrap items-center gap-5 rounded-3xl border border-white bg-white p-7 shadow-sm">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-blush text-rose-900"><UserRound size={36}/></div>
          <div><h1 className="text-3xl font-black">@{profile.username || 'CLICKME user'}</h1><p className="mt-1 text-sm text-stone-500">{profile.full_name || 'Anggota CLICKME'}</p><p className="mt-1 text-xs text-stone-400">Bergabung {new Date(profile.created_at).toLocaleDateString('id-ID')}</p></div>
        </div>
        <h2 className="mt-8 text-2xl font-black">Foto publik</h2>
        {photos.length===0 ? <div className="mt-4 rounded-3xl border border-dashed border-rose-200 bg-white p-14 text-center"><Camera className="mx-auto text-rose" size={32}/><p className="mt-3 text-sm text-stone-500">Belum ada foto publik.</p></div> : <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{photos.map(p=><article key={p.id} className="fade-in overflow-hidden rounded-2xl border border-white bg-white p-2 shadow-sm"><img src={p.url} alt={p.title} className="aspect-[3/4] w-full rounded-xl bg-stone-100 object-contain"/><p className="mt-2 truncate px-1 text-sm font-bold">{p.title}</p><p className="px-1 text-[11px] text-stone-400">{new Date(p.created_at).toLocaleDateString('id-ID')}</p></article>)}</div>}
      </div>}
    </section>
  </main>;
}
