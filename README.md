# Bisabaik Agency (dunia 3D)

Portofolio agensi digital sebagai game three.js: 11 distrik layanan + Markas (kontak). Domain target: `agency.bisabaik.or.id`.

- Stack: Vite + three.js 0.170, JS murni, font self-host (Bricolage Grotesque, Geist Mono). Statis, deploy Vercel.
- Jalankan: `npm i && npm run dev` (port 5190). Build: `npm run build`.
- Konten: semua di `src/data.js`. Angka hanya dari dashboard, postingan publik, atau registry studio. Tanda "(klaim)" = belum ada screenshot.
- Kontak: `CONTACT` di `src/data.js` (periksa nomor WhatsApp sebelum tayang).
- Aset: `public/img` dan `public/video` (dikompres dari repo arif.impactory.id).
- Aksesibilitas: "Versi cepat" menampilkan seluruh portofolio sebagai halaman biasa; dunia bisa dilompati lewat menu Peta (M); mendukung reduced-motion dan layar sentuh (joystick).
