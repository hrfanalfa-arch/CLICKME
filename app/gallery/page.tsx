'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Camera, Download, Trash2, ImagePlus } from 'lucide-react';

type Photo = { id: string; title: string; storage_path: string; created_at: string; visibility: 'private'|'public'|'unlisted'; signedUrl?: string };
export default function GalleryPage() {
  const [photos,setPhotos] = useState<Photo[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [email,setEmail] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('Sesi login tidak ditemukan. Silakan login kembali.');
      setEmail(user.email || '');
      const { data, error } = await supabase.from('photos').select('id,title,storage_path,created_at,visibility').eq('user_id',user.id).order('created_at',{ascending:false});
      if (error) throw error;
      const rows = await Promise.all((data || []).map(async p => {
        const { data: signed } = await supabase.storage.from('clickme-photos').createSignedUrl(p.storage_path, 60*30);
        return { ...p, signedUrl: signed?.signedUrl } as Photo;
      }));
      setPhotos(rows);
    } catch (e) { setError(e instanceof Error ? e.message : 'Gagal memuat galeri.'); }
    finally { setLoading(false); }
  },[]);
  useEffect(()=>{void load();},[load]);
  async function remove(photo:Photo) {
    if (!confirm('Hapus foto ini secara permanen?')) return;
    const supabase = createClient();
    const { error: storageError } = await supabase.storage.from('clickme-photos').remove([photo.storage_path]);
    if (storageError) { setError(storageError.message); return; }
    const { error: rowError } = await supabase.from('photos').delete().eq('id',photo.id);
    if (rowError) { setError(rowError.message); return; }
    setPhotos(items=>items.filter(p=>p.id!==photo.id));
  }
  async function setVisibility(photo:Photo, visibility:Photo['visibility']) { const supabase=createClient(); const {error}=await supabase.from('photos').update({visibility}).eq('id',photo.id); if(error){setError(error.message);return;} setPhotos(items=>items.map(p=>p.id===photo.id?{...p,visibility}:p)); }
  async function logout() { const supabase=createClient(); await supabase.auth.signOut(); location.assign('/'); }
  return <main className="min-h-screen px-5 py-6 md:px-8">
    <header className="mx-auto flex max-w-6xl items-center justify-between"><Link href="/" className="text-xl font-black">clickme<span className="text-rose">.</span></Link><div className="flex items-center gap-3"><span className="hidden text-xs text-stone-500 sm:inline">{email}</span><button onClick={logout} className="rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-bold">Logout</button></div></header>
    <section className="mx-auto mt-10 max-w-6xl"><Link href="/studio" className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500"><ArrowLeft size={16}/> Back to studio</Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold tracking-[.25em] text-rose">YOUR PRIVATE SPACE</p><h1 className="mt-2 text-4xl font-black">My Gallery</h1><p className="mt-2 text-sm text-stone-500">Foto yang kamu simpan hanya dapat dilihat oleh akunmu.</p></div><Link href="/studio" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white"><Camera size={16}/> Open photobooth</Link></div>
      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? <p className="py-20 text-center text-sm text-stone-400">Memuat kenangan…</p> : photos.length === 0 ? <div className="mt-10 rounded-[2rem] border border-dashed border-rose/40 bg-white/60 px-6 py-20 text-center"><ImagePlus className="mx-auto text-rose" size={34}/><h2 className="mt-4 text-xl font-bold">Belum ada foto tersimpan</h2><p className="mt-2 text-sm text-stone-500">Selesaikan sesi photobooth lalu pilih Save to gallery.</p><Link href="/studio" className="mt-5 inline-block rounded-full bg-ink px-6 py-3 text-sm font-bold text-white">Start capturing</Link></div> : <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{photos.map(photo=><article key={photo.id} className="overflow-hidden rounded-2xl border border-white bg-white p-2 shadow-sm">{photo.signedUrl ? <img src={photo.signedUrl} alt={photo.title} className="aspect-[3/4] w-full rounded-xl bg-stone-100 object-contain"/> : <div className="grid aspect-[3/4] place-items-center text-xs text-stone-400">Preview unavailable</div>}<p className="mt-3 truncate px-1 text-sm font-bold">{photo.title}</p><p className="px-1 text-[11px] text-stone-400">{new Date(photo.created_at).toLocaleDateString('id-ID')}</p><label className="mt-2 block px-1 text-[10px] font-bold tracking-wider text-stone-400">VISIBILITY<select aria-label={`Visibility ${photo.title}`} value={photo.visibility} onChange={e=>void setVisibility(photo,e.target.value as Photo['visibility'])} className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-2 py-2 text-xs font-semibold text-stone-600"><option value="private">Private</option><option value="public">Public — Community</option><option value="unlisted">Unlisted</option></select></label><div className="mt-2 flex gap-2"><a href={photo.signedUrl} download={`${photo.title}.png`} className="flex flex-1 items-center justify-center gap-1 rounded-full bg-blush px-2 py-2 text-xs font-bold"><Download size={13}/> Save</a><button onClick={()=>void remove(photo)} aria-label="Delete photo" className="rounded-full border border-stone-200 px-3 text-stone-500"><Trash2 size={14}/></button></div></article>)}</div>}
    </section>
  </main>;
}
