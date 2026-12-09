export type Lang = "id" | "en";

type Entry = { id: string; en: string };

export const dict: Record<string, Entry> = {
  // Nav
  "nav.login": { id: "Login", en: "Login" },
  "nav.logout": { id: "Keluar", en: "Logout" },
  "nav.community": { id: "Community", en: "Community" },
  "nav.events": { id: "Events", en: "Events" },
  "nav.studio": { id: "Buka Studio", en: "Open Studio" },
  "nav.gallery": { id: "Galeri Saya", en: "My Gallery" },
  "nav.admin": { id: "Admin", en: "Admin" },
  "nav.popular": { id: "Terpopuler", en: "Popular" },
  "nav.home": { id: "Beranda", en: "Home" },

  // Home
  "home.tagline": { id: "GRATIS SELAMANYA · SUDUT KENANGAN KECILMU", en: "FREE FOREVER · YOUR LITTLE MEMORY CORNER" },
  "home.hero": { id: "Abadikan momen <span>kecil</span>mu.", en: "Capture your <span>little</span> moments." },
  "home.sub": {
    id: "Ubah momen biasa menjadi sesuatu yang layak disimpan. Ambil foto lucu, buat photo strip-mu sendiri, dan simpan kenangannya — semua fitur inti gratis.",
    en: "Turn ordinary moments into something worth keeping. Take cute photos, make your own photo strip, and keep the memory close — all core features free to use."
  },
  "home.getStarted": { id: "Mulai", en: "Get started" },
  "home.explore": { id: "Jelajahi CLICKME", en: "Explore CLICKME" },
  "home.madeFor": { id: "Dibuat untuk kenangan", en: "Made for memories" },
  "home.photoStrips": { id: "Photo strip", en: "Photo strips" },
  "home.about": { id: "RUANG KECIL UNTUKMU", en: "A LITTLE SPACE FOR YOU" },
  "home.aboutTitle": { id: "Setiap momen layak dibingkai.", en: "Every moment deserves a frame." },
  "home.aboutSub": {
    id: "Masuk ke studio, pilih gayamu, dan buat photo strip yang terasa seperti dirimu. Karya yang tersimpan tetap ada di galeri cloud pribadimu.",
    en: "Step into the studio, choose your style, and create a photo strip that feels like you. Your saved creations stay in your private cloud gallery."
  },
  "home.createAccount": { id: "Buat akun gratis", en: "Create free account" },
  "home.footer": { id: "© 2026 CLICKME. Gratis selamanya untuk pengalaman inti.", en: "© 2026 CLICKME. Free forever for the core experience." },

  // Gallery
  "gallery.title": { id: "Galeri Saya", en: "My Gallery" },
  "gallery.sub": { id: "Foto yang kamu simpan hanya dapat dilihat oleh akunmu.", en: "Photos you save can only be seen by your account." },
  "gallery.search": { id: "Cari foto…", en: "Search photos…" },
  "gallery.filterAll": { id: "Semua", en: "All" },
  "gallery.loadMore": { id: "Muat lebih banyak", en: "Load more" },
  "gallery.empty": { id: "Belum ada foto tersimpan", en: "No saved photos yet" },
  "gallery.emptySub": { id: "Selesaikan sesi photobooth lalu pilih Save to gallery.", en: "Finish a photobooth session then choose Save to gallery." },
  "gallery.start": { id: "Mulai mengambil", en: "Start capturing" },

  // Community
  "community.title": { id: "Galeri Community", en: "Community Gallery" },
  "community.sub": { id: "Foto yang pemiliknya pilih untuk dibagikan secara publik.", en: "Photos owners chose to share publicly." },
  "community.empty": { id: "Belum ada foto publik", en: "No public photos yet" },
  "community.loadMore": { id: "Muat lebih banyak", en: "Load more" },
  "community.comment": { id: "Tulis komentar…", en: "Write a comment…" },
  "community.popular": { id: "Lihat Terpopuler", en: "See Popular" },
};

export function translate(lang: Lang, key: string): string {
  const entry = dict[key];
  if (!entry) return key;
  return entry[lang];
}
