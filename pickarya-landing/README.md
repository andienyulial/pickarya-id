# Pickarya — Landing Page

Landing page Pickarya, platform jual beli digital art yang menghubungkan artist dan buyer.

Website statis: HTML + CSS + JavaScript biasa. Tidak perlu `npm install` atau proses build.

## Struktur folder

```
pickarya-landing/
├── index.html      ← isi halaman (teks, section, tombol)
├── style.css       ← warna, ukuran, animasi
├── script.js       ← interaksi (toggle buyer/artist, form langganan, slider level, FAQ)
├── config.js       ← alamat & kunci Supabase (WAJIB diisi)
├── supabase-setup.sql ← perintah SQL untuk membuat tabel pendaftar
├── assets/         ← logo & pose maskot Pika
└── README.md
```

## Cara melihat di komputer sendiri

Klik dua kali `index.html`, maka halaman terbuka di browser.

## Mengubah isi

- **Teks judul/section:** edit di `index.html`.
- **Teks yang berganti (buyer/artist, langkah, fitur, level, FAQ, running text):** edit array di `script.js` (`ROLE`, `MARQ`, `FITUR`, `LEVELS`, `FAQ`).
- **Warna:** ubah variabel di bagian `:root` paling atas `style.css`.
- **Link CTA:** cari `https://s.id/pickarya` di `index.html`.

## Menyambungkan form "Dapatkan info terbaru" ke Supabase

1. Buka supabase.com → project kamu → **SQL Editor** → **New query**.
2. Salin seluruh isi `supabase-setup.sql`, tempel, klik **Run**. Tabel `subscribers` akan dibuat.
3. Buka **Project Settings → API / Data API**. Salin **Project URL** dan kunci **anon / publishable**.
4. Tempel keduanya ke `config.js`.
   - JANGAN pakai kunci `service_role` / `secret` atau token akun `sbp_...` di website — kunci itu bisa membuka seluruh database.
5. Data yang masuk bisa dilihat di **Table Editor → subscribers**, dan bisa diekspor ke CSV untuk kirim email penawaran.

Pengunjung website hanya bisa MENAMBAH data (diatur RLS), tidak bisa melihat data pendaftar lain.
