# Web Ulang Tahun Romantis

Halaman web romantis untuk merayakan ulang tahun pacarmu, lengkap dengan pemutar musik favoritnya, galeri foto polaroid bersama, timeline kisah cinta, surat dalam amplop bersegel, dan lilin ulang tahun interaktif.

## Struktur Folder

- `index.html` — Halaman utama web.
- `css/style.css` — Desain dan animasi bertema malam lilin romantis.
- `js/config.js` — **File utama yang paling mudah diedit** untuk mengganti nama, tanggal jadian, judul lagu, daftar foto, timeline, dan isi surat.
- `js/music.js` — Pemutar musik (memutar MP3 pilihanmu atau melodi piano romantis bawaan jika MP3 belum dimasukkan).
- `js/app.js` — Logika galeri, amplop surat, partikel cahaya, dan lilin ulang tahun.
- `assets/music/` — Tempat menaruh file lagu favoritnya (default: `lagu-favorit.mp3`).
- `assets/photos/` — Tempat menaruh foto-foto kalian berdua (`foto-1.jpg`, `foto-2.jpg`, `foto-3.jpg`, `foto-4.jpg`).

## Cara Memasukkan Foto, Musik, dan Surat Kalian

1. **Tambahkan Musik Favoritnya**:
   - Simpan file MP3 lagu favoritnya ke dalam `assets/music/`.
   - Sesuaikan `src`, `title`, dan `artist` lagu di `js/config.js`.

2. **Tambahkan Foto Kenangan**:
   - Simpan foto kalian di folder `assets/photos/` lalu sesuaikan nama file dan caption-nya di bagian `photos` pada `js/config.js`.

3. **Sesuaikan Kisah Cinta & Surat**:
   - Buka `js/config.js` dan ubah `partnerName`, `senderName`, `relationshipStartDate`, `storyTimeline`, `letter`, `wishMessage`, dan `loveReasons`.

## Cara Membuka Web

- Cukup klik dua kali `index.html` di browser, atau jalankan server lokal (misalnya `npx serve` atau ekstensi *Live Server* di VS Code).
