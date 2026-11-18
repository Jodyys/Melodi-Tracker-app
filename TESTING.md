# 🧪 TESTING.md – Melodi

Panduan komprehensif pengujian (*testing & quality assurance*) untuk aplikasi **Melodi**. Mencakup pengujian tipe data TypeScript, verifikasi keamanan skema RLS PostgreSQL, pengujian fungsionalitas CRUD basis data ganda, dan matriks pengujian manual perangkat seluler (mobile).

---

## 🏗️ 1. Piramida Strategi Pengujian (Testing Strategy)

```mermaid
flowchart TD
    E2E["1. Pengujian Multi-Device & Real-Time Sync\n(2 HP / Incognito Tabs)"]
    Scenarios["2. Skenario Keamanan RLS & Integritas Basis Data\n(scripts/verify-rls-and-scenarios.mjs)"]
    API["3. Pengujian API Route & CRUD Atomik\n(/api/local-db & melodiService)"]
    Static["4. Static Typecheck & Validasi Skema\n(npx tsc --noEmit & Zod Schemas)"]

    Static --> API
    API --> Scenarios
    Scenarios --> E2E
```

---

## ⚡ 2. Perintah Eksekusi Pengujian Otomatis

### 2.1. Pemeriksaan Tipe TypeScript (Static Typecheck)
Memastikan 0 kesalahan tipe data pada seluruh kode sumber proyek:
```bash
npx tsc --noEmit
```
> **Target Hasil**: Exit code `0` tanpa ada error.

### 2.2. Verifikasi Skema SQL & Row Level Security (RLS)
Menguji integritas migrasi SQL, kebijakan RLS pada 8 tabel, tipe data BIGINT IDR, dan aturan trigger maksimal 2 anggota:
```bash
node scripts/verify-rls-and-scenarios.mjs
```
> **Target Hasil**: 10 skenario keamanan lulus (`All checks passed`).

### 2.3. Pengujian API Route Atomik (`/api/local-db`)
Skrip pengujian cepat untuk menguji penambahan kategori baru, pengeditan stiker Capy, pembacaan, dan penghapusan:
```bash
node -e "
(async () => {
  const fetch = (...args) => import('node-fetch').then(({default: f}) => f(...args));
  const testCat = {
    id: 'test-cat-qa-' + Date.now(),
    couple_id: null,
    name: 'Uji Coba Kategori QA',
    type: 'expense',
    icon: 'capy:bubble-tea',
    color: '#FFE46B',
    is_default: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  // 1. Simpan Kategori Baru
  let res = await fetch('http://localhost:3000/api/local-db', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'save_category', category: testCat })
  });
  let data = await res.json();
  console.log('Tambah Kategori:', data.ok ? '✅ LULUS' : '❌ GAGAL');

  // 2. Edit Kategori
  testCat.name = 'Uji Coba Kategori QA (Updated)';
  res = await fetch('http://localhost:3000/api/local-db', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'save_category', category: testCat })
  });
  data = await res.json();
  console.log('Edit Kategori:', data.ok ? '✅ LULUS' : '❌ GAGAL');

  // 3. Hapus Kategori
  res = await fetch('http://localhost:3000/api/local-db', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'delete_category', categoryId: testCat.id })
  });
  data = await res.json();
  console.log('Hapus Kategori:', data.ok ? '✅ LULUS' : '❌ GAGAL');
})();
"
```

---

## 🎯 3. Sepuluh Skenario Uji Inti (Core Test Scenarios)

| No | Nama Skenario | Deskripsi Pengujian | Kriteria Keberhasilan (Pass Criteria) |
| :-: | :--- | :--- | :--- |
| **01** | **Registrasi Akun Independen** | Partner A & Partner B mendaftar dengan email berbeda dan memilih stiker maskot Capy. | Profil unik tersimpan dengan ID masing-masing. |
| **02** | **Aturan Maksimal 2 Anggota** | User ke-3 mencoba bergabung ke ruang pasangan yang sudah memiliki 2 anggota aktif. | Ditolak dengan pesan: *"This couple workspace already has 2 active partners"*. |
| **03** | **Aturan 1 Workspace Aktif** | User yang sudah punya ruang aktif mencoba membuat ruang baru tanpa keluar dari ruang lama. | Sistem memblokir / mewajibkan keluar terlebih dahulu. |
| **04** | **Siklus Kode Undangan** | Membuat kode undangan berbatas waktu (7 hari), lalu menghubungkan partner via kode/link. | Partner B sukses terhubung dan status anggota menjadi `2/2`. |
| **05** | **Atribusi Payer (`paid_by`)** | Jodi menginput transaksi jajan, namun memilih Mela sebagai pihak yang membayar. | `created_by = Jodi`, `paid_by = Mela`, dan pengeluaran dicatat pada alokasi Mela. |
| **06** | **Presisi Moneter BIGINT** | Menginput nominal besar (misal: Rp50.000.000) dan menguji format mata uang. | Tersimpan sebagai integer tanpa desimal, diformat rapi: `Rp50.000.000`. |
| **07** | **CRUD Kategori & Dialog Konfirmasi** | Menambah kategori baru, mengedit stiker Capy, dan menghapus kategori via modal. | Tiga dialog konfirmasi muncul secara konsisten dan data tersimpan tanpa bug form. |
| **08** | **Ambang Batas Limit Budget** | Mengisi transaksi hingga mendekati 80% dan melewati 100% dari limit yang ditentukan. | Indikator berubah warna dari Hijau ➔ Kuning (Peringatan) ➔ Merah (Overbudget). |
| **09** | **Celengan Impian Berdua** | Menambah celengan impian baru dan melakukan top-up dana tabungan. | Saldo celengan bertambah secara instan dan progres persentase terupdate. |
| **10** | **Sinkronisasi Real-Time Lintas HP** | Partner A mencatat transaksi baru di HP miliknya. | Transaksi langsung muncul di HP Partner B secara otomatis tanpa me-refresh halaman. |

---

## 📱 4. Matriks Pengujian Manual Antarmuka Seluler (Mobile QA Checklist)

Lakukan pengujian manual di peramban smartphone (Chrome Android / Safari iOS):

- [ ] **Responsivitas Layar Sempit (< 390px)**:
  - Header kartu pasangan ("Jodi & Mela") tidak terpotong.
  - Switcher bulan (`< November 2026 >`) dan tombol Export tampil proporsional.
- [ ] **Bilah Navigasi Bawah (Bottom Navigation)**:
  - 5 menu (`Home`, `Budget`, `Add (+ tombol floating)`, `Records`, `Report`) dapat ditekan dengan nyaman dengan jari jempol (*thumb-friendly*).
  - Tombol **Add (+)** di tengah memiliki efek timbul Neo-Brutalism yang jelas.
- [ ] **Modal Kelola Kategori di Mobile**:
  - Grid 24 stiker Capybara dapat di-*scroll* secara halus.
  - Dialog konfirmasi (`Ya, Tambah Kategori`, `Ya, Simpan Perubahan`, `Ya, Hapus Kategori`) tidak keluar dari batas layar.
- [ ] **Pemberitahuan Toast Capy**:
  - Toast muncul di bagian atas/bawah layar dan menghilang secara otomatis setelah 3-4 detik.

