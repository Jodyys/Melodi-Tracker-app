---
name: qa-browser
description: Cek UI dan alur pengguna CapyCuan langsung di Chrome saat diminta QA browser atau setelah mengubah UI web. Gunakan Chrome DevTools MCP untuk melihat halaman, mencoba interaksi, dan mengambil screenshot sendiri.
---

# QA browser CapyCuan

Gunakan tool dari server chrome-devtools. Buka tab QA pada URL yang diminta. Untuk pengujian lokal, gunakan server proyek yang sudah berjalan atau jalankan npm run dev dan baca URL dari output Next.js.

Pilih rute dan hasil yang diharapkan dari permintaan atau perubahan. Misalnya, untuk perubahan login, buka /login dan uji validasi formulir kosong. Untuk halaman yang perlu login, gunakan akun uji yang tersedia. Gunakan data uji untuk alur yang menyimpan transaksi.

Ambil take_snapshot untuk menemukan kontrol. Lakukan interaksi pengguna, tunggu hasil yang diharapkan, lalu ambil snapshot baru untuk memeriksa hasilnya. Untuk perubahan visual, ambil dan periksa take_screenshot sendiri. Untuk perubahan responsif, ulangi pada viewport ponsel dan desktop. Periksa list_console_messages dan list_network_requests jika ada error atau hasil yang tidak sesuai.

Laporkan rute, interaksi, hasil aktual, dan status lulus, gagal, atau terblokir. Untuk kegagalan, sertakan langkah reproduksi dan bukti yang relevan. Ringkas bukti tanpa menyalin token atau data keuangan pribadi. Jika tool MCP atau akses halaman bermasalah, sebutkan kendalanya.
