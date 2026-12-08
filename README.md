# CLICKME — Stage 7: Production Readiness for Vercel

Stage 7 melanjutkan Stage 6 dengan fokus kesiapan deployment di **Vercel**. Prinsip **fitur inti gratis untuk semua pengguna** tetap dipertahankan. Tidak ada paket premium, subscription, billing, atau payment gateway. Tahap ini menambahkan halaman error/404/loading, endpoint health check, security headers, konfigurasi Vercel, dan pembatasan hak update laporan admin pada level database.

## Stack
- Next.js 15 App Router + React 19 + TypeScript
- Tailwind CSS
- Supabase Auth, PostgreSQL, Storage, Row Level Security (RLS)

## Persyaratan
- Node.js 20.9 atau lebih baru
- Project Supabase Free (atau project Supabase lain)
- Akun hosting dengan free tier yang sesuai ketentuan provider
- HTTPS saat deployment (kamera browser membutuhkan HTTPS atau localhost)

## Instalasi
1. Extract ZIP.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local`.
4. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari Supabase Project Settings → API.
5. Di Supabase SQL Editor, jalankan berurutan:
   - `supabase/schema.sql` (Stage 4)
   - `supabase/stage-5-community.sql` (Stage 5)
   - `supabase/stage-6-free-forever.sql` (Stage 6)
   - `supabase/stage-7-production.sql` (Stage 7)
6. Pastikan Email Auth aktif di Supabase Authentication.
7. Jalankan `npm run dev`, lalu buka `http://localhost:3000`.

## Fitur yang tersedia
- `/`: halaman utama dengan penanda Free Forever.
- `/studio`: photobooth, kamera, filter, dan pembuatan photo strip (fitur dari tahap sebelumnya).
- `/gallery`: cloud gallery pribadi, hapus foto, download, dan pengaturan visibility private/public/unlisted.
- `/community`: foto publik, like, komentar, dan laporan konten.
- `/events`: membuat event dan bergabung memakai kode undangan.
- `/events/[id]`: event photo wall dan guestbook untuk anggota.
- `/admin`: dashboard moderasi laporan; hanya administrator yang sudah terdaftar dapat membukanya.
- `/api/health`: pemeriksaan status aplikasi dan apakah variabel Supabase tersedia (tidak mengungkap nilainya).
- Halaman error, loading, dan 404 untuk pengalaman yang lebih jelas saat terjadi kendala.

## Mengaktifkan akun admin
1. Buat akun CLICKME melalui halaman Login.
2. Di Supabase Dashboard → Authentication → Users, salin UUID akun tersebut.
3. Buka SQL Editor dan jalankan perintah berikut dengan UUID akun sendiri:

```sql
insert into public.clickme_admins (user_id)
values ('YOUR-AUTH-USER-UUID')
on conflict (user_id) do nothing;
```

4. Login dengan akun tersebut lalu buka `/admin`. Jangan memberikan role admin kepada akun yang tidak dipercaya. Tabel `clickme_admins` tidak dapat dibaca atau diubah oleh client biasa.

## Prinsip gratis & batasan realistis
- Tidak ada fitur inti yang dikunci berdasarkan status pembayaran.
- Tidak ada Stripe, payment gateway, billing, atau langganan berbayar yang diperlukan.
- Pengolahan kamera, filter, dan susunan foto berjalan di browser. Fitur ini tidak membutuhkan AI API berbayar.
- AI generatif/background removal berbasis cloud tidak dijanjikan pada tahap ini karena umumnya memerlukan layanan komputasi/API dan dapat memiliki biaya. Fitur tersebut tidak akan dipanggil diam-diam atau membutuhkan kartu pembayaran.
- Supabase, Vercel, dan penyedia lain memiliki batas kuota, kebijakan, dan perubahan free tier masing-masing. Penyimpanan foto dan trafik tidak tanpa batas. Periksa kuota provider secara berkala.
- Jika kuota gratis habis, aplikasi dapat membatasi upload atau membutuhkan waktu sampai kuota pulih; jangan mengaktifkan billing otomatis tanpa persetujuan pemilik project.

## Keamanan
- Jangan pernah memasukkan Supabase service-role key ke environment variable `NEXT_PUBLIC_*` atau frontend.
- Bucket foto tetap private; akses publik mengikuti metadata visibility dan RLS.
- Admin ditentukan melalui tabel `clickme_admins` dan fungsi `is_clickme_admin()` yang memeriksa sesi Supabase.
- Admin dapat membaca laporan dan memperbarui status laporan. Tahap ini belum menghapus foto/komentar otomatis; tindakan moderasi konten harus dilakukan secara terpisah setelah pemeriksaan.
- Lakukan pengujian RLS menggunakan akun biasa dan akun admin sebelum dipublikasikan.

## Deployment Vercel (direkomendasikan)

### A. Siapkan repository
1. Buat repository GitHub baru.
2. Upload/push seluruh isi folder project (`package.json`, `app/`, `components/`, `lib/`, `supabase/`, dan file konfigurasi) ke root repository.
3. Pastikan `.env.local` tidak ikut di-commit. File tersebut sudah dikecualikan oleh `.gitignore`.

### B. Import ke Vercel
1. Login ke Vercel dan pilih **Add New → Project**.
2. Import repository GitHub CLICKME.
3. Framework Preset harus terdeteksi sebagai **Next.js**. Root Directory biarkan `./` jika `package.json` berada di root repository.
4. Pada **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL dari Supabase → Project Settings → API.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = publishable/anon key dari Supabase → Project Settings → API.
5. Tambahkan variabel untuk Production, Preview, dan Development sesuai kebutuhan. Jangan masukkan `service_role` key ke variabel `NEXT_PUBLIC_*`.
6. Pilih **Deploy**. Vercel menggunakan `npm install` dan `npm run build`.

### C. Hubungkan Supabase Auth
1. Setelah deployment berhasil, salin domain production Vercel, misalnya `https://nama-project.vercel.app`.
2. Buka Supabase → Authentication → URL Configuration.
3. Set **Site URL** ke domain production tersebut.
4. Tambahkan Redirect URL `https://nama-project.vercel.app/auth/callback`.
5. Jika memakai Preview Deployments, tambahkan URL preview yang memang akan digunakan. Hindari wildcard redirect yang terlalu luas.
6. Jalankan semua migration SQL secara berurutan sebelum mencoba Community, Events, dan Admin.

### D. Verifikasi deployment
- Buka `https://nama-project.vercel.app/api/health`. Respons harus menunjukkan `status: "ok"` dan `supabaseConfigured: true`.
- Coba daftar/login, buka Studio, simpan foto, periksa Gallery, Community, dan Events.
- Uji `/admin` menggunakan akun biasa (harus ditolak) dan akun admin (harus dapat membuka dashboard).
- Periksa Vercel → Deployments → Build Logs jika build gagal.
- Setiap perubahan environment variable memerlukan redeploy agar masuk ke deployment baru.

### E. Batas gratis
Vercel Hobby dan Supabase Free memiliki batas penggunaan serta ketentuan masing-masing. Pastikan penggunaan sesuai ketentuan akun, pantau kuota, dan jangan mengaktifkan layanan berbayar/automatic upgrade tanpa persetujuan pemilik project. Tidak ada jaminan penyimpanan atau bandwidth tanpa batas.

## Pemeriksaan
Jalankan `npm run typecheck` untuk pemeriksaan TypeScript dan `npm run build` untuk production build. `npm run check` menjalankan keduanya berurutan. Uji akses admin menggunakan dua akun: akun biasa harus ditolak di `/admin`, akun yang terdaftar pada `clickme_admins` dapat melihat laporan. Uji pula bahwa foto private tidak muncul pada Community dan anggota event tidak dapat membuka event yang tidak diikutinya.

## Catatan tahap ini
- ZIP ini menyiapkan source code; seluruh database migration tetap harus dijalankan di Supabase sebelum fitur aktif.
- Endpoint `/api/health` hanya memeriksa keberadaan konfigurasi, bukan menguji koneksi database secara penuh.
- Build production wajib diverifikasi melalui Vercel Build Logs sebelum aplikasi diumumkan siap digunakan.
- AI enhancement/background removal berbasis cloud belum disertakan.
- Admin dashboard mengelola status laporan; belum menyediakan sistem banding, audit log, atau penghapusan konten otomatis.
- Gratis berarti tidak ada biaya yang diwajibkan oleh aplikasi CLICKME, bukan jaminan seluruh provider pihak ketiga selalu gratis atau kapasitas tidak terbatas.
