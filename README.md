# Website Ulang Tahun - Annisa Fhadila Hasna

## Cara Menggunakan

### 1. File Foto
Foto-foto yang sudah disertakan (`foto.jpg`, `foto1.jpg`-`foto6.jpg`, `rain1.jpg`-`rain8.jpg`) sudah ditempatkan langsung di folder yang sama dengan `index.html`, jadi tidak perlu dipindah lagi. Tinggal lengkapi 2 file berikut bila ingin musik & video ikut tampil:

| File | Keterangan |
|------|------------|
| `foto.jpg` | Foto utama (Hero Section) |
| `foto1.jpg` - `foto6.jpg` | Foto-foto untuk galeri |
| `rain1.jpg` - `rain8.jpg` | Foto-foto kecil yang "berjatuhan" (efek hujan foto) dari atas sampai bawah halaman. Boleh memakai foto yang sama berulang atau 8 foto berbeda — kalau file ini tidak ada, kotak emas polos akan tampil sebagai gantinya |
| `lagu halaman awal.mp3` | Lagu latar belakang halaman utama (index.html) |
| `laguplanet.mp3` | Lagu latar belakang halaman planet/hadiah (hadiah.html) |
| `video/11.mp4` | Video kenangan di Bagian 4 |

> Catatan: lagu & video di atas sudah disambungkan ke kodenya, tidak perlu diganti lagi kecuali ingin memakai file lain.

### 2. Buka Website
Klik dua kali pada file `index.html` untuk membukanya di browser.
Atau gunakan Live Server di VS Code untuk hasil terbaik.

---

## Fitur-Fitur Interaktif

### Efek Sepanjang Halaman - Hujan Foto
- 16 foto kecil terus-menerus jatuh seperti hujan, mulai dari paling atas halaman sampai paling bawah (melewati semua section sampai Game Puzzle Foto)
- Memakai 8 file `rain1.jpg`-`rain8.jpg`, masing-masing otomatis dipakai 2x agar terlihat lebih ramai
- Otomatis menyesuaikan tinggi area hujan kalau ada bagian halaman yang bertambah panjang (foto/video baru memuat, surat diedit, dll)

### Bagian 1 - Hero
- Topi ulang tahun animasi di atas foto
- Nama elegan dengan font premium
- Kue ulang tahun dengan **5 lilin animasi api**
- Tombol **"Tiup Lilin"** - mematikan semua lilin satu per satu
- Tombol **"Nyalakan Kembali"** - menyalakan ulang lilin
- Tombol **"Tiup via Mikrofon"** - deteksi tiupan nyata

### Bagian 2 - Surat Ucapan
- Amplop interaktif: **klik untuk membuka** dengan animasi halus
- 3 lembar kertas surat yang bisa ditarik keluar
- Setiap surat bisa **diedit langsung** di browser (klik teks, lalu ketik)

### Bagian 3 - Galeri Foto
- Foto bergerak otomatis (auto-scroll)
- **Hover**: foto membesar, animasi berhenti, deskripsi muncul
- **Hover**: efek konfeti berwarna muncul di sekitar foto
- Teks deskripsi foto bisa diedit langsung

### Bagian 4 - Video Memori
- Video player elegan dengan bingkai dekoratif
- Keterangan video bisa diedit langsung

### Bagian 5 - Game Puzzle Foto & Hadiah
- Model **jigsaw seret & satukan**: 9 potongan foto berserakan di sebuah rak di bawah papan, lalu diseret satu per satu ke kotak yang cocok untuk menyatukan kembali gambarnya
- Papan **tetap 3×3** dan memakai satu gambar khusus, `puzzle.jpg` — supaya setiap pengunjung mendapat tantangan singkat & sama sebelum membuka hadiahnya
- Potongan dipasang dengan **drag & drop** (mouse maupun sentuhan jari di HP) — dilepas di kotak yang BENAR akan langsung terkunci di sana; dilepas di kotak lain / di luar papan akan kembali ke rak
- Tombol **"Lihat Contekan"** menampilkan gambar utuh kecil + nomor posisi di setiap potongan & kotak kosong sebagai bantuan
- Tombol **"Kocok & Mulai"** mengacak ulang urutan potongan di rak dan mengosongkan papan
- Statistik **jumlah langkah** (setiap kali potongan dilepas, benar maupun salah tempat) dan **waktu** berjalan ditampilkan secara real-time
- Saat kesembilan potongan terpasang benar, muncul kartu "Selesai!" lengkap dengan efek konfeti, jumlah langkah yang dipakai, dan tombol **"Buka Hadiahnya"**
- Tombol hadiah membuka `hadiah.html`: sebuah scene 3D — planet Jupiter dikelilingi **ribuan partikel foto** (kartu polaroid mini) yang mengorbit seperti galaksi. Bisa diputar (seret), diperbesar (scroll/cubit), dan setiap partikel bisa **diklik untuk melihat fotonya dalam ukuran penuh**
- File pendukung scene 3D ini (`three.module.min.js`, `three.core.min.js`, `OrbitControls.js`, serta folder `particles/` berisi versi kecil dari tiap foto) sudah disertakan, tidak perlu diunduh manual

### Bagian 6 - Footer
- Teks berjalan (marquee) dengan pesan doa penutup
- Kontrol musik di pojok kanan bawah

---

## Tips
- Untuk musik: file `lagu halaman awal.mp3` dan `laguplanet.mp3` harus tetap ada di folder yang sama
- Mikrofon memerlukan izin mikrofon dari browser (untuk fitur "Tiup via Mikrofon")
- Semua teks ucapan bisa diedit langsung di browser tanpa buka kode