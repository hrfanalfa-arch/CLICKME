"use client";

import Link from "next/link";
import { Camera, Heart, Sparkles, Images } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { NavControls } from "@/components/NavControls";

export default function Home() {
  const { t } = useLanguage();
  return <main className="min-h-screen overflow-hidden">
    <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
      <Link href="/" className="text-2xl font-black tracking-tight">clickme<span className="text-rose">.</span></Link>
      <div className="flex items-center gap-2"><Link href="/login" className="rounded-full border border-stone-200 bg-white/80 px-4 py-3 text-sm font-semibold">{t("nav.login")}</Link><Link href="/community" className="hidden rounded-full border border-stone-200 bg-white px-4 py-3 text-sm font-semibold sm:inline-flex">{t("nav.community")}</Link><Link href="/events" className="hidden rounded-full border border-stone-200 bg-white px-4 py-3 text-sm font-semibold sm:inline-flex">{t("nav.events")}</Link><span className="hidden rounded-full bg-[#f5e9e3] px-3 py-2 text-xs font-bold text-stone-600 md:inline-flex">FREE FOREVER</span><Link href="/studio" className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-stone-700">{t("nav.studio")}</Link><NavControls /></div>
    </nav>
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-12 md:grid-cols-2 md:pt-20">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-rose/50 bg-white/70 px-4 py-2 text-xs font-semibold tracking-wide text-stone-600"><Sparkles size={14}/> {t("home.tagline")}</span>
        <h1 className="mt-7 max-w-xl text-5xl font-black leading-[1.08] tracking-tight md:text-7xl" dangerouslySetInnerHTML={{ __html: t("home.hero") }} />
        <p className="mt-6 max-w-md text-base leading-8 text-stone-500">{t("home.sub")}</p>
        <div className="mt-8 flex flex-wrap gap-3"><Link href="/login" className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 font-semibold text-white shadow-lg shadow-stone-300/40 transition hover:-translate-y-0.5"> <Camera size={18}/> {t("home.getStarted")}</Link><a href="#about" className="rounded-full border border-stone-300 bg-white/70 px-7 py-4 font-semibold">{t("home.explore")}</a></div>
        <div className="mt-12 flex gap-7 text-sm text-stone-500"><span className="flex items-center gap-2"><Heart size={16} className="text-rose"/> {t("home.madeFor")}</span><span className="flex items-center gap-2"><Images size={16}/> {t("home.photoStrips")}</span></div>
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
    <section id="about" className="border-t border-stone-200/70 bg-white/50 px-6 py-14 text-center"><p className="text-xs font-bold tracking-[.3em] text-rose">{t("home.about")}</p><h2 className="mt-3 text-3xl font-bold">{t("home.aboutTitle")}</h2><p className="mx-auto mt-3 max-w-lg leading-7 text-stone-500">{t("home.aboutSub")}</p><div className="mt-7 flex justify-center gap-3"><Link href="/login" className="rounded-full bg-ink px-6 py-3 text-sm font-bold text-white">{t("home.createAccount")}</Link><Link href="/gallery" className="rounded-full border border-stone-200 bg-white px-6 py-3 text-sm font-bold">{t("nav.gallery")}</Link><Link href="/community" className="rounded-full border border-stone-200 bg-white px-6 py-3 text-sm font-bold">{t("nav.community")}</Link><Link href="/events" className="rounded-full border border-stone-200 bg-white px-6 py-3 text-sm font-bold">{t("nav.events")}</Link></div></section>
    <footer className="py-7 text-center text-xs text-stone-400">{t("home.footer")}</footer>
  </main>;
}
