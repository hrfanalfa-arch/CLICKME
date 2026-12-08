import Link from "next/link";
import { Camera, Heart, Sparkles, Images } from "lucide-react";

export default function Home() {
  return <main className="min-h-screen overflow-hidden">
    <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
      <Link href="/" className="text-2xl font-black tracking-tight">clickme<span className="text-rose">.</span></Link>
      <div className="flex items-center gap-2"><Link href="/login" className="rounded-full border border-stone-200 bg-white/80 px-4 py-3 text-sm font-semibold">Login</Link><Link href="/community" className="hidden rounded-full border border-stone-200 bg-white px-4 py-3 text-sm font-semibold sm:inline-flex">Community</Link><Link href="/events" className="hidden rounded-full border border-stone-200 bg-white px-4 py-3 text-sm font-semibold sm:inline-flex">Events</Link><span className="hidden rounded-full bg-[#f5e9e3] px-3 py-2 text-xs font-bold text-stone-600 md:inline-flex">FREE FOREVER</span><Link href="/studio" className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-stone-700">Open Studio</Link></div>
    </nav>
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-12 md:grid-cols-2 md:pt-20">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-rose/50 bg-white/70 px-4 py-2 text-xs font-semibold tracking-wide text-stone-600"><Sparkles size={14}/> FREE FOREVER · YOUR LITTLE MEMORY CORNER</span>
        <h1 className="mt-7 max-w-xl text-5xl font-black leading-[1.08] tracking-tight md:text-7xl">Capture your <span className="text-[#d99d9a]">little</span> moments.</h1>
        <p className="mt-6 max-w-md text-base leading-8 text-stone-500">Turn ordinary moments into something worth keeping. Take cute photos, make your own photo strip, and keep the memory close — all core features free to use.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/login" className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 font-semibold text-white shadow-lg shadow-stone-300/40 transition hover:-translate-y-0.5"> <Camera size={18}/> Get started</Link><a href="#about" className="rounded-full border border-stone-300 bg-white/70 px-7 py-4 font-semibold">Explore CLICKME</a></div>
        <div className="mt-12 flex gap-7 text-sm text-stone-500"><span className="flex items-center gap-2"><Heart size={16} className="text-rose"/> Made for memories</span><span className="flex items-center gap-2"><Images size={16}/> Photo strips</span></div>
      </div>
      <div className="relative mx-auto w-full max-w-md">
        <div className="absolute -left-8 top-10 h-28 w-28 rounded-full bg-[#f3dfd8] blur-2xl"/>
        <div className="relative rotate-2 rounded-[2rem] border border-white bg-white p-5 shadow-2xl shadow-stone-300/60">
          <div className="rounded-2xl bg-[#f5e9e3] p-4">
            <div className="mb-3 flex justify-between text-xs font-bold tracking-[.2em] text-stone-500"><span>CLICKME STUDIO</span><span>♡</span></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="photo-placeholder h-40"/><div className="photo-placeholder h-40"/>
              <div className="photo-placeholder h-40"/><div className="photo-placeholder h-40"/>
            </div>
            <p className="pt-4 text-center text-xs font-bold tracking-[.3em] text-stone-500">CAPTURE YOUR LITTLE MOMENTS</p>
          </div>
        </div>
        <div className="absolute -bottom-7 -right-5 -rotate-6 rounded-xl bg-white px-5 py-3 text-sm font-semibold shadow-lg">a day to remember ✿</div>
      </div>
    </section>
    <section id="about" className="border-t border-stone-200/70 bg-white/50 px-6 py-14 text-center"><p className="text-xs font-bold tracking-[.3em] text-rose">A LITTLE SPACE FOR YOU</p><h2 className="mt-3 text-3xl font-bold">Every moment deserves a frame.</h2><p className="mx-auto mt-3 max-w-lg leading-7 text-stone-500">Step into the studio, choose your style, and create a photo strip that feels like you. Your saved creations stay in your private cloud gallery.</p><div className="mt-7 flex justify-center gap-3"><Link href="/login" className="rounded-full bg-ink px-6 py-3 text-sm font-bold text-white">Create free account</Link><Link href="/gallery" className="rounded-full border border-stone-200 bg-white px-6 py-3 text-sm font-bold">My Gallery</Link><Link href="/community" className="rounded-full border border-stone-200 bg-white px-6 py-3 text-sm font-bold">Community</Link><Link href="/events" className="rounded-full border border-stone-200 bg-white px-6 py-3 text-sm font-bold">Events</Link></div></section>
    <footer className="py-7 text-center text-xs text-stone-400">© 2026 CLICKME. Free forever for the core experience.</footer>
  </main>;
}
