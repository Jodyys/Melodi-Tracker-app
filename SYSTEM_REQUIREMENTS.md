# ⚙️ SYSTEM_REQUIREMENTS.md – Melodi

Dokumen ini mendefinisikan seluruh spesifikasi kebutuhan sistem untuk menjalankan, mengembangkan, dan menerapkan aplikasi **Melodi**.

---

## 🖥️ 1. Kebutuhan Perangkat Keras (Hardware Requirements)

### A. Lingkungan Pengembangan & Server (Host)
| Spesifikasi | Rekomendasi Minimum | Rekomendasi Ideal (Optimal) |
| :--- | :--- | :--- |
| **Processor (CPU)** | Dual-Core 2.0 GHz (x86_64 / ARM64) | Quad-Core 2.5 GHz ke atas (Intel i5/i7/Ryzen / Apple Silicon M1-M3) |
| **Memori (RAM)** | 4 GB RAM | 8 GB – 16 GB RAM (mempercepat build Next.js) |
| **Penyimpanan (Storage)** | 2 GB ruang kosong | 5 GB SSD ruang kosong |
| **Arsitektur** | 64-bit | 64-bit |

### B. Lingkungan Klien Pengguna (Client Device / User)
| Perangkat | Sistem Operasi | Peramban (Browser) |
| :--- | :--- | :--- |
| **Smartphone (Android)** | Android 9.0 (Pie) ke atas | Chrome 90+, Samsung Internet, Firefox Mobile |
| **Smartphone (iOS)** | iOS 14.0 ke atas | Safari 14+, Chrome for iOS |
| **Desktop / Laptop** | Windows 10/11, macOS 11+, Linux Ubuntu 20.04+ | Chrome, Edge, Firefox, Safari (versi evergreen) |

---

## 📦 2. Kebutuhan Perangkat Lunak (Software & Runtime)

| Perangkat Lunak | Versi yang Didukung | Keterangan |
| :--- | :--- | :--- |
| **Node.js** | `>= 18.17.0` | Direkomendasikan versi **20.x LTS** (Iron) atau **22.x LTS** |
| **NPM** | `>= 9.x` | Bawaan instalasi Node.js (alternatif: `pnpm >= 8.x` atau `yarn >= 1.22`) |
| **Git** | `>= 2.30.0` | Untuk *version control* dan deployment CI/CD |
| **Cloudflared CLI** | `>= 2024.1.0` | Opsional untuk membuat quick tunnel ke HP (`npx cloudflared`) |

---

## 🌐 3. Kebutuhan Jaringan & Port (Network & Ports)

| Port / Protokol | Default Port | Deskripsi |
| :--- | :--- | :--- |
| **HTTP (Dev Server)** | `3000` | Port default Next.js (`http://localhost:3000`) |
| **HTTP (Alternative)** | `3001` - `3010` | Port otomatis jika port 3000 sedang terpakai |
| **HTTPS (Tunnel)** | `443` | Koneksi aman keluar untuk Cloudflare Quick Tunnel |
| **WebSocket (WSS)** | `443` | Koneksi real-time Supabase Realtime channel |

> [!NOTE]
> Aplikasi mendukung operasional **offline** di mode lokal (data tersimpan di browser `localStorage` dan file disk `.melodi-local-db.json`). Koneksi internet diperlukan hanya untuk Cloudflare tunnel (akses dari HP), Supabase sync (jika diaktifkan), atau instalasi paket npm.

---

## 📚 4. Dependensi Utama Proyek (Key Dependencies)

Berikut adalah daftar library utama yang digunakan pada `package.json`:

```json
{
  "dependencies": {
    "next": "^14.2.15",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "@supabase/supabase-js": "^2.45.6",
    "@supabase/ssr": "^0.5.1",
    "react-hook-form": "^7.53.0",
    "zod": "^3.23.8",
    "@hookform/resolvers": "^3.9.0",
    "lucide-react": "^0.453.0",
    "recharts": "^2.13.0",
    "date-fns": "^3.6.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.5.4"
  },
  "devDependencies": {
    "typescript": "^5.6.3",
    "tailwindcss": "^3.4.14",
    "postcss": "^8.4.47",
    "autoprefixer": "^10.4.20",
    "@types/node": "^20.16.11",
    "@types/react": "^18.3.11",
    "@types/react-dom": "^18.3.0"
  }
}
```

---

## 🔑 5. Variabel Lingkungan (Environment Variables)

Aplikasi memiliki dua mode operasi:

### Mode 1: Local Offline / Dual Engine (Default)
Tidak memerlukan variabel lingkungan eksternal. Aplikasi langsung berjalan dengan fallback data store internal:
```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Mode 2: Full Cloud Supabase Production
Tambahkan variabel berikut pada file `.env.local`:
```env
# URL Instance Supabase
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-id>.supabase.co

# Anon Public Key (Aman digunakan pada client-side browser)
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...

# Base Domain Aplikasi
NEXT_PUBLIC_APP_URL=https://melodi.yourdomain.com
```

---

## 📋 6. Matriks Kompatibilitas Fitur

| Fitur | Desktop (Chrome/Safari) | Mobile Phone (iOS/Android) | Mode Offline |
| :--- | :---: | :---: | :---: |
| Dashboard Finansial | ✅ Penuh | ✅ Responsif | ✅ Ya |
| Catat Transaksi Baru | ✅ Penuh | ✅ Responsif | ✅ Ya |
| Catat Kilat AI & Struk OCR | ✅ Penuh | ✅ Kamera/Upload | ✅ Parsing Regex Lokal |
| Kelola Kategori & Maskot | ✅ Penuh | ✅ Grid Touch-Friendly | ✅ Ya |
| Limit Budgeting & Alert | ✅ Penuh | ✅ Responsif | ✅ Ya |
| Celengan Impian | ✅ Penuh | ✅ Responsif | ✅ Ya |
| Laporan & Export PDF | ✅ Unduh & Print | ✅ Unduh PDF | ✅ Ya |
| Realtime Sync Antar-HP | ✅ WSS / HTTP Poll | ✅ WSS / HTTP Poll | ✅ Auto Re-sync |

