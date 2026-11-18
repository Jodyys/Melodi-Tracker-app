# 🔌 API_DOCUMENTATION.md – Melodi

Dokumen ini menjelaskan dokumentasi antarmuka pemrograman aplikasi (API) untuk **Melodi**, mencakup *Next.js Route Handlers*, arsitektur *Service Layer* (`melodiService.ts`), kontrak payload, serta protokol sinkronisasi real-time.

---

## 🏛️ Arsitektur Integrasi API

Aplikasi menggunakan pola **Universal Service Layer** yang membungkus pemanggilan data secara transparan:
1. **Mode Supabase (Cloud)**: Berkomunikasi langsung via Supabase REST API (PostgREST), Supabase Auth, dan Supabase Realtime Channels.
2. **Mode Local Engine (Offline / Tunnel)**: Menggunakan API Route internal Next.js (`/api/local-db`) yang membaca dan menulis ke file disk `.melodi-local-db.json` serta sinkronisasi browser `localStorage` melalui `BroadcastChannel`.

---

## 📡 1. Next.js Internal Route Handler (`/api/local-db`)

### 1.1. Ambil Seluruh Data Lokal (Read Full DB)
Mengembalikan seluruh snapshot database lokal yang tersimpan di file disk.

- **Method**: `GET`
- **Endpoint**: `/api/local-db`
- **Headers**: `Cache-Control: no-store`
- **Response `200 OK`**:
```json
{
  "exists": true,
  "db": {
    "users": [],
    "profiles": [],
    "couples": [],
    "couple_members": [],
    "categories": [],
    "transactions": [],
    "budgets": [],
    "savings_goals": [],
    "invitations": []
  }
}
```

---

### 1.2. Simpan / Perbarui Kategori (Save Category)
Menambahkan kategori baru atau memperbarui kategori yang sudah ada secara atomik ke file disk.

- **Method**: `POST`
- **Endpoint**: `/api/local-db`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
```json
{
  "action": "save_category",
  "category": {
    "id": "10000000-0000-0000-0000-000000000001",
    "couple_id": "658f406f-9dd9-4a41-bb0b-9d27ed5bb402",
    "name": "Kopi & Boba Asik",
    "type": "expense",
    "icon": "capy:bubble-tea",
    "color": "#FFE46B",
    "is_default": false,
    "created_at": "2026-11-15T02:00:00.000Z",
    "updated_at": "2026-11-15T02:15:00.000Z"
  }
}
```
- **Response `200 OK`**:
```json
{
  "ok": true,
  "category": { ... }
}
```

---

### 1.3. Hapus Kategori (Delete Category)
Menghapus kategori berdasarkan ID dari file disk database.

- **Method**: `POST`
- **Endpoint**: `/api/local-db`
- **Request Body**:
```json
{
  "action": "delete_category",
  "categoryId": "10000000-0000-0000-0000-000000000001"
}
```
- **Response `200 OK`**:
```json
{
  "ok": true,
  "deleted": "10000000-0000-0000-0000-000000000001"
}
```

---

### 1.4. Hapus Transaksi Atomik (Delete Transaction)
Menghapus rekaman transaksi keuangan secara langsung dan membersihkan cache disk.

- **Method**: `POST`
- **Endpoint**: `/api/local-db`
- **Request Body**:
```json
{
  "action": "delete_transaction",
  "transactionId": "f7d526e0-22c1-4c12-9c1f-81829e001211"
}
```
- **Response `200 OK`**:
```json
{
  "ok": true,
  "deleted": "f7d526e0-22c1-4c12-9c1f-81829e001211"
}
```

---

### 1.5. Sinkronisasi Penuh Database (Full DB Sync)
Menggabungkan (*merge*) state lokal browser dengan state disk server, menyelesaikan konflik dengan strategi *latest updated_at wins*.

- **Method**: `POST`
- **Endpoint**: `/api/local-db`
- **Request Body**:
```json
{
  "db": { ... },
  "deletedTransactionIds": ["id-1", "id-2"]
}
```
- **Response `200 OK`**:
```json
{
  "ok": true,
  "count": 42
}
```

---

## 🛠️ 2. Dokumentasi Service Layer (`melodiService.ts`)

Seluruh fungsi TypeScript diekspor dan dapat dipanggil langsung dari hook `useCoupleWorkspace` atau komponen klien:

### 2.1. Manajemen Akun & Autentikasi
```typescript
// Mendaftarkan akun partner baru
registerUser(params: {
  email: string;
  password: string;
  fullName: string;
  avatarColor?: string;
  avatarEmoji?: string;
}): Promise<Profile>

// Masuk ke akun
loginUser(params: {
  email: string;
  password: string;
}): Promise<Profile>

// Keluar dari sesi aktif
logoutCurrentUser(): Promise<void>

// Mendapatkan profil pengguna yang sedang login
getCurrentUserProfile(): Promise<Profile | null>

// Memperbarui nama atau avatar maskot
updateProfile(updates: {
  full_name: string;
  avatar_color: string;
  avatar_emoji: string;
}): Promise<Profile>
```

---

### 2.2. Manajemen Ruang Pasangan & Undangan
```typescript
// Membuat ruang pasangan baru (misal: "Jodi & Mela")
createCoupleWorkspace(params: {
  name: string;
  anniversaryDate?: string;
}): Promise<Couple>

// Mengubah detail nama ruang atau tanggal jadian
updateCoupleWorkspace(
  coupleId: string,
  updates: { name: string; anniversary_date?: string | null }
): Promise<Couple>

// Membuat kode undangan eksklusif (berlaku 7 hari)
createCoupleInvitation(params: {
  coupleId: string;
  invitedEmail?: string;
  expiresInDays?: number;
}): Promise<Invitation>

// Bergabung ke ruang pasangan menggunakan kode undangan
joinCoupleWorkspace(inviteCode: string): Promise<string>

// Keluar dari ruang pasangan
leaveCoupleWorkspace(coupleId: string): Promise<void>
```

---

### 2.3. Pengambilan Data Terpadu (Workspace Bundle)
```typescript
// Mengambil seluruh data ruang dalam 1 call atomik
fetchWorkspaceBundle(): Promise<WorkspaceBundle>

interface WorkspaceBundle {
  couple: Couple | null;
  members: CoupleMember[];
  invitations: Invitation[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
}
```

---

### 2.4. Transaksi Keuangan (CRUD)
```typescript
// Mencatat transaksi baru
createCoupleTransaction(
  coupleId: string,
  payload: {
    type: "expense" | "income";
    scope?: "shared" | "personal"; // Default: "shared"
    amount: number;             // IDR Integer
    category_id: string;
    description: string;
    occurred_on: string;        // YYYY-MM-DD
    paid_by?: string;           // ID partner pembayar
  }
): Promise<Transaction>

// Mengubah detail transaksi
updateCoupleTransaction(
  coupleId: string,
  transactionId: string,
  updates: Partial<TransactionPayload>
): Promise<Transaction>

// Menghapus transaksi
deleteCoupleTransaction(
  coupleId: string,
  transactionId: string
): Promise<void>
```

---

### 2.5. Kategori Capybara (CRUD)
```typescript
// Menambah kategori baru dengan stiker Capy
createCoupleCategory(
  coupleId: string,
  payload: {
    name: string;
    type: "expense" | "income";
    icon: string;               // ID stiker, misal "capy:bubble-tea"
    color: string;              // Warna hex badge
  }
): Promise<Category>

// Memperbarui kategori
updateCoupleCategory(
  coupleId: string,
  categoryId: string,
  updates: Partial<{ name: string; type: "expense" | "income"; icon: string; color: string }>
): Promise<Category>

// Menghapus kategori
deleteCoupleCategory(
  coupleId: string,
  categoryId: string
): Promise<void>
```

---

### 2.6. Limit Budget & Celengan Impian
```typescript
// Mengatur limit budget bulanan per kategori / total
upsertCoupleBudget(
  coupleId: string,
  payload: {
    category_id: string | null;
    month_year: string;         // YYYY-MM
    amount_limit: number;
  }
): Promise<Budget>

// Menghapus limit budget
deleteCoupleBudget(coupleId: string, budgetId: string): Promise<void>

// Membuat target tabungan impian baru
createCoupleSavingsGoal(
  coupleId: string,
  payload: {
    name: string;
    target_amount: number;
    current_amount?: number;
    target_date?: string;
    icon: string;
    color: string;
    notes?: string;
  }
): Promise<SavingsGoal>

// Top-up atau penarikan saldo celengan
updateCoupleSavingsGoal(
  coupleId: string,
  goalId: string,
  updates: Partial<SavingsGoalPayload>
): Promise<SavingsGoal>

// Menghapus celengan impian
deleteCoupleSavingsGoal(coupleId: string, goalId: string): Promise<void>
```

---

## ⚡ 3. Protokol Real-Time Synchronization

Sinkronisasi antar-perangkat menggunakan `subscribeCoupleRealtime`:
1. **Supabase Realtime**:
   - Mendengarkan channel `postgres_changes` untuk event `INSERT`, `UPDATE`, dan `DELETE` pada tabel `transactions`, `budgets`, `savings_goals`, dan `categories`.
2. **Local Multi-Tab / LAN Broadcast**:
   - Memancarkan pesan melalui browser `BroadcastChannel("melodi_supabase_realtime_v1")` dan Custom DOM Event `melodi_realtime_event`.
   - Mengembalikan fungsi pembersih (*unsubscribe cleanup function*) untuk mencegah kebocoran memori (*memory leak*).

