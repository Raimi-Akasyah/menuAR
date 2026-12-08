# AR Menu Kafe

Projek WebAR statik untuk menu kafe. Pelanggan mengimbas gambar makanan pada menu bercetak dan melihat model 3D di atas gambar itu. Aplikasi ini tidak mempunyai backend, akaun, pembayaran atau pangkalan data.

## Kandungan projek

- `index.html` — halaman dan paparan imbasan.
- `style.css` — gaya mudah alih tema coklat, krim dan oren.
- `app.js` — kawalan kamera, target, kad hidangan dan panel menu.
- `menu-data.js` — data empat hidangan. Bahagian **EDIT DI SINI** untuk mengubahnya.
- `models/README.txt` — arahan dan nama fail model `.glb`.
- `targets/README.txt` — arahan compile target.
- `targets.mind` — fail hasil compile yang anda perlu sediakan dan letakkan di folder utama.

Projek menggunakan A-Frame 1.5.0 dan MindAR 1.2.5 daripada CDN yang dinyatakan dalam `index.html`, serta HTML, CSS dan JavaScript biasa. Sambungan internet diperlukan untuk memuatkan dua pustaka tersebut. Model GLB tidak dibekalkan; sfera berwarna akan menggantikannya sehingga anda menambah model.

## 1. Compile fail `targets.mind`

1. Pilih empat gambar makanan yang akan dicetak pada menu. Gunakan gambar yang jelas, tajam dan tidak berulang.
2. Buka [MindAR Image Targets Compiler](https://hiukim.github.io/mind-ar-js-doc/tools/compile/).
3. Muat naik gambar satu demi satu mengikut urutan dalam array `MENU` di `menu-data.js`:
   1. Nasi Lemak Special
   2. Mee Goreng Mamak
   3. Teh Tarik
   4. Roti Canai
4. Jalankan proses compile dan muat turun fail `targets.mind`.
5. Salin fail itu ke **folder utama projek**, searas dengan `index.html` — bukan ke dalam folder `targets/`.
6. Gambar yang diletakkan pada menu bercetak mestilah gambar yang sama dengan gambar yang digunakan semasa compile.

Susunan gambar menentukan `targetIndex`. Jika anda menukar atau menyusun semula hidangan dalam `menu-data.js`, compile semula menggunakan gambar dalam susunan yang sama.

## 2. Tambah model 3D `.glb`

1. Dapatkan atau hasilkan model makanan dalam format `.glb`. Pastikan anda mempunyai hak untuk menggunakan fail tersebut.
2. Letakkan fail di dalam folder `models/`.
3. Namakan fail tepat seperti nilai `model` untuk hidangan berkenaan dalam `menu-data.js`:
   - `nasi-lemak-special.glb`
   - `mee-goreng-mamak.glb`
   - `teh-tarik.glb`
   - `roti-canai.glb`
4. Laraskan nilai `scale` dalam item berkenaan jika model terlalu besar atau kecil.

Jika model belum ada atau gagal dimuatkan, bentuk sfera mengikut warna `color` digunakan sebagai ganti. Imbasan masih boleh diuji selagi `targets.mind` tersedia.

## 3. Uji menggunakan VS Code Live Server

1. Buka folder projek ini dalam VS Code.
2. Pasang sambungan **Live Server** jika belum ada.
3. Klik kanan `index.html`, kemudian pilih **Open with Live Server**.
4. Pastikan alamat bermula dengan `http://localhost` atau `http://127.0.0.1`. Kamera biasanya tidak dibenarkan jika halaman dibuka terus sebagai `file://`.
5. Tekan **Mula Imbas** dan benarkan akses kamera. Halakan kamera pada gambar makanan yang telah digunakan untuk compile.
6. Jika `targets.mind` belum diletakkan di folder utama, aplikasi akan memaparkan arahan dan tidak membuka kamera. Jika model GLB belum ada, sfera berwarna dipaparkan.

Untuk imbasan pada telefon, laman mesti diterbitkan melalui HTTPS.

## 4. Deploy ke GitHub Pages

1. Buat repository GitHub baharu dan muat naik fail projek.
2. Pastikan `targets.mind` berada di folder utama bersama `index.html`. Muat naik juga fail `.glb` yang ingin digunakan.
3. Di repository, buka **Settings → Pages**.
4. Di bahagian **Build and deployment**, pilih **Deploy from a branch**, pilih branch utama (contohnya `main`) dan folder `/(root)`, kemudian tekan **Save**.
5. Tunggu penerbitan selesai. Buka URL HTTPS yang dipaparkan oleh GitHub Pages dan cuba pada telefon.

Jangan namakan semula atau pindahkan `targets.mind` tanpa mengubah laluan `imageTargetSrc` dalam `app.js`.

## 5. Buat QR code percuma

1. Salin URL HTTPS GitHub Pages yang sudah diterbitkan.
2. Gunakan penjana QR percuma yang anda percayai dan masukkan URL tersebut. QR hanya menyimpan alamat laman ini.
3. Muat turun QR dan uji dengan telefon sebelum mencetak.

## Tip mencetak menu

- Gunakan kertas matte supaya pantulan cahaya tidak mengganggu kamera.
- Cetak setiap gambar target dengan saiz sekurang-kurangnya **6 × 6 cm**.
- Jangan ulang gambar yang sama untuk hidangan berlainan.
- Elakkan gambar kabur, terlalu gelap atau mempunyai kawasan kosong yang terlalu luas.
- Cetak gambar yang sama seperti fail yang dimuat naik ke compiler MindAR.

## Troubleshooting

| Masalah | Punca biasa | Cara mengatasi |
|---|---|---|
| Kamera tidak buka | Laman bukan HTTPS/localhost, kebenaran kamera ditolak atau kamera sedang digunakan aplikasi lain | Buka URL HTTPS atau localhost, benarkan kamera dalam tetapan pelayar dan tutup aplikasi lain yang menggunakan kamera |
| Mesej `targets.mind` belum ada | Fail belum di-compile atau disimpan dalam folder yang salah | Compile melalui MindAR dan letakkan `targets.mind` searas dengan `index.html` |
| Model tidak keluar | Fail `.glb` tiada, nama atau folder salah, atau model rosak | Semak nama dalam `menu-data.js`, letak fail dalam `models/`, dan cuba model `.glb` yang sah; sfera sementara sepatutnya kelihatan |
| Tracking tidak stabil | Gambar target kecil, kabur, berkilat atau pencahayaan berubah-ubah | Cetak sekurang-kurangnya 6 × 6 cm pada kertas matte, tambah cahaya sekata dan gunakan gambar yang lebih terperinci |
| Gambar tidak dikesan | Gambar pada kertas berbeza daripada gambar semasa compile atau urutan target salah | Compile semula menggunakan gambar menu yang tepat dan ikut urutan array `MENU` |
| Pustaka AR tidak dimuatkan | Sambungan internet tiada atau CDN disekat | Semak sambungan internet dan muat semula halaman |
| Berfungsi di komputer tetapi bukan telefon | Dibuka melalui alamat rangkaian tempatan yang bukan HTTPS atau pelayar tidak diberi izin kamera | Deploy ke GitHub Pages HTTPS, buka pautan pada telefon dan benarkan kamera |

Pustaka A-Frame dan MindAR dimuatkan daripada CDN; projek ini tidak menggunakan `localStorage` atau membuat permintaan API luar.
