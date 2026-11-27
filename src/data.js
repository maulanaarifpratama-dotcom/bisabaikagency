// Semua angka di sini berasal dari dashboard platform, postingan publik, atau registry studio sendiri.
// Tanda "(klaim)" berarti belum ada screenshot pendukung. Terakhir diverifikasi: 27 Nov 2026.

export const CONTACT = {
  wa: "https://wa.me/6287883799175?text=Halo%20Bisabaik%20Agency%2C%20saya%20mau%20diskusi%20proyek",
  ig: "https://www.instagram.com/arifpratamadigital/",
  email: "mailto:info@bisabaik.or.id?subject=Brief%20proyek%20Bisabaik%20Agency",
};

const S = (n) => `/img/sites/site-${n}.webp`;
const A = (n) => `/img/ads/${n}.webp`;

export const DISTRICTS = [
  {
    id: "ads",
    name: "Menara Ads",
    tag: "Iklan berbayar",
    kind: "tower",
    blurb: "Meta, Google, TikTok, Shopee, Tokopedia. Diukur sampai ke rupiah yang kembali.",
    blocks: [
      { t: "stats", items: [["Rp16,8 M", "belanja iklan yang terbaca langsung di 14 dashboard"], ["22,3x", "ROAS Tokopedia TopAds, Rp562,7 jt dari Rp25,3 jt"], ["11,4x", "blended marketplace: Rp3,22 M dari Rp281,8 jt"], ["10,4x", "Shopee, 5 SKU, Rp257 jt jadi Rp2,66 M"]] },
      { t: "text", text: "Saya membangun struktur akun, kreatif, dan pelaporan dalam satu alur. Keputusan diambil dari pendapatan per produk, bukan dari klik atau engagement." },
      { t: "gallery", items: [
        { src: A("tokopedia-topads-act"), cap: "Tokopedia TopAds, 22,3x ROAS" },
        { src: A("shopee-ads-musclefirst"), cap: "Shopee Ads, Muscle First" },
        { src: A("google-ads-act-sem-youtube-gdn"), cap: "Google Ads: SEM, YouTube, GDN. 284 jt impresi, 3,02 jt klik" },
        { src: A("meta-act-business-manager"), cap: "Meta Business Manager, 7 akun iklan" },
        { src: A("tiktok-76-campaigns"), cap: "TikTok Ads, 76 kampanye" },
        { src: A("google-ads-littlechamp"), cap: "Google Ads LittleChamp" },
        { src: A("google-ads-wellspaces"), cap: "Google Ads Wellspaces" },
        { src: A("wellspaces-keyword-structure"), cap: "Struktur keyword Wellspaces" },
        { src: A("linkedin-act-campaign-manager"), cap: "LinkedIn Campaign Manager" },
      ] },
    ],
  },
  {
    id: "plan",
    name: "Perpustakaan Content Plan",
    tag: "Content plan",
    kind: "library",
    blurb: "Lima keluarga konten dan sepuluh langkah produksi dari brief sampai metrik.",
    blocks: [
      { t: "text", text: "Content plan bukan daftar ide. Tiap seri punya tujuan, format, dan cara ukur. Yang tidak jalan dihentikan, yang jalan digandakan." },
      { t: "families", items: [
        ["Grant dan proposal", "Bedah proposal, cek kecocokan hibah, manajemen hibah."],
        ["Karier NGO dan bahasa funder", "Peta karier dan cara menulis ke program officer."],
        ["Lab alur kerja AI", "Apa yang boleh dan tidak boleh diberikan ke AI."],
        ["Keberlanjutan", "Unit ekonomi, model pendanaan, mitos atau fakta hukum yayasan."],
        ["Donor dan etika", "Relasi donor dan etika dokumentasi."],
      ] },
      { t: "steps", title: "Jalur produksi", items: ["Brief", "Hook", "Naskah", "Suara", "Bangun", "QA per frame", "Render", "Caption", "Tayang", "Catat metrik"] },
      { t: "stats", items: [["1.809", "tayangan Short terbaik per 8 Nov 2026"], ["10 dari 10", "video teratas berupa pertanyaan berangka"]] },
    ],
  },
  {
    id: "calendar",
    name: "Taman Kalender",
    tag: "Content calendar",
    kind: "garden",
    blurb: "Jadwal tayang nyata: apa yang rilis, kapan, berapa banyak.",
    blocks: [
      { t: "text", text: "Kalender saya dibaca dari belakang juga. Setiap batch dicatat, ditinjau, lalu arahnya diubah kalau datanya bilang begitu." },
      { t: "timeline", items: [
        ["30 Okt 2026", "Lima explainer Remotion: donasi, donor, hibah, zakat", 5],
        ["4 Nov 2026", "Sepuluh video edukasi singkat untuk NGO", 10],
        ["6 Nov 2026", "Empat serial animasi dimulai dalam sehari, dari stickman sampai anime", 30],
        ["7 Nov 2026", "Dua musim lanjutan serial anime", 26],
        ["11 sampai 13 Nov 2026", "Tutorial singkat proposal, funder, dan AI ke IG, YouTube, Facebook", 25],
      ] },
      { t: "text", text: "Pelajaran terukur: serial anime dihentikan setelah tiga musim, lalu fokus pindah ke tutorial berbasis pertanyaan." },
    ],
  },
  {
    id: "poster",
    name: "Galeri Poster",
    tag: "Poster digital",
    kind: "gallery",
    blurb: "Sampul produk, pack shot, dan kreatif iklan yang dipakai di marketplace.",
    blocks: [
      { t: "text", text: "Visual yang dipakai untuk menjual: sampul listing Etsy, kreatif kampanye, dan pack shot brand. Dibuat dengan Canva, desain manual, dan alat AI." },
      { t: "gallery", items: [
        { src: "/img/shop/nonprofit-operations-os-bundle.webp", cap: "Sampul Operations OS Bundle" },
        { src: "/img/shop/grant-opportunity-tracker.webp", cap: "Sampul Grant Opportunity Tracker" },
        { src: "/img/shop/nonprofit-treasurer-spreadsheet.webp", cap: "Sampul Treasurer Spreadsheet" },
        { src: "/img/shop/fundraising-idea-finder.webp", cap: "Sampul Fundraising Idea Finder" },
        { src: "/img/shop/giving-tuesday-planner.webp", cap: "Sampul Giving Tuesday Planner" },
        { src: "/img/shop/church-treasurer-spreadsheet.webp", cap: "Sampul Church Treasurer" },
        { src: "/img/brands/halalpro-creaspark.webp", cap: "Pack shot CreaSpark, Halal Pro" },
        { src: "/img/brands/mf-whey.webp", cap: "Muscle First Pro Whey" },
        { src: A("meta-cpas-creative-variants"), cap: "Varian kreatif Meta CPAS" },
      ] },
    ],
  },
  {
    id: "video",
    name: "Studio Video",
    tag: "Video, motion, tutorial",
    kind: "studio",
    blurb: "Explainer 3D dari kode, serial animasi, tutorial. Bisa diputar langsung.",
    blocks: [
      { t: "text", text: "Dibangun dengan Remotion dan three.js: potongan 3D, suara bahasa Indonesia, caption per kata. Klaim hukum dicek ke teks regulasi sebelum tayang." },
      { t: "clips", items: [
        { src: "/video/donasi-mengalir.mp4", poster: "/video/donasi-mengalir.jpg", title: "Ke mana Rp100.000 donasi mengalir?", note: "Explainer 3D, 45 dtk", url: "https://www.instagram.com/reel/DfHY7WAK6Xm/" },
        { src: "/video/donatur-bocor.mp4", poster: "/video/donatur-bocor.jpg", title: "Kenapa donatur diam-diam pergi", note: "Explainer 3D, 45 dtk", url: "https://www.instagram.com/reel/DfHpdNcqqNZ/" },
        { src: "/video/relawan-ke-12.mp4", poster: "/video/relawan-ke-12.jpg", title: "Relawan ke-12, Bagian 1", note: "Horor-komedi NGO, stickman, 47 dtk", url: "https://www.youtube.com/shorts/sSm7BRHjbmI" },
        { src: "/video/mitos-gaji.mp4", poster: "/video/mitos-gaji.jpg", title: "Mitos atau Fakta: pengurus yayasan boleh digaji?", note: "Gaya anime, 42 dtk", url: "https://www.youtube.com/shorts/IQrs8Es22CQ" },
        { src: "/video/email-program-officer.mp4", poster: "/video/email-program-officer.jpg", title: "Email ke Program Officer: tiga kalimat cukup", note: "Tutorial, 41 dtk", url: "https://www.youtube.com/shorts/ERQgDrcajCg" },
        { src: "/video/ai-notulen.mp4", poster: "/video/ai-notulen.jpg", title: "Notulen pakai AI: 4 langkah aman", note: "Demo alur kerja, 50 dtk", url: "https://www.youtube.com/shorts/2V9FeVkJlqs" },
        { src: "/video/fit-check.mp4", poster: "/video/fit-check.jpg", title: "Cek 5 hal sebelum menulis proposal hibah", note: "Explainer, 40 dtk", url: "https://www.youtube.com/shorts/rPbt_c_iXSo" },
      ] },
      { t: "links", items: [["Channel YouTube Impactory", "https://www.youtube.com/@impactoryindonesia"], ["Instagram @impactoryindonesia", "https://www.instagram.com/impactoryindonesia/"], ["Reel monolog @bisabaik.or.id", "https://www.instagram.com/bisabaik.or.id/"]] },
    ],
  },
  {
    id: "ugc",
    name: "Booth UGC dan Affiliate",
    tag: "UGC dan affiliate",
    kind: "booth",
    blurb: "Video produk dari akun sendiri dan kreatif UGC yang dihitung per produk.",
    blocks: [
      { t: "stats", items: [["48,8 rb", "pengikut @diskonhebat di TikTok (dicek 5 Nov 2026)"], ["8,07x sampai 13,56x", "ROAS kreatif UGC per produk di Meta CPAS"], ["668", "caption ditulis ulang dan dicocokkan ke produk Shopee untuk republish"]] },
      { t: "text", text: "Satu video FogX Lens Cleaner (Agustus 2025) meraih 251 suka, 41 simpan, 6 bagikan. Format UGC dan influencer dipetakan sampai ROAS tiap produk Muscle First." },
      { t: "gallery", items: [
        { src: A("meta-ugc-creatives-roas"), cap: "Kreatif UGC dan ROAS per produk" },
        { src: A("cpas-shopee-halalpro-musclefirst"), cap: "CPAS Shopee: Halal Pro dan Muscle First" },
      ] },
      { t: "links", items: [["Video FogX di TikTok", "https://www.tiktok.com/@diskonhebat/video/7537361426411719943"], ["@diskonhebat", "https://www.tiktok.com/@diskonhebat"]] },
    ],
  },
  {
    id: "commerce",
    name: "Pelabuhan E-commerce",
    tag: "Manajemen e-commerce",
    kind: "port",
    blurb: "Marketplace Indonesia dan toko digital global: dari listing sampai laporan.",
    blocks: [
      { t: "stats", items: [["Rp4 M jadi Rp12 M", "omzet bulanan Muscle First dalam 9 bulan (klaim)"], ["72", "produk digital di Etsy, Gumroad, Lynk.id"], ["114 ke 570", "kunjungan Etsy per 30 hari, kurang dari 3 minggu, Okt 2026 (klaim)"]] },
      { t: "text", text: "Saya mengurus toko dari ujung ke ujung: workbook, listing dengan kata kunci dari pencarian pembeli, mockup, harga dolar, promo, iklan, dan laporan. Pasar dalam negeri lewat Shopee, Tokopedia, TikTok Shop." },
      { t: "gallery", items: [
        { src: "/img/brands/mf-whey.webp", cap: "Muscle First Pro Whey" },
        { src: "/img/brands/mf-isolate.webp", cap: "Muscle First Pro Isolate" },
        { src: "/img/brands/mf-gainer.webp", cap: "Muscle First Pro Gainer" },
        { src: "/img/brands/mf-creatine.webp", cap: "Muscle First Pro Creatine" },
        { src: S("halalpro"), cap: "Etalase Halal Pro" },
        { src: S("pasarbaik"), cap: "PasarBaik.com, marketplace produk berdampak" },
      ] },
      { t: "links", items: [["Toko Etsy Impactory", "https://www.etsy.com/shop/impactory"], ["tools.impactory.id", "https://tools.impactory.id"], ["Gumroad", "https://impactory.gumroad.com"]] },
    ],
  },
  {
    id: "web",
    name: "Bengkel Website",
    tag: "Website development",
    kind: "workshop",
    blurb: "Dua belas situs hidup: platform, brand, klinik, travel, buket.",
    blocks: [
      { t: "text", text: "Situs statis cepat, bisa ditemukan di pencarian, dan ujungnya selalu ke tindakan: WhatsApp, form, atau checkout." },
      { t: "sites", items: [
        ["Impactory.id", "Ruang kerja AI untuk NGO dan CSR", S("impactory"), "https://impactory.id"],
        ["BisaBaik.or.id", "Platform donasi akar rumput", S("bisabaik"), "https://www.bisabaik.or.id"],
        ["PasarBaik.com", "Marketplace produk berdampak", S("pasarbaik"), "https://pasarbaik.com"],
        ["Halal Pro", "Suplemen fitnes halal", S("halalpro"), "https://www.halalpro.id"],
        ["LittleChamp", "Daycare premium, Jakarta Selatan", S("littlechamp"), "https://littlechamp.id"],
        ["tools.impactory.id", "Etalase 72 produk, 186 halaman EN dan ID", S("tools"), "https://tools.impactory.id"],
        ["Palestina.id", "Pameran dan merchandise", S("palestina"), "https://www.palestina.id"],
        ["Immersia", "Advisory dampak strategis", S("immersia"), "https://immersia.id"],
        ["RF Dental Care", "Klinik gigi dua cabang", S("rfdentalcare"), "https://rfdentalcare.netlify.app"],
        ["drg. Andri Kusbandi", "Praktik dokter gigi, Ciseeng", S("drandri"), "https://drgandrikusbandi.netlify.app"],
        ["Faeyza Bouquet", "Buket dan hadiah, Bogor", S("faeyza"), "https://faeyzabouquet.netlify.app"],
        ["Isra Amanah", "Umrah dan haji, Banggai", S("isra"), "https://www.israamanahtravel.com"],
      ] },
    ],
  },
  {
    id: "system",
    name: "Lab Sistem",
    tag: "System development",
    kind: "lab",
    blurb: "Produk perangkat lunak yang saya bangun dan jalankan sendiri.",
    blocks: [
      { t: "text", text: "Impactory adalah SaaS AI untuk NGO dan CSR: pipeline hibah, penulis proposal AI, CRM donor, dan pembuat logframe. Dibangun mandiri dan sudah berjalan di produksi." },
      { t: "chips", items: ["Supabase", "Azure OpenAI", "pgvector", "RAG", "Astro", "Remotion", "three.js", "Vercel"] },
      { t: "stats", items: [["68 dari 101", "shortlist Google Cloud Gen AI Hackathon APAC, dari 1.500+ peserta"], ["Top 20", "APINDO UMKM, bersama Impactory"]] },
      { t: "gallery", items: [
        { src: S("impactory"), cap: "Impactory.id" },
        { src: S("tools"), cap: "tools.impactory.id" },
      ] },
      { t: "links", items: [["Buka Impactory", "https://impactory.id"], ["Aplikasi Halal Pro Gym", "https://halalprogym.vercel.app"]] },
    ],
  },
  {
    id: "ai",
    name: "Observatorium AI",
    tag: "AI dan otomasi",
    kind: "observatory",
    blurb: "AI yang dipasang di alur kerja nyata, bukan di slide.",
    blocks: [
      { t: "text", text: "AI saya pakai di tempat yang terukur: produksi video, penulisan caption massal, asisten pendaftaran 24 jam, dan RAG di atas dokumen milik tiap organisasi." },
      { t: "steps", title: "Yang berjalan hari ini", items: ["Produksi video lewat kode", "Caption massal dan pencocokan produk", "Asisten pendaftaran 24 jam", "Penulis proposal dengan RAG", "Notulen dengan aturan aman"] },
      { t: "text", text: "Aturan tetap: yang diberikan ke AI dan yang tidak pernah diberikan ditulis tegas sebelum alur dibangun." },
    ],
  },
  {
    id: "brands",
    name: "Dermaga Brand",
    tag: "Brand dan klien",
    kind: "harbor",
    blurb: "Brand yang pernah dan sedang saya tangani.",
    blocks: [
      { t: "brands", items: [
        ["Halal Pro", "Suplemen dan gym halal"],
        ["LittleChamp", "Daycare premium"],
        ["Bisa Baik Bersama", "Program kemanusiaan"],
        ["Impactory", "SaaS dan produk digital"],
        ["Muscle First", "Suplemen, TikTok Shop"],
        ["ACT Foundation", "Penggalangan dana skala nasional"],
        ["Palestina.id", "Merchandise solidaritas"],
        ["PasarBaik", "Marketplace berdampak"],
        ["Wellspaces", "Iklan Google dan keyword"],
        ["Isra Amanah", "Travel umrah dan haji"],
      ] },
      { t: "timeline", items: [
        ["Okt 2026", "LittleChamp Daycare terpilih satu dari 14 UMKM Program Siap Pendanaan InnoFund (Instellar Impact x YBI). Terpilih, belum pencairan.", 0],
        ["Jan 2026", "Bisa Baik Bersama beraudiensi dengan Menteri Perdagangan Dr. Budi Santoso, M.Si.", 0],
        ["2023", "Diundang ke TikTok Summit Indonesia atas lima produk TikTok Shop terlaris Muscle First.", 0],
        ["2019", "Google Ad Grant USD 10.000 untuk PPPA Daarul Qur'an.", 0],
        ["2016", "Karyawan Terbaik Tahun Ini, ACT Foundation.", 0],
      ] },
    ],
  },
];

export const HQ = {
  id: "hq",
  name: "Markas Bisabaik",
  tag: "Mulai proyek",
  blurb: "Ceritakan target Anda. Balasan lewat WhatsApp.",
};
