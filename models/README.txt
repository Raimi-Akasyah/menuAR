Folder ini untuk fail model 3D .glb.

Letakkan fail dengan nama yang sama seperti nilai `model` dalam menu-data.js:
- nasi-lemak-special.glb
- mee-goreng-mamak.glb
- teh-tarik.glb
- roti-canai.glb

Tiada model GLB disertakan dalam projek ini. Jika fail belum ada atau gagal dimuatkan, aplikasi memaparkan bentuk sfera berwarna supaya fungsi imbasan masih boleh diuji.

Untuk mengaktifkan model selepas fail diletakkan, tukar `modelEnabled` bagi item berkenaan kepada `true` dalam menu-data.js. Nilai lalai `false` mengelakkan permintaan fail GLB yang belum wujud.
