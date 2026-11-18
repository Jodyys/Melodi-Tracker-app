# 🗄️ DATABASE_DESIGN.md – Melodi

Dokumen ini memuat arsitektur basis data komprehensif untuk aplikasi **Melodi**, mencakup diagram relasi entitas (ERD), skema tabel PostgreSQL dengan *Row Level Security* (RLS), aturan integritas data, tipe data moneter presisi tinggi, struktur penyimpanan lokal JSON, serta analisis arsitektur untuk fitur pemisahan keuangan pribadi dan bersama.

---

## 📐 1. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    PROFILES ||--o{ COUPLE_MEMBERS : "joins"
    COUPLES ||--|{ COUPLE_MEMBERS : "has members"
    COUPLES ||--o{ INVITATIONS : "generates"
    PROFILES ||--o{ INVITATIONS : "created by"
    COUPLES ||--o{ CATEGORIES : "owns"
    COUPLES ||--o{ TRANSACTIONS : "contains"
    PROFILES ||--o{ TRANSACTIONS : "created_by"
    PROFILES ||--o{ TRANSACTIONS : "paid_by"
    CATEGORIES ||--o{ TRANSACTIONS : "categorizes"
    COUPLES ||--o{ BUDGETS : "sets"
    CATEGORIES ||--o{ BUDGETS : "scopes"
    COUPLES ||--o{ SAVINGS_GOALS : "targets"

    PROFILES {
        uuid id PK
        text email
        text full_name
        text avatar_color
        text avatar_emoji
        timestamptz created_at
        timestamptz updated_at
    }

    COUPLES {
        uuid id PK
        text name
        text currency
        uuid created_by FK
        date anniversary_date
        timestamptz created_at
        timestamptz updated_at
    }

    COUPLE_MEMBERS {
        uuid id PK
        uuid couple_id FK
        uuid user_id FK
        text role
        boolean is_active
        timestamptz joined_at
        timestamptz left_at
        timestamptz created_at
        timestamptz updated_at
    }

    INVITATIONS {
        uuid id PK
        uuid couple_id FK
        text code
        uuid invited_by FK
        text invited_email
        timestamptz expires_at
        text status
        timestamptz created_at
        timestamptz updated_at
    }

    CATEGORIES {
        uuid id PK
        uuid couple_id FK
        text name
        text type
        text icon
        text color
        boolean is_default
        timestamptz created_at
        timestamptz updated_at
    }

    TRANSACTIONS {
        uuid id PK
        uuid couple_id FK
        uuid created_by FK
        uuid paid_by FK
        text type
        bigint amount
        uuid category_id FK
        text description
        date occurred_on
        timestamptz created_at
        timestamptz updated_at
    }

    BUDGETS {
        uuid id PK
        uuid couple_id FK
        uuid category_id FK
        text month_year
        bigint amount_limit
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    SAVINGS_GOALS {
        uuid id PK
        uuid couple_id FK
        text name
        bigint target_amount
        bigint current_amount
        date target_date
        text icon
        text color
        text notes
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
    }
```

---

## 📊 2. Spesifikasi Tabel (Data Dictionary)

### 2.1. Tabel `profiles`
Menyimpan profil pengguna yang terautentikasi (ekstensi dari `auth.users` Supabase).

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Tidak | - | Primary Key, merujuk ke `auth.users.id` |
| `email` | `TEXT` | Tidak | - | Alamat email unik pengguna |
| `full_name` | `TEXT` | Tidak | `'Partner'` | Nama panggilan pengguna (misal: "Jodi", "Mela") |
| `avatar_color` | `TEXT` | Tidak | `'#5CE18B'` | Warna latar belakang avatar (palet Neo-Brutalism) |
| `avatar_emoji` | `TEXT` | Tidak | `'capy:box1'` | ID stiker maskot Capybara yang dipilih |
| `created_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Waktu pembuatan akun |
| `updated_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Waktu pembaruan profil terakhir |

---

### 2.2. Tabel `couples`
Menyimpan entitas ruang bersama pasangan (*Couple Workspace*).

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Tidak | `gen_random_uuid()` | Primary Key |
| `name` | `TEXT` | Tidak | `'Our Couple Hub'` | Nama ruang pasangan (misal: "Jodi & Mela") |
| `currency` | `TEXT` | Tidak | `'IDR'` | Kode mata uang (Rupiah) |
| `created_by` | `UUID` | Tidak | - | FK ke `profiles.id` (pembuat awal ruang) |
| `anniversary_date` | `DATE` | Ya | `NULL` | Tanggal jadian / pernikahan pasangan |
| `created_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp pembuatan |
| `updated_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp update terakhir |

---

### 2.3. Tabel `couple_members`
Relasi banyak-ke-banyak antara pengguna dan ruang pasangan dengan status keanggotaan aktif.

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Tidak | `gen_random_uuid()` | Primary Key |
| `couple_id` | `UUID` | Tidak | - | FK ke `couples.id` (ON DELETE CASCADE) |
| `user_id` | `UUID` | Tidak | - | FK ke `profiles.id` (ON DELETE CASCADE) |
| `role` | `TEXT` | Tidak | `'partner'` | Peran anggota (`'owner'` \| `'partner'`) |
| `is_active` | `BOOLEAN` | Tidak | `TRUE` | Menandakan keanggotaan aktif |
| `joined_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Waktu bergabung |
| `left_at` | `TIMESTAMPTZ` | Ya | `NULL` | Waktu keluar dari ruang (jika nonaktif) |
| `created_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp |
| `updated_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp |

**Aturan Bisnis (Constraints & Indexes):**
1. `idx_couple_members_one_active_per_user`: `UNIQUE(user_id) WHERE is_active = TRUE` – Setiap user hanya boleh memiliki maksimal 1 ruang pasangan yang aktif dalam satu waktu.
2. `trg_enforce_max_two_couple_members`: PostgreSQL Trigger yang memastikan satu `couple_id` **tidak boleh memiliki lebih dari 2 anggota aktif**.

---

### 2.4. Tabel `invitations`
Menyimpan token kode undangan untuk menyambungkan pasangan ke ruang bersama.

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Tidak | `gen_random_uuid()` | Primary Key |
| `couple_id` | `UUID` | Tidak | - | FK ke `couples.id` |
| `code` | `TEXT` | Tidak | - | Kode unik 8-10 karakter acak (misal: `D2-CF8QZZ`) |
| `invited_by` | `UUID` | Tidak | - | FK ke `profiles.id` |
| `invited_email` | `TEXT` | Ya | `NULL` | Email opsional target undangan |
| `expires_at` | `TIMESTAMPTZ` | Tidak | `NOW() + INTERVAL '7 days'` | Batas waktu kadaluarsa kode |
| `status` | `TEXT` | Tidak | `'pending'` | Status (`'pending'`, `'accepted'`, `'revoked'`, `'expired'`) |
| `created_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp |
| `updated_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp |

---

### 2.5. Tabel `categories`
Kategori pengeluaran dan pemasukan dengan stiker maskot Capybara.

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Tidak | `gen_random_uuid()` | Primary Key |
| `couple_id` | `UUID` | Ya | `NULL` | FK ke `couples.id` (`NULL` = Kategori Bawaan Global) |
| `name` | `TEXT` | Tidak | - | Nama kategori (misal: "Food & Drinks", "Skincare") |
| `type` | `TEXT` | Tidak | `'expense'` | Tipe kategori (`'expense'` \| `'income'`) |
| `icon` | `TEXT` | Tidak | `'Utensils'` | ID stiker Capy (misal: `'capy:watermelon'`, `'capy:bubble-tea'`) |
| `color` | `TEXT` | Tidak | `'#F47A75'` | Warna hex latar badge Neo-Brutalism |
| `is_default` | `BOOLEAN` | Tidak | `FALSE` | Kategori bawaan sistem jika `TRUE` |
| `created_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp |
| `updated_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp |

---

### 2.6. Tabel `transactions`
Pencatatan transaksi keuangan utama dengan pembedaan pencatat (`created_by`) dan pembayar (`paid_by`).

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Tidak | `gen_random_uuid()` | Primary Key |
| `couple_id` | `UUID` | Tidak | - | FK ke `couples.id` |
| `created_by` | `UUID` | Tidak | - | FK ke `profiles.id` (siapa yang mencatat) |
| `paid_by` | `UUID` | Tidak | - | FK ke `profiles.id` (siapa yang membayar/menerima) |
| `type` | `TEXT` | Tidak | `'expense'` | Tipe transaksi (`'expense'` \| `'income'`) |
| `scope` | `TEXT` | Tidak | `'shared'` | Cakupan privasi (`'shared'` \| `'personal'`) |
| `amount` | `BIGINT` | Tidak | - | Nominal IDR bulat (misal `1500000` untuk Rp1.500.000) |
| `category_id` | `UUID` | Tidak | - | FK ke `categories.id` |
| `description` | `TEXT` | Tidak | `''` | Catatan/keterangan transaksi |
| `occurred_on` | `DATE` | Tidak | `CURRENT_DATE` | Tanggal terjadinya transaksi (`YYYY-MM-DD`) |
| `created_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp pencatatan sistem |
| `updated_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp update terakhir |

> [!IMPORTANT]
> **Presisi Moneter BIGINT IDR**:
> Seluruh nominal uang (`amount`, `amount_limit`, `target_amount`) disimpan sebagai integer 64-bit (`BIGINT`). Hal ini mencegah kesalahan floating-point arithmetic (misal `0.1 + 0.2 = 0.30000000000000004`) dan menjamin kepatuhan perhitungan akuntansi Rupiah tanpa sen.

---

### 2.7. Tabel `budgets`
Batas limit pengeluaran bulanan pasangan.

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Tidak | `gen_random_uuid()` | Primary Key |
| `couple_id` | `UUID` | Tidak | - | FK ke `couples.id` |
| `category_id` | `UUID` | Ya | `NULL` | FK ke `categories.id` (`NULL` = Limit Total Keseluruhan) |
| `month_year` | `TEXT` | Tidak | - | Periode bulan format `'YYYY-MM'` (misal: `'2026-11'`) |
| `amount_limit` | `BIGINT` | Tidak | - | Batas maksimal pengeluaran dalam Rupiah |
| `created_by` | `UUID` | Tidak | - | FK ke `profiles.id` |
| `created_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp |
| `updated_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp |

**Constraint**: `UNIQUE(couple_id, category_id, month_year)` – Hanya boleh ada 1 entri budget per kategori (atau total) per bulan.

---

### 2.8. Tabel `savings_goals`
Target celengan impian bersama pasangan.

| Kolom | Tipe Data | Nullable | Default | Deskripsi |
| :--- | :--- | :---: | :--- | :--- |
| `id` | `UUID` | Tidak | `gen_random_uuid()` | Primary Key |
| `couple_id` | `UUID` | Tidak | - | FK ke `couples.id` |
| `name` | `TEXT` | Tidak | - | Nama target (misal: "Liburan Jepang", "Dana Darurat") |
| `target_amount` | `BIGINT` | Tidak | - | Total target dana yang ingin dicapai (IDR) |
| `current_amount` | `BIGINT` | Tidak | `0` | Dana yang telah terkumpul saat ini (IDR) |
| `target_date` | `DATE` | Ya | `NULL` | Estimasi tanggal pencapaian |
| `icon` | `TEXT` | Tidak | `'PiggyBank'` | ID ikon/stiker maskot |
| `color` | `TEXT` | Tidak | `'#5CE18B'` | Warna tema kartu celengan |
| `notes` | `TEXT` | Ya | `NULL` | Catatan motivasi berdua |
| `created_by` | `UUID` | Tidak | - | FK ke `profiles.id` |
| `created_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp |
| `updated_at` | `TIMESTAMPTZ` | Tidak | `NOW()` | Timestamp |

---

## 🛡️ 3. Row Level Security (RLS) Policies

Setiap data di Supabase dilindungi oleh RLS ketat berbasis kepemilikan ruang pasangan aktif:

```sql
-- Helper function untuk memeriksa keanggotaan aktif
CREATE OR REPLACE FUNCTION is_couple_member(p_couple_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM couple_members
    WHERE couple_id = p_couple_id
      AND user_id = auth.uid()
      AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER;
```

### Ringkasan RLS Policy:
- **`profiles`**: Pengguna dapat melihat semua profil pasangan yang berada dalam ruang yang sama. Pengguna hanya dapat mengubah baris profil miliknya sendiri (`id = auth.uid()`).
- **`couples`**: Hanya anggota aktif (`is_couple_member(id)`) yang dapat membaca dan memperbarui data ruang bersama.
- **`couple_members`**: Anggota dapat melihat rekan pasangannya di ruang yang sama. Pemilik dapat mengelola peran.
- **`transactions`, `budgets`, `savings_goals`**: Hanya dapat dibaca, ditambah, diubah, atau dihapus oleh pengguna yang merupakan anggota aktif dari `couple_id` terkait.
- **`categories`**: Semua pengguna dapat membaca kategori global (`is_default = true OR couple_id IS NULL`). Anggota aktif dapat membuat dan mengedit kategori kustom untuk `couple_id` mereka.

---

## 💾 4. Local JSON File Schema (`.melodi-local-db.json`)

Pada mode lokal tanpa Supabase, seluruh state database dipersistensikan dalam file JSON dengan struktur berikut:

```typescript
interface LocalDatabaseState {
  users: Array<{
    id: string;
    email: string;
    passwordHash: string;
    created_at: string;
    updated_at: string;
  }>;
  profiles: Profile[];
  couples: Couple[];
  couple_members: CoupleMember[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  savings_goals: SavingsGoal[];
  invitations: Invitation[];
}
```

---

## 💡 5. Fitur: Pemisahan Keuangan Pribadi vs. Bersama (Aktif & Live)

### Status Implementasi:
Fitur pemisahan keuangan pribadi dan bersama telah **100% diimplementasikan** dengan penambahan kolom `scope: "shared" | "personal"` serta kebijakan privasi RLS:

1. **Pemisahan Berdasarkan Payer (`paid_by`)**: Transaksi mencatat apakah dibayar oleh **Jodi** atau **Mela**. Di Dashboard dan Laporan Bulanan, pasangan dapat melihat ringkasan *"Split by Partner"* (Total belanja Jodi vs. Total belanja Mela) serta *"Combined View"*.
2. **Cakupan Privasi Transaksi (`scope`)**:
   - **`scope = 'shared'` (Keuangan Bersama)**: Muncul di feed bersama, dibagi berdua, dan dihitung dalam laporan keuangan pasangan.
   - **`scope = 'personal'` (Keuangan Pribadi / Rahasia 🔒)**: **100% eksklusif dan privat**. Hanya dapat dibaca dan dilihat oleh pengguna yang mencatat (`created_by = auth.uid()`). Pasangan tidak akan melihat transaksi ini di feed riwayat, dan nominalnya tidak dimasukkan ke dalam perhitungan patungan bersama.

### Skrip Migrasi SQL (Tersedia di `003_personal_finance_scope.sql`):
```sql
ALTER TABLE public.transactions 
ADD COLUMN scope TEXT NOT NULL DEFAULT 'shared' 
CHECK (scope IN ('shared', 'personal'));

-- RLS Policy: Privasi Ketat (Partner B tidak bisa query transaksi personal Partner A)
CREATE POLICY "transactions_select_couple_member" ON public.transactions
FOR SELECT TO authenticated
USING (
  public.is_active_couple_member(couple_id)
  AND (scope = 'shared' OR created_by = auth.uid())
);
```

