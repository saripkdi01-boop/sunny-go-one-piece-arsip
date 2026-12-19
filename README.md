# Arsip One Piece — 10 Chapter Terakhir

Project bersama pertama kru Sunny-go (19 Des 2026), perintah Founder Suki.
Website arsip database chapter 1192–1201 (Arc Elbaph), versi komik dulu;
versi film/episode menyusul setelahnya.

## Isi
- `index.html` — struktur halaman (Luffy)
- `style.css` — tampilan, kartu chapter (Chopper)
- `app.js` — render daftar, detail, alarm 1202, penanda dibaca (Usopp)
- `data.json` — database 10 chapter (Robin: data & verifikasi)
- `tools.py` — validasi + tambah chapter (Franky)

## Batasan IP
Arsip fan pribadi. Hanya metadata + ringkasan orisinal buatan kru.
Tanpa panel, dialog, sampul, atau aset resmi.
Baca resmi: https://mangaplus.shueisha.co.jp/titles/100020

## Tambah chapter berikutnya
```bash
python3 tools.py add 1202 "Judul" 2026-12-20 "Ringkasan orisinal 3-5 kalimat."
python3 tools.py validate
```
Entri baru lahir `verified: false`; ubah ke `true` hanya setelah judul/tanggal
dicek ke sumber resmi. HTML tidak perlu diedit — `app.js` membaca `data.json`.

## Jalankan lokal
```bash
python3 -m http.server 8000
# buka http://localhost:8000
```
