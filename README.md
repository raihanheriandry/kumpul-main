# KumpulMain — Landing Page

Landing page statis untuk **KumpulMain** (*Tinggal kumpul, langsung main*). Dibangun dengan HTML, CSS, dan Vanilla JavaScript tanpa framework agar ringan, cepat dimuat, dan mudah di-deploy.

## Struktur Folder

```text
kumpulmain-landing/
├── index.html       # Markup halaman utama
├── styles.css       # Styling, animasi ringan, & responsive layout
├── script.js        # Interaksi cuplikan patungan, simulasi booking, & scroll reveal
├── assets/
│   └── court.jpg    # Aset gambar lapangan (terkompresi)
└── .gitignore
```

## Preview Lokal

Buka langsung `index.html` di browser, atau jalankan server statis lokal:

```bash
npx serve .
# atau dengan Python:
python -m http.server 8080
```

## Push ke GitHub

```bash
cd kumpulmain-landing
git init
git add .
git commit -m "Initial commit: KumpulMain landing page"
git branch -M main
git remote add origin https://github.com/<username>/<repo-name>.git
git push -u origin main
```

## Rekomendasi Deploy

1. **Cloudflare Pages** (paling cepat & gratis tanpa batas bandwidth)
   - Hubungkan repo GitHub -> Build command: *(kosongkan)* -> Output directory: `/`
2. **Vercel** (paling praktis jika nanti berencana migrasi ke Next.js)
   - Import repo GitHub -> Framework Preset: `Other` -> klik **Deploy**
3. **GitHub Pages** (tanpa akun tambahan di luar GitHub)
   - Masuk ke **Settings -> Pages -> Deploy from a branch (`main` / `/root`)**
