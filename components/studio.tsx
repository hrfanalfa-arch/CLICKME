"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Camera, Download, RefreshCw, Sparkles, SwitchCamera, Timer, Images, Type, Sticker, LayoutGrid, CloudUpload, ImageUp, Palette, Frame } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { FILTERS, LAYOUTS, TEMPLATES, STICKERS } from "@/lib/studio-data";
import type { LayoutDef, TemplateDef } from "@/lib/studio-data";

type Shot = string;

export default function Studio() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const [cameraOn, setCameraOn] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [countdown, setCountdown] = useState(3);
  const [photoCount, setPhotoCount] = useState(4);
  const [filterName, setFilterName] = useState("Original");
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [tick, setTick] = useState<number | null>(null);
  const [layoutId, setLayoutId] = useState("strip4");
  const [templateId, setTemplateId] = useState("cream");
  const [sticker, setSticker] = useState("♡");
  const [caption, setCaption] = useState("CAPTURE YOUR LITTLE MOMENTS");

  const selectedFilter = FILTERS.find(f => f.name === filterName)?.css ?? "none";
  const layout: LayoutDef = LAYOUTS.find(l => l.id === layoutId) ?? LAYOUTS[0];
  const tpl: TemplateDef = TEMPLATES.find(t => t.id === templateId) ?? TEMPLATES[0];

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
  }, []);

  const startCamera = useCallback(async () => {
    setError("");
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 960 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
    } catch {
      setError("Kamera tidak dapat diakses. Izinkan akses kamera dan pastikan website dibuka melalui HTTPS atau localhost.");
    }
  }, [facing, stopCamera]);

  useEffect(() => () => { streamRef.current?.getTracks().forEach(track => track.stop()); }, []);

  const captureOne = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 960;
    if (facing === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.filter = selectedFilter;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.filter = "none";
    return canvas.toDataURL("image/jpeg", .92);
  };

  const takePhotos = async () => {
    if (!cameraOn || busy) return;
    setBusy(true);
    setShots([]);
    const captured: string[] = [];
    for (let i = 0; i < photoCount; i++) {
      for (let n = countdown; n > 0; n--) {
        setTick(n);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      setTick(0);
      await new Promise(resolve => setTimeout(resolve, 250));
      const shot = captureOne();
      if (shot) captured.push(shot);
      setShots([...captured]);
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    setTick(null);
    setBusy(false);
  };

  const drawCover = (ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number) => {
    const scale = Math.max(w / image.width, h / image.height);
    const sw = w / scale, sh = h / scale;
    ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, x, y, w, h);
  };

  const createArtwork = async () => {
    if (!shots.length) return null;
    const loaded = await Promise.all(shots.map(src => new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => reject(new Error("Gagal memuat foto."));
      im.src = src;
    })));
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const imgs = loaded.slice(0, layout.maxPhotos);
    const pad = 34, gap = 18, footer = 118;
    const width = 720;
    const photoAspect = layout.kind === "cinematic" ? 16 / 9 : 4 / 3;

    let cols: number, photoW: number, photoH: number, rows: number;
    if (layout.kind === "strip" || layout.kind === "polaroid") {
      cols = 1;
      photoW = width - pad * 2;
      photoH = Math.round(photoW / photoAspect);
      rows = imgs.length;
    } else {
      cols = layout.cols;
      photoW = (width - pad * 2 - (cols - 1) * gap) / cols;
      photoH = Math.round(photoW / photoAspect);
      rows = Math.ceil(imgs.length / cols);
    }

    const bodyH = rows * photoH + (rows - 1) * gap;
    canvas.width = width;
    canvas.height = pad * 2 + bodyH + footer;

    ctx.fillStyle = tpl.background;
    ctx.fillRect(0, 0, width, canvas.height);

    // accent band
    ctx.fillStyle = tpl.accent;
    ctx.globalAlpha = .35;
    ctx.fillRect(0, 0, width, 6);
    ctx.fillRect(0, canvas.height - footer + 30, width, 6);
    ctx.globalAlpha = 1;

    const tilt = layout.kind === "mosaic" ? 0.05 : 0;

    imgs.forEach((im, i) => {
      let x: number, y: number;
      if (cols === 1) {
        x = pad;
        y = pad + i * (photoH + gap);
      } else {
        const r = Math.floor(i / cols), c = i % cols;
        x = pad + c * (photoW + gap);
        y = pad + r * (photoH + gap);
      }

      if (layout.kind === "polaroid") {
        const framePad = 12;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x - framePad, y - framePad, photoW + framePad * 2, photoH + framePad * 2 + 26);
        drawCover(ctx, im, x, y, photoW, photoH);
        ctx.fillStyle = tpl.ink;
        ctx.textAlign = "center";
        ctx.font = `12px ${tpl.font}`;
        ctx.fillText(caption.slice(0, 24) || " ", x + photoW / 2, y + photoH + framePad + 16);
      } else {
        ctx.save();
        if (tilt) {
          ctx.translate(x + photoW / 2, y + photoH / 2);
          ctx.rotate((i % 2 === 0 ? 1 : -1) * tilt);
          ctx.translate(-(x + photoW / 2), -(y + photoH / 2));
        }
        drawCover(ctx, im, x, y, photoW, photoH);
        ctx.strokeStyle = tpl.border;
        ctx.lineWidth = 5;
        ctx.strokeRect(x, y, photoW, photoH);
        ctx.restore();
      }
    });

    ctx.fillStyle = tpl.ink;
    ctx.textAlign = "center";
    ctx.font = `bold 23px ${tpl.font}`;
    ctx.fillText(caption.slice(0, 42), width / 2, canvas.height - 57);
    ctx.font = "34px Arial";
    ctx.fillText(sticker, width / 2, canvas.height - 15);

    return canvas;
  };

  const downloadArtwork = async () => {
    try {
      const canvas = await createArtwork();
      if (!canvas) return;
      const a = document.createElement("a");
      a.download = `clickme-${layout.id}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    } catch {
      setError("Hasil foto belum dapat dibuat. Coba ulangi prosesnya.");
    }
  };

  const saveArtwork = async () => {
    setSaveMessage("");
    setSaveBusy(true);
    try {
      const canvas = await createArtwork();
      if (!canvas) throw new Error("Ambil foto terlebih dahulu.");
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Gagal menyiapkan file foto.")), "image/png"));
      if (blob.size > 8 * 1024 * 1024) throw new Error("Ukuran hasil melebihi batas 8 MB.");
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
      const path = `${user.id}/${crypto.randomUUID()}.png`;
      const { error: uploadError } = await supabase.storage.from("clickme-photos").upload(path, blob, { contentType: "image/png", upsert: false });
      if (uploadError) throw uploadError;
      const title = `CLICKME ${new Date().toLocaleDateString("id-ID")}`;
      const { error: insertError } = await supabase.from("photos").insert({ user_id: user.id, title, storage_path: path, mime_type: "image/png", size_bytes: blob.size, visibility: "private" });
      if (insertError) {
        await supabase.storage.from("clickme-photos").remove([path]);
        throw insertError;
      }
      setSaveMessage("Berhasil disimpan ke My Gallery.");
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Foto gagal disimpan.");
    } finally { setSaveBusy(false); }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setSaveMessage("");
    setSaveBusy(true);
    try {
      if (!file.type.startsWith("image/")) throw new Error("File harus berupa gambar.");
      if (file.size > 8 * 1024 * 1024) throw new Error("Ukuran file melebihi batas 8 MB.");
      const bitmap = await createImageBitmap(file);
      const maxDim = 1600;
      let width = bitmap.width, height = bitmap.height;
      const scale = Math.min(1, maxDim / Math.max(width, height));
      width = Math.round(width * scale);
      height = Math.round(height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Gagal memproses gambar.");
      ctx.drawImage(bitmap, 0, 0, width, height);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Gagal mengompresi gambar.")), "image/jpeg", .85));
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
      const path = `${user.id}/${crypto.randomUUID()}.jpg`;
      const { error: uploadError } = await supabase.storage.from("clickme-photos").upload(path, blob, { contentType: "image/jpeg", upsert: false });
      if (uploadError) throw uploadError;
      const title = `Unggahan ${new Date().toLocaleDateString("id-ID")}`;
      const { error: insertError } = await supabase.from("photos").insert({ user_id: user.id, title, storage_path: path, mime_type: "image/jpeg", size_bytes: blob.size, visibility: "private" });
      if (insertError) {
        await supabase.storage.from("clickme-photos").remove([path]);
        throw insertError;
      }
      setSaveMessage("Foto dari galeri berhasil disimpan ke My Gallery.");
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Unggahan gagal.");
    } finally { setSaveBusy(false); }
  };

  const reset = () => { setShots([]); setTick(null); };

  const previewClass = layout.kind === "mosaic" ? "rotate-1" : "";

  return <main className="min-h-screen px-4 pb-12 pt-5 md:px-8">
    <header className="mx-auto flex max-w-6xl items-center justify-between">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-stone-900"><ArrowLeft size={17}/> Back home</Link>
      <Link href="/" className="text-xl font-black tracking-tight">clickme<span className="text-rose">.</span></Link>
      <div className="flex items-center gap-2"><Link href="/gallery" className="rounded-full border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-600">My Gallery</Link><span className="rounded-full border border-rose/40 bg-white/70 px-3 py-2 text-xs font-semibold text-stone-500">STUDIO 04</span></div>
    </header>
    <div className="mx-auto mt-8 max-w-6xl">
      <div className="mb-7 text-center"><p className="text-xs font-bold tracking-[.3em] text-rose">YOUR MOMENT STARTS HERE</p><h1 className="mt-2 text-4xl font-black tracking-tight">Photobooth Studio</h1><p className="mt-2 text-sm text-stone-500">Capture, decorate, and keep your little moments.</p></div>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
        <section className="rounded-[2rem] border border-white bg-white/80 p-4 shadow-xl shadow-stone-200/50 md:p-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.4rem] bg-[#e9e1dc]">
            <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" style={{ transform: facing === "user" ? "scaleX(-1)" : "none", filter: selectedFilter }}/>
            {!cameraOn && <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"><div className="mb-4 rounded-full bg-white/80 p-5 text-rose"><Camera size={34}/></div><p className="text-lg font-bold text-stone-700">Ready when you are!</p><p className="mt-1 max-w-xs text-sm text-stone-500">Aktifkan kamera untuk mulai mengambil foto.</p><button onClick={startCamera} className="mt-5 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white">Allow camera</button></div>}
            {tick !== null && <div className="absolute inset-0 flex items-center justify-center bg-black/20"><span className="countdown-number text-8xl font-black text-white drop-shadow-lg">{tick === 0 ? "✦" : tick}</span></div>}
            {cameraOn && <span className="absolute left-4 top-4 rounded-full bg-black/40 px-3 py-1.5 text-xs font-semibold text-white">● CAMERA LIVE</span>}
          </div>
          {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button onClick={startCamera} className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold"><RefreshCw size={15}/> {cameraOn ? "Restart camera" : "Start camera"}</button>
            <button onClick={() => setFacing(f => f === "user" ? "environment" : "user")} className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold"><SwitchCamera size={15}/> Flip camera</button>
          </div>
          <div className="mt-6 flex flex-wrap items-end gap-4">
            <label className="text-xs font-bold text-stone-500">NUMBER OF PHOTOS<select value={photoCount} onChange={e => setPhotoCount(Number(e.target.value))} className="mt-2 block rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800"><option value={2}>2 photos</option><option value={4}>4 photos</option><option value={6}>6 photos</option></select></label>
            <label className="text-xs font-bold text-stone-500">COUNTDOWN<select value={countdown} onChange={e => setCountdown(Number(e.target.value))} className="mt-2 block rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-800"><option value={3}>3 seconds</option><option value={5}>5 seconds</option><option value={10}>10 seconds</option></select></label>
            <button disabled={!cameraOn || busy} onClick={takePhotos} className="ml-auto inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-stone-300/50 disabled:cursor-not-allowed disabled:opacity-40"><Camera size={17}/>{busy ? "Capturing..." : "Take photos"}</button>
          </div>
        </section>
        <aside className="space-y-5">
          <section className="rounded-[2rem] border border-white bg-white/80 p-5 shadow-lg shadow-stone-200/40">
            <div className="flex items-center gap-2"><Palette size={17} className="text-rose"/><h2 className="font-bold">Photo filters</h2><span className="ml-auto rounded-full bg-blush px-2 py-1 text-[10px] font-bold text-stone-500">{FILTERS.length}</span></div>
            <div className="mt-4 grid max-h-72 grid-cols-3 gap-2 overflow-y-auto pr-1">{FILTERS.map(f => <button key={f.name} onClick={() => setFilterName(f.name)} className={`rounded-xl border px-1 py-3 text-[11px] font-semibold transition ${filterName === f.name ? "border-rose bg-blush text-stone-800" : "border-stone-200 bg-white text-stone-500 hover:bg-stone-50"}`}>{f.name}</button>)}</div>
          </section>
          <section className="rounded-[2rem] border border-white bg-white/80 p-5 shadow-lg shadow-stone-200/40">
            <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Images size={17} className="text-rose"/><h2 className="font-bold">Your photos</h2></div><span className="text-xs text-stone-400">{shots.length}/{photoCount}</span></div>
            <div className="mt-4 min-h-36 rounded-2xl bg-[#f5e9e3] p-3">
              {shots.length === 0 ? <div className="flex min-h-36 flex-col items-center justify-center text-center text-stone-400"><Camera size={25}/><p className="mt-2 text-xs">Your photos will appear here</p></div> : <div className="grid grid-cols-2 gap-2">{shots.map((src, i) => <img key={i} src={src} alt={`Captured photo ${i+1}`} className="aspect-[4/3] w-full rounded-lg object-cover"/> )}</div>}
            </div>
            <button onClick={reset} disabled={!shots.length || busy} className="mt-3 w-full rounded-full border border-stone-200 bg-white px-3 py-3 text-xs font-bold disabled:opacity-40">Retake all photos</button>
          </section>
        </aside>
      </div>

      <section className="mt-7 rounded-[2rem] border border-white bg-white/85 p-5 shadow-xl shadow-stone-200/40 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold tracking-[.25em] text-rose">MAKE IT YOURS</p><h2 className="mt-1 text-2xl font-black">Photo editor</h2></div><span className="rounded-full bg-[#f7e8e5] px-3 py-2 text-xs font-semibold text-stone-500">Stage 3 · Editor</span></div>
        <div className="mt-6 grid gap-7 lg:grid-cols-[.9fr_1.1fr]">
          <div className="space-y-5">
            <div><label className="flex items-center gap-2 text-sm font-bold"><LayoutGrid size={16}/> Layout <span className="rounded-full bg-blush px-2 py-0.5 text-[10px] font-bold text-stone-500">{LAYOUTS.length}</span></label><div className="mt-2 grid grid-cols-4 gap-2">{LAYOUTS.map(l => <button key={l.id} onClick={() => setLayoutId(l.id)} className={`rounded-xl border px-1 py-2 text-[11px] font-semibold ${layoutId === l.id ? "border-rose bg-blush text-stone-800" : "border-stone-200 bg-white text-stone-500 hover:bg-stone-50"}`}>{l.name}</button>)}</div></div>
            <div><label className="flex items-center gap-2 text-sm font-bold"><Frame size={16}/> Cover template <span className="rounded-full bg-blush px-2 py-0.5 text-[10px] font-bold text-stone-500">{TEMPLATES.length}</span></label><div className="mt-2 grid max-h-64 grid-cols-4 gap-2 overflow-y-auto pr-1">{TEMPLATES.map(t => <button key={t.id} onClick={() => setTemplateId(t.id)} className={`rounded-xl border p-1.5 text-[10px] font-semibold ${templateId === t.id ? "border-rose ring-2 ring-rose/20" : "border-stone-200"}`}><span className="mb-1 block h-10 rounded-md" style={{background:t.background,border:`3px solid ${t.border}`}}/>{t.name}</button>)}</div></div>
            <div><label className="flex items-center gap-2 text-sm font-bold"><Sticker size={16}/> Decorative sticker</label><div className="mt-2 flex flex-wrap gap-2">{STICKERS.map(s => <button key={s} onClick={() => setSticker(s)} className={`h-10 w-10 rounded-xl border text-xl ${sticker === s ? "border-rose bg-blush" : "border-stone-200 bg-white"}`}>{s}</button>)}</div></div>
            <div><label className="flex items-center gap-2 text-sm font-bold"><Type size={16}/> Caption</label><input maxLength={42} value={caption} onChange={e => setCaption(e.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-rose"/><p className="mt-1 text-xs text-stone-400">Maksimal 42 karakter.</p></div>
            <button onClick={downloadArtwork} disabled={!shots.length || busy || saveBusy} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-stone-200 bg-white px-5 py-4 text-sm font-bold text-stone-700 disabled:opacity-40"><Download size={17}/> Download edited artwork</button>
            <button onClick={saveArtwork} disabled={!shots.length || busy || saveBusy} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-4 text-sm font-bold text-white disabled:opacity-40"><CloudUpload size={17}/>{saveBusy ? "Saving to cloud…" : "Save to My Gallery"}</button>
            <button onClick={() => fileRef.current?.click()} disabled={saveBusy} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-stone-300 bg-white px-5 py-4 text-sm font-bold text-stone-600 disabled:opacity-40"><ImageUp size={17}/> Upload dari galeri HP</button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
            {saveMessage && <p role="status" className="rounded-xl bg-blush px-4 py-3 text-center text-xs font-semibold text-stone-700">{saveMessage} {saveMessage.includes("Berhasil") ? <Link href="/gallery" className="underline">Open gallery</Link> : null}</p>}
          </div>
          <div className="flex min-h-[350px] items-center justify-center rounded-[1.5rem] bg-[#f2eeea] p-5">
            {shots.length === 0 ? <div className="text-center text-stone-400"><Sparkles size={30} className="mx-auto"/><p className="mt-3 text-sm">Take photos to see your design preview.</p></div> :
              <div className={`w-full max-w-[360px] p-4 shadow-xl ${previewClass}`} style={{background:tpl.background}}>
                <div className="mb-3 h-1.5 w-full rounded-full opacity-40" style={{background:tpl.accent}}/>
                {layout.kind === "strip" || layout.kind === "polaroid" ? <div className="space-y-2">{shots.slice(0, layout.maxPhotos).map((src,i)=>
                  layout.kind === "polaroid"
                    ? <div key={i} className="bg-white p-2 shadow-md"><img src={src} alt={`Preview ${i+1}`} className="aspect-[4/3] w-full object-cover"/><p className="mt-1.5 text-center text-[10px] font-semibold" style={{color:tpl.ink}}>{caption.slice(0,24) || " "}</p></div>
                    : <img key={i} src={src} alt={`Preview ${i+1}`} className="aspect-[4/3] w-full object-cover" style={{border:`3px solid ${tpl.border}`}}/>
                )}</div> :
                  layout.kind === "cinematic"
                    ? <div className={`grid gap-2 ${layout.cols===1?"grid-cols-1":layout.cols===2?"grid-cols-2":"grid-cols-3"}`}>{shots.slice(0, layout.maxPhotos).map((src,i)=><img key={i} src={src} alt={`Preview ${i+1}`} className="aspect-video w-full object-cover" style={{border:`3px solid ${tpl.border}`}}/>)}</div>
                    : <div className="grid grid-cols-2 gap-2">{shots.slice(0, layout.maxPhotos).map((src,i)=><img key={i} src={src} alt={`Preview ${i+1}`} className="aspect-[4/3] w-full object-cover" style={{border:`3px solid ${tpl.border}`, transform:i%2===0?"rotate(-1.5deg)":"rotate(1.5deg)"}}/>)}</div>}
                <div className="mb-3 mt-3 h-1.5 w-full rounded-full opacity-40" style={{background:tpl.accent}}/>
                <p className="mt-2 text-center text-xs font-bold tracking-wide" style={{color:tpl.ink, fontFamily:tpl.font}}>{caption || " "}</p><p className="mt-1 text-center text-2xl" style={{color:tpl.ink}}>{sticker}</p>
              </div>}
          </div>
        </div>
      </section>
      <p className="mt-5 text-center text-[11px] leading-5 text-stone-400"><Timer size={12} className="mr-1 inline"/> Foto diproses di browser dan belum disimpan ke server. Gunakan HTTPS atau localhost untuk akses kamera.</p>
    </div>
    <canvas ref={canvasRef} className="hidden"/>
  </main>;
}
