# 🚀 DEPLOYMENT.md – Melodi

Panduan lengkap deployment aplikasi **Melodi** ke lingkungan produksi (Vercel, Supabase, Cloudflare Tunnel, atau VPS/Docker).

---

## 🌐 1. Arsitektur Target Deployment

```mermaid
flowchart TD
    subgraph Clients["Perangkat Pengguna (Klien)"]
        UserA["HP Partner A (Jodi)"]
        UserB["HP Partner B (Mela)"]
        UserWeb["Browser Desktop / Laptop"]
    end

    subgraph Hosting["Layer Hosting & Edge"]
        Vercel["Vercel Edge Platform / Next.js Server"]
        Tunnel["Cloudflare Quick Tunnel (cloudflared)"]
    end

    subgraph DataStore["Layer Basis Data (Dual-Engine)"]
        LocalEngine["Local Engine: .melodi-local-db.json\n(Zero Config / Standalone)"]
        SupabaseEngine["Supabase Cloud:\nPostgreSQL 15 + RLS + Realtime WSS"]
    end

    UserA --> Tunnel
    UserB --> Tunnel
    UserWeb --> Vercel
    Tunnel --> Vercel
    Vercel --> LocalEngine
    Vercel --> SupabaseEngine
```

---

## 📦 2. Opsi A: Deployment ke Vercel (Rekomendasi Produksi)

Vercel adalah platform hosting resmi untuk Next.js dengan dukungan penuh SSR, ISR, dan Route Handlers.

### Langkah-langkah:
1. **Push Proyek ke Git Repository**:
   Unggah repositori ke GitHub, GitLab, atau Bitbucket.

2. **Hubungkan ke Vercel**:
   - Masuk ke dashboard [https://vercel.com](https://vercel.com).
   - Klik **"Add New..."** ➔ **"Project"**.
   - Pilih repositori Melodi Anda.

3. **Konfigurasi Environment Variables di Vercel**:
   Tambahkan variabel berikut pada menu **Settings ➔ Environment Variables**:

   | Variabel | Nilai Contoh | Keterangan |
   | :--- | :--- | :--- |
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` | URL project Supabase Anda |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOi...` | Supabase Anon Public Key |
   | `NEXT_PUBLIC_APP_URL` | `https://melodi.vercel.app` | Domain produksi Vercel |

4. **Deploy**:
   - Klik **"Deploy"**. Vercel akan otomatis menjalankan `npm run build` dan mempublikasikan aplikasi ke CDN global.

---

## ⚡ 3. Opsi B: Akses Instan ke HP Menggunakan Cloudflare Tunnel (Tanpa Hosting)

Jika Anda ingin langsung menggunakan Melodi berdua bersama pasangan dari smartphone masing-masing tanpa harus mendaftar hosting atau Supabase:

1. **Jalankan Aplikasi Lokal**:
   ```bash
   npm run dev
   ```
   Pastikan server aktif di `http://localhost:3000`.

2. **Buka Tunnel HTTPS**:
   ```bash
   npx --yes cloudflared tunnel --protocol http2 --url http://localhost:3000
   ```

3. **Buka di HP**:
   - Salin URL acak yang diberikan (contoh: `https://xxxx.trycloudflare.com`).
   - Buka link tersebut di browser Chrome / Safari di HP Anda dan HP pasangan.
   - Data otomatis tersinkronisasi antar-HP secara real-time melalui file disk `.melodi-local-db.json`.

---

## 🗄️ 4. Menyiapkan Supabase Cloud Backend

Jika Anda memilih menggunakan Supabase sebagai database cloud:

1. **Buat Project Supabase**:
   - Buka [https://supabase.com](https://supabase.com) dan buat project baru.
   - Pilih region terdekat (misal: **Singapore `ap-southeast-1`** untuk latensi terendah dari Indonesia).

2. **Jalankan Skrip Migrasi SQL**:
   Masuk ke menu **SQL Editor** di dashboard Supabase, lalu jalankan file migrasi berikut secara berurutan:
   - **File 1**: [`supabase/migrations/001_initial_schema.sql`](file:///c:/Users/djodiyudanto/.gemini/antigravity-ide/scratch/D2Money/supabase/migrations/001_initial_schema.sql)  
     *(Membuat 8 tabel utama, relasi FK, tipe data moneter BIGINT IDR, trigger pembatasan 2 anggota, dan kategori bawaan)*.
   - **File 2**: [`supabase/migrations/002_rls_and_rpc.sql`](file:///c:/Users/djodiyudanto/.gemini/antigravity-ide/scratch/D2Money/supabase/migrations/002_rls_and_rpc.sql)  
     *(Mengaktifkan RLS, fungsi stored procedure atomic RPC, dan publikasi Supabase Realtime)*.

3. **Verifikasi Publikasi Realtime**:
   Buka **Database ➔ Replication**, pastikan tabel `transactions`, `budgets`, `savings_goals`, dan `categories` tercentang aktif pada publikasi `supabase_realtime`.

---

## 🖥️ 5. Opsi C: Build Mandiri / Self-Hosted (Node.js VPS)

Untuk menjalankan aplikasi di server VPS (Ubuntu/Debian) dengan PM2:

1. **Build Aplikasi Produksi**:
   ```bash
   npm run build
   ```

2. **Jalankan dengan PM2**:
   ```bash
   npm install -g pm2
   pm2 start npm --name "melodi" -- start -- -p 3000
   pm2 save
   pm2 startup
   ```

3. **Konfigurasi Reverse Proxy Nginx**:
   ```nginx
   server {
       server_name cuan.yourdomain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   Pasang sertifikat SSL gratis via Certbot (`certbot --nginx -d cuan.yourdomain.com`).

---

## ✅ 6. Checklist Verifikasi Pasca Deployment (Health Check)

Setelah deployment selesai, lakukan pemeriksaan berikut:
- [ ] Buka halaman utama: logo Melodi dan maskot Capy & Bara tampil dengan baik.
- [ ] Registrasi akun Partner A (misal: "Jodi") dan buat Couple Workspace.
- [ ] Buka menu **Undang Pasangan**, generate kode undangan, salin kodenya.
- [ ] Registrasi akun Partner B (misal: "Mela") dari perangkat / incognito berbeda, masukkan kode undangan, pastikan berhasil terhubung (status anggota 2/2).
- [ ] Buat transaksi pengeluaran di HP Partner A: pastikan muncul secara real-time di layar HP Partner B tanpa perlu me-refresh halaman.
- [ ] Masuk ke menu **Kelola Kategori**: coba Tambah, Edit stiker Capy, dan Hapus kategori untuk memastikan seluruh konfirmasi dan penyimpanan berfungsi sempurna.
- [ ] Buka menu **Report Bulanan** dan uji tombol **Export PDF**.

