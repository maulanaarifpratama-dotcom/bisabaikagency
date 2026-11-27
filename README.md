# Bisabaik Agency (pulau 3D)

Portfolio agency sebagai game three.js: 12 distrik layanan + Markas (kontak). Domain target: `agency.bisabaik.or.id` (diatur pemilik saat deploy Vercel).

- Stack: Vite + three.js 0.170 (bloom, shadow map), JS murni, font self-host (Bricolage Grotesque, Geist Mono). Statis.
- Jalankan: `npm i && npm run dev` (port 5190). Build: `npm run build`.
- Konten: semua di `src/data.js`. Angka hanya dari dashboard, postingan publik, atau registry studio. Tanda "(klaim)" = belum ada screenshot.
- Brand: palet dari logo @bisabaikagency (navy, cyan, oranye) di `src/style.css` dan `src/world.js`. Mark logo `public/img/logo-mark.png` diambil dari foto profil IG (225px); ganti dengan file asli bila ada.
- SEO: JSON-LD Organization/WebSite/OfferCatalog, OG `public/og.jpg`, `robots.txt`, `sitemap.xml`, `llms.txt`; isi "Versi cepat" di-prerender ke HTML saat build (`vite.config.js`).
- Game: quest + XP, panah misi, lompat (Spasi), debu lari, toast, kembang api saat tuntas, koin, minimap, joystick HP, suara opsional.
- Performa: bloom dan bayangan diturunkan di perangkat lemah, render berhenti saat tab tersembunyi, video hanya dimuat saat ditekan.
