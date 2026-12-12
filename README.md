# Melodi – Couple Financial Companion

> **"Two People, One Financial Journey with Capy & Bara."**

Melodi adalah aplikasi manajemen keuangan pasangan berbasis web & PWA dengan desain **Neo-Brutalism pastel** dan maskot **Capy & Bara**. Dirancang untuk mencatat, memantau, dan menganalisis keuangan bersama maupun per partner secara transparan dan real-time.

Mendukung **Dual-Engine Architecture**: bisa langsung jalan secara lokal tanpa setup cloud (`.melodi-local-db.json`), atau terhubung ke **Supabase (PostgreSQL + RLS + Realtime)** untuk produksi.

---

## Fitur Utama

- **Couple Workspace**: Akun independen (`/register`, `/login`), undangan pasangan (`/invite`) dengan batas 2 partner aktif per workspace.
- **Transaksi & Atribusi Payer**: Catat `created_by` vs `paid_by`, filter per partner atau gabungan, kalkulasi reimbursement, tampilan kalender bulanan, dan scan struk OCR (`tesseract.js`).
- **Kategori Capybara Kustom**: 24 stiker maskot Capybara, tambah/edit/hapus kategori, serta pilihan warna badge.
- **Budgeting & Tagihan Rutin**: Limit budget bulanan & per kategori (`/budget`) dengan indikator status (Aman, Peringatan, Overbudget) serta pencatatan tagihan rutin.
- **Dream Planner (Celengan Impian)**: Target tabungan bersama (`/savings`) lengkap dengan top-up dan penarikan.
- **Catatan & Pengingat**: Catatan personal/pasangan (`/notes`) dengan alarm pengingat.
- **Statistik & Export**: Grafik perbandingan partner, tren bulanan (`/statistics`), serta export laporan ke **PDF** dan **CSV**.
- **PWA & Android Wrapper**: Dukungan instalasi PWA dan proyek Android WebView + Home Widget di folder `android-app/`.

---

## Tech Stack

| Komponen | Teknologi |
| :--- | :--- |
| **Framework** | Next.js 14 (App Router), React 18, TypeScript |
| **UI & Styling** | Tailwind CSS, Lucide React |
| **Form & Validasi** | React Hook Form, Zod |
| **Chart & Export** | Recharts, jsPDF, jspdf-autotable |
| **OCR Struk** | Tesseract.js |
| **Database** | Local JSON (`.melodi-local-db.json`) / Supabase PostgreSQL + RLS |
| **Mobile** | PWA + Android Wrapper (`android-app/`) |

---

## Struktur Proyek

```text
Melodi-Couple-Tracker/
├── android-app/            # Android WebView wrapper & home screen widget
├── public/                 # Aset statis, ikon PWA, dan maskot Capybara
├── scripts/                # Skrip verifikasi keamanan & RLS
├── src/
│   ├── app/                # Halaman Next.js App Router & API routes
│   │   ├── api/            # Route handlers (auth-guard, local-db)
│   │   ├── budget/         # Limit budget & tagihan rutin
│   │   ├── dashboard/      # Ringkasan finansial utama
│   │   ├── invite/         # Undangan pasangan
│   │   ├── login/          # Masuk akun
│   │   ├── notes/          # Catatan & alarm pengingat
│   │   ├── register/       # Daftar akun baru
│   │   ├── savings/        # Dream Planner (celengan impian)
│   │   ├── settings/       # Profil, pasangan, keamanan, kategori, widget
│   │   ├── statistics/     # Grafik & analitik
│   │   ├── transactions/   # Riwayat, kalender, & input transaksi
│   │   └── widget/         # Tampilan widget ringkas
│   ├── components/         # Komponen UI modular
│   ├── hooks/              # Workspace context & bahasa (ID / EN)
│   ├── lib/supabase/       # Klien Supabase (browser & server)
│   ├── schemas/            # Skema validasi Zod
│   ├── services/           # Business logic & persistence layer
│   ├── types/              # Tipe TypeScript database & entitas
│   └── utils/              # Formatter, analitik, OCR parser, export PDF/CSV
└── supabase/migrations/    # Migrasi SQL (tabel, RLS, RPC)
```

---

## Quick Start

### 1. Prasyarat
- Node.js `>= 18.17.0` (disarankan Node.js 20 LTS)
- npm

### 2. Instalasi & Jalankan (Mode Lokal)
```bash
npm install
npm run dev
```
Buka **`http://localhost:3001`** di browser.

### 3. Script Tersedia
```bash
npm run dev            # Jalankan dev server di port 3001
npm run build          # Build produksi
npm run start          # Jalankan build produksi
npm run lint           # Cek linting
npm run test:security  # Verifikasi skenario & RLS
```

---

## Konfigurasi Supabase (Opsional)

1. Buat project baru di [Supabase](https://supabase.com).
2. Salin `.env.example` menjadi `.env.local` lalu isi variabel berikut:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   NEXT_PUBLIC_APP_URL=https://your-app-domain.com
   ```
3. Jalankan seluruh file SQL di `supabase/migrations/` secara berurutan.

---

## Lisensi

MIT License.
