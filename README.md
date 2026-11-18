# Tallero Auto â€” Frontend Web

Next.js App Router untuk customer, admin, dan mekanik. Data operasional berasal dari backend Express/PostgreSQL pada repository `be-tallero-web`.

## Menjalankan lokal

1. Nyalakan PostgreSQL melalui DBngin.
2. Jalankan backend dari repository `be-tallero-web` dengan `npm run dev`. Backend lokal menggunakan port 5000. Pastikan `DATABASE_URL` dan `TEST_DATABASE_URL` menunjuk database terpisah, `WEB_URL=http://localhost:3000`, dan CORS mengizinkan origin frontend.
3. Dari repository frontend, jalankan `npm ci`, salin `.env.example` ke `.env.local` bila belum ada, kemudian `npm run dev`.
4. Buka http://localhost:3000. API default adalah `http://localhost:5000/api/v1`; dapat diubah dengan `NEXT_PUBLIC_API_URL`. Variabel publik ini dibaca saat build.

Untuk menjalankan build produksi lokal: `npm run build`, lalu `npm start`. Backend tetap dapat berjalan dalam mode development untuk email console lokal.

Database development baru memakai initial migration backend; gunakan `npx prisma migrate deploy` hanya pada database baru yang sesuai petunjuk backend. Jangan menjalankan reset/migrasi pada database lama. Admin awal menggunakan `SEED_ADMIN_*` pada `.env` backend. Seed demo lengkap bersifat opsional, bukan syarat menjalankan frontend. Master data outlet, layanan, dan akun staf dapat dikelola melalui UI admin.

## Alur yang terhubung

- Publik: katalog layanan dan outlet, login, register, verifikasi OTP, lupa/reset password.
- Customer: kendaraan, riwayat/reminder, ketersediaan jadwal, booking, QR check-in, persetujuan tambahan, status pengerjaan, pembayaran, invoice, ulasan dan tip.
- Admin: dashboard/laporan dan ekspor, booking dan tindakan bengkel, outlet/jam operasional/penutupan, layanan/kategori, akun staf, suku cadang dan stok.
- Mekanik: antrean outlet, claim-next, inspeksi, item tambahan, foto dan status siap.
- Semua sesi: notifikasi dan pembaruan Socket.IO, logout, serta ganti password wajib bagi staf baru.

Access token hanya disimpan dalam memori. Refresh token memakai cookie httpOnly backend, request `withCredentials`, dan header `X-Client: web`. Refresh dikoordinasikan antarreques dan tab; role guard tetap dilengkapi otorisasi backend. Browser harus memakai hostname konsisten (`localhost` di frontend dan backend).

## Verifikasi

Jalankan `npm run lint`, `npx tsc --noEmit`, dan `npm run build`. Suite unit/integrasi PostgreSQL berada di repository backend dan dijalankan dengan `npm test`.

Verifikasi browser lokal mencakup login tiga role, register/OTP/reset/ganti password, kendaraan, booking/ketersediaan/QR, pembatalan, master data admin, ekspor XLSX, pemulihan sesi, logout dan tampilan mobile. Rincian hasil dan batasan ada di `be-tallero-web/docs/VERIFICATION_2026-11-18.md`.

Pada pemeriksaan terbaru 18 November 2026, Server Key sandbox diterima dan sesi Snap/halaman checkout berhasil diuji. Client Key masih berformat production; selaraskan dengan sandbox sebelum embed Snap/Core API. Settlement nyata belum diuji. Email lokal memakai driver console; pengiriman Gmail dan push Expo nyata belum diverifikasi. Jangan memasukkan secret backend ke variabel `NEXT_PUBLIC_*`.
