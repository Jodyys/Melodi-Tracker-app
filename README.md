# 🦫 Melodi – Couple Financial Companion 💖🚀

> **"Two People, One Financial Journey with Capy & Bara."**

Melodi adalah aplikasi manajemen keuangan pasangan modern berbasis web yang mengombinasikan filosofi **Neo-Brutalism pastel** yang ceria dengan maskot kembar **Capy & Bara**. Aplikasi ini dirancang agar pasangan dapat mencatat, mengelola, memantau, dan menganalisis arus kas keuangan bersama maupun per partner secara transparan, aman, dan real-time.

Aplikasi ini dilengkapi dengan **Dual-Engine Architecture**: dapat berjalan secara **100% offline-ready & zero-config** menggunakan local JSON persistence engine (`.melodi-local-db.json`) dengan sinkronisasi lintas perangkat (via Cloudflare tunnel / LAN), serta siap dihubungkan langsung ke **Supabase (PostgreSQL + RLS + Realtime)** untuk skala produksi multi-tenant.

---

## ✨ Fitur Unggulan (Core Features)

### 1. 👫 Ruang Keuangan Berdua (Couple Workspace)
- **Akun Independen**: Setiap partner mendaftarkan akun masing-masing (`/register`, `/login`) dengan kustomisasi stiker maskot Capybara.
- **Undangan Eksklusif**: Partner dapat membuat kode undangan (`/invite`) berbatas waktu (7 hari) yang dapat dibagikan langsung melalui WhatsApp atau disalin.
- **Aturan Ketat Hubungan (Couple Rules)**:
  - Maksimal **2 partner aktif** per ruang bersama.
  - Maksimal **1 ruang bersama aktif** per user.
  - Dukungan keluar ruang bersama (*leave workspace*) dan pembatalan undangan secara aman.

### 2. 💸 Pencatatan Transaksi & Atribusi Payer
- **Created By vs. Paid By**: Setiap transaksi mencatat siapa yang menginput (`created_by`) dan siapa yang membayar/menerima (`paid_by` – Jodi vs Mela).
- **Pemisahan Pengeluaran Partner**: Filter instan untuk melihat total belanja Jodi, total belanja Mela, atau total gabungan berdua.
- **Catat Kilat AI & Scan Struk**: Input transaksi super cepat dengan parser teks pintar (*"Makan siang 45rb bareng Mela"*) atau unggah foto struk belanja untuk deteksi otomatis via OCR parser.

### 3. 🏷️ Kategori Capybara Kustom (Capy Mascots)
- 24 stiker maskot Capybara unik (Capy semangka, Capy Boba, Capy donut, Capy mobil, Capy koki, dll.).
- Pengelolaan kategori penuh: **Tambah Baru**, **Edit**, dan **Hapus** dengan dialog konfirmasi aman.
- Pilihan palet warna badge Neo-Brutalism.

### 4. 🎯 Budgeting Bulanan & Peringatan Ambang Batas
- Limit budget total bulanan serta limit spesifik per kategori (`/budget`).
- Indikator visual progres budget:
  - 🟢 **Aman**: Progres < 80%.
  - 🟡 **Peringatan Capy**: Progres 80% – 99%.
  - 🔴 **Overbudget**: Progres ≥ 100%.

### 5. 🏖️ Celengan Impian Berdua (Dream Planner)
- Perencanaan tabungan bersama (`/savings`) seperti *Liburan ke Bali*, *Dana Nikah*, *Beli Rumah*, atau *Gadget Impian*.
- Quick Top-Up / Penarikan dana langsung dari saldo celengan.

### 6. 📊 Laporan Finansial & Export PDF
- Dashboard visual interaktif (`/dashboard`) dan halaman statistik (`/statistics`).
- Visualisasi grafik perbandingan partner, tren 6 bulan terakhir, dan breakdown kategori.
- Export laporan bulanan ke format **PDF Resmi Melodi** dengan stiker Capy andalan.

---

## 🏗️ Arsitektur Teknologi

| Komponen | Teknologi |
| :--- | :--- |
| **Frontend Framework** | Next.js 14 (App Router), React 18, TypeScript |
| **Styling & UI Design** | Tailwind CSS, Lucide React, Neo-Brutalism Styling (`border-d2-dark`, `shadow-neo`) |
| **State & Workspace** | React Context (`useCoupleWorkspace`), Custom Optimistic Hooks |
| **Form & Validasi** | React Hook Form, Zod Schema Validation |
| **Data Visualization** | Recharts (Responsive Container, Bar, Pie, Area Charts) |
| **Dual Engine Database** | **Local Engine**: File-based `.melodi-local-db.json` via Next.js Route Handlers<br>**Cloud Engine**: Supabase PostgreSQL dengan Row Level Security (RLS) |
| **Realtime Sync** | Supabase `postgres_changes` / BroadcastChannel API fallback |
| **Tunneling / PWA** | Cloudflare Tunnel (`cloudflared`) untuk akses mobile multi-device instan |

---

## 📁 Struktur Direktori Proyek

```text
D2Money/
├── .melodi-local-db.json        # Database lokal aktif (file disk persistence)
├── public/
│   ├── mascots/                   # Koleksi maskot Capybara (welcome, stickers, icons)
│   │   ├── categories/            # 24 stiker transparan kategori Capybara
│   │   └── ...
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── api/local-db/          # Server persistence engine (GET & POST handlers)
│   │   ├── budget/page.tsx        # Halaman Limit & Budgeting
│   │   ├── dashboard/page.tsx     # Dashboard Finansial Utama
│   │   ├── invite/page.tsx        # Undangan & Sambungkan Pasangan
│   │   ├── login/page.tsx         # Halaman Masuk
│   │   ├── register/page.tsx      # Halaman Daftar Akun Baru
│   │   ├── report/page.tsx        # Laporan Bulanan & Export PDF
│   │   ├── savings/page.tsx       # Dream Planner (Celengan Impian)
│   │   ├── settings/page.tsx      # Kelola Profil, Pasangan, & Kategori
│   │   ├── statistics/page.tsx    # Grafik & Analitik Finansial
│   │   ├── transactions/          # Riwayat & Input Transaksi
│   │   └── page.tsx               # Welcome Landing Page Melodi
│   ├── components/
│   │   ├── categories/            # Modal & Komponen Pengelolaan Kategori
│   │   ├── dashboard/             # Widget-widget Dashboard (Cards, Recent Tx, Savings)
│   │   ├── layout/                # AppShell (Sidebar Desktop + Bottom Nav Mobile)
│   │   ├── reports/               # MonthlyReportView & PdfExportPreviewModal
│   │   ├── transactions/          # TransactionForm & Quick Smart Parser
│   │   └── ui/                    # NeoDesignSystem, CategoryIcon, BrandLogo, Mascots
│   ├── hooks/
│   │   ├── useCoupleWorkspace.tsx # Central Workspace Context & Sync Engine
│   │   └── useLanguage.tsx        # Bilingual Switcher (ID / EN)
│   ├── lib/supabase/              # Supabase Client & Configuration Checkers
│   ├── schemas/                   # Zod Validation Schemas
│   ├── services/
│   │   └── melodiService.ts     # Unified Business Logic & Persistence Service
│   ├── types/                     # TypeScript Database & Entity Interfaces
│   └── utils/                     # Format Rupiah (IDR), Helpers, Stiker Mappings
├── supabase/
│   └── migrations/                # Skrip Migrasi SQL (PostgreSQL Tables, RLS, RPC)
├── README.md                      # Dokumentasi Utama
├── SYSTEM_REQUIREMENTS.md         # Kebutuhan Sistem & Dependensi
├── DATABASE_DESIGN.md             # Desain Skema Database & RLS
├── API_DOCUMENTATION.md           # Dokumentasi API & Service Layer
├── DEPLOYMENT.md                  # Panduan Deployment & Cloudflare Tunnel
└── TESTING.md                     # Panduan Pengujian & Skenario Verifikasi
```

---

## 🚀 Panduan Memulai Cepat (Quick Start)

### 1. Prasyarat
- **Node.js**: versi `>= 18.17.0` (disarankan Node.js 20 LTS)
- **Package Manager**: `npm` (atau `pnpm` / `yarn`)

### 2. Instalasi Dependensi
```bash
npm install
```

### 3. Jalankan Aplikasi (Mode Lokal)
```bash
npm run dev
```
Buka browser di: **`http://localhost:3000`**

### 4. Akses dari HP (Mobile Device)
Jalankan Cloudflare Tunnel untuk membuka akses HTTPS aman ke smartphone:
```bash
npx --yes cloudflared tunnel --url http://localhost:3000
```
Salin URL tunnel yang muncul (contoh: `https://xxxx.trycloudflare.com`) ke browser HP Anda.

---

## 🔒 Konfigurasi Supabase (Opsional)
Jika ingin mengaktifkan sinkronisasi cloud Supabase:
1. Buat project baru di [https://supabase.com](https://supabase.com).
2. Salin environment variable dari `.env.example` ke `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   NEXT_PUBLIC_APP_URL=https://your-app-domain.com
   ```
3. Jalankan migrasi SQL yang tersedia di direktori `supabase/migrations/`.

---

## 📄 Lisensi
Dilisensikan di bawah lisensi MIT. Dibuat dengan penuh cinta untuk pasangan di seluruh dunia! 🦫✨
