Kad imej contoh dalam folder ini (boleh terus digunakan untuk ujian):
- nasi-lemak-special.jpg
- mee-goreng-mamak.jpg
- teh-tarik.jpg
- roti-canai.jpg

Kad ini ialah ilustrasi asal. Untuk menu sebenar, gantikan dengan gambar yang sama seperti menu bercetak.

Cara menyediakan targets.mind:

1. Gunakan empat JPG di atas atau pilih gambar sebenar yang sama seperti gambar pada menu bercetak.
2. Buka MindAR Image Targets Compiler:
   https://hiukim.github.io/mind-ar-js-doc/tools/compile/
3. Muat naik gambar satu demi satu mengikut urutan dalam menu-data.js:
   1) Nasi Lemak Special
   2) Mee Goreng Mamak
   3) Teh Tarik
   4) Roti Canai
4. Tekan Start, tunggu compile siap, kemudian muat turun fail hasil bernama targets.mind.
5. Letakkan targets.mind di folder utama projek, searas dengan index.html.

Urutan gambar menentukan targetIndex. Jangan ubah susunan gambar tanpa menyusun semula array MENU dalam menu-data.js dan compile semula.
Jika targets.mind belum tersedia, aplikasi memaparkan arahan mesra dan tidak memulakan kamera.
