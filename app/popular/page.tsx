'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Heart, Trophy } from 'lucide-react';
import { NavControls } from '@/components/NavControls';
import { ShareButton } from '@/components/ShareButton';

type Item = { id:string; title:string; url:string; owner:string; username:string; likes:number; created_at:string };

export default function PopularPage() {
  const [items,setItems] = useState<Item[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const sb = createClient();
      const { data: photos, error } = await sb.from('photos').select('id,title,storage_path,created_at,user_id').eq('visibility','public').order('created_at',{ascending:false}).limit(80);
      if (error) throw error;
      const ids = (photos||[]).map(p=>p.user_id);
      const photoIds = (photos||[]).map(p=>p.id);
      const [{data:profiles},{data:likes}] = await Promise.all([
        sb.from('profiles').select('id,username').in('id', ids.length?ids:['00000000-0000-0000-0000-000000000000']),
        sb.from('photo_likes').select('photo_id').in('photo_id', photoIds.length?photoIds:['00000000-0000-0000-0000-000000000000'])
      ]);
      const pmap = new Map((profiles||[]).map(p=>[p.id,p.username||'CLICKME user']));
      const likeCount = new Map<string, number>();
      (likes||[]).forEach(l => likeCount.set(l.photo_id,(likeCount.get(l.photo_id)||0)+1));
      const built = await Promise.all((photos||[]).map(async p => {
        const { data: signed } = await sb.storage.from('clickme-photos').createSignedUrl(p.storage_path,1800);
        return { id:p.id, title:p.title, url:signed?.signedUrl||'', owner:p.user_id, username:pmap.get(p.user_id)||'CLICKME user', likes:likeCount.get(p.id)||0, created_at:p.created_at } as Item;
      }));
      setItems(built.filter(x=>x.url).sort((a,b)=>b.likes-a.likes).slice(0,16));
    } catch (e) { setError(e instanceof Error ? e.message : 'Gagal memuat peringkat.'); }
    finally { setLoading(false); }
  },[]);
  useEffect(()=>{void load();},[load]);

  return <main className="min-h-screen px-5 py-6 md:px-8">
    <header className="mx-auto flex max-w-6xl items-center justify-between"><Link href="/" className="text-2xl font-black">clickme<span className="text-rose">.</span></Link><div className="flex items-center gap-2"><NavControls /><Link href="/community" className="rounded-full border bg-white px-4 py-2 text-sm">Community</Link></div></header>
    <section className="mx-auto mt-10 max-w-6xl">
      <Link href="/community" className="inline-flex items-center gap-2 text-sm text-stone-500"><ArrowLeft size={15}/> Community</Link>
      <div className="mt-5 flex items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[.25em] text-rose">MOST LOVED</p><h1 className="mt-2 flex items-center gap-3 text-4xl font-black"><Trophy className="text-rose"/> Terpopuler</h1><p className="mt-2 text-sm text-stone-500">Foto publik dengan like terbanyak di CLICKME.</p></div></div>
      {error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {loading ? <p className="py-20 text-center text-stone-400">Memuat peringkat…</p> : items.length===0 ? <div className="mt-8 rounded-3xl border border-dashed border-rose-200 bg-white p-16 text-center"><Heart className="mx-auto text-rose" size={34}/><h2 className="mt-3 text-xl font-bold">Belum ada foto publik</h2><p className="mt-2 text-sm text-stone-500">Saat foto publik mendapat like, foto akan muncul di sini.</p></div> : <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((item,idx)=><article key={item.id} className="fade-in overflow-hidden rounded-3xl border border-white bg-white p-3 shadow-sm hover-lift"><div className="relative"><img src={item.url} alt={item.title} className="aspect-[4/5] w-full rounded-2xl bg-stone-100 object-contain"/><span className="absolute left-3 top-3 rounded-full bg-black/50 px-3 py-1 text-xs font-black text-white">#{idx+1}</span></div><div className="px-1 pt-3"><div className="flex items-center justify-between"><Link href={`/profile/${item.owner}`} className="text-sm font-bold hover:underline">@{item.username}</Link><span className="inline-flex items-center gap-1 text-sm font-bold text-rose-600"><Heart size={16} fill="currentColor"/> {item.likes}</span></div><p className="mt-1 truncate text-sm text-stone-600">{item.title}</p><div className="mt-3 flex items-center justify-between"><span className="text-[11px] text-stone-400">{new Date(item.created_at).toLocaleDateString('id-ID')}</span><ShareButton title={item.title} text={`Lihat foto @${item.username} di CLICKME`} url={item.url}/></div></div></article>)}</div>}
    </section>
  </main>;
}
