# 📋 Panduan Setup — Sistem Penilaian LDP KKM

## Gambaran Keseluruhan Sistem

```
[index.html]  ←→  [Google Apps Script Web App]  ←→  [Google Sheets]
  Frontend              Backend / API                  Database
```

---

## ✅ LANGKAH 1: Sediakan Google Sheets

1. Buka [Google Sheets](https://sheets.google.com)
2. Klik **+ Spreadsheet kosong**
3. Namakannya: `LDP KKM Database`
4. Salin **ID Spreadsheet** dari URL:
   ```
   https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit
   ```

---

## ✅ LANGKAH 2: Sediakan Google Apps Script

1. Dalam Google Sheets, klik menu: **Extensions → Apps Script**
2. Padam semua kod sedia ada dalam `Code.gs`
3. **Salin semua kandungan** dari fail `gas/Code.gs` dalam projek ini ke dalam editor Apps Script
4. **Penting**: Tukar nilai `SPREADSHEET_ID` pada baris pertama:
   ```javascript
   const SPREADSHEET_ID = 'ID_ANDA_DI_SINI';
   ```
5. Klik **💾 Save** (Ctrl+S)

---

## ✅ LANGKAH 3: Deploy sebagai Web App

1. Klik butang **Deploy → New Deployment**
2. Pilih jenis: **Web App**
3. Tetapkan:
   - **Execute as**: `Me (akaun Google anda)`
   - **Who has access**: `Anyone`
4. Klik **Deploy**
5. **Salin URL** yang dipaparkan (bermula dengan `https://script.google.com/macros/s/...`)

---

## ✅ LANGKAH 4: Kemas kini URL dalam Web App

1. Buka fail `js/config.js` dalam projek ini
2. Cari baris ini:
   ```javascript
   GAS_URL: 'https://script.google.com/macros/s/MASUKKAN_URL_SCRIPT_ANDA/exec',
   ```
3. Gantikan URL placeholder dengan URL yang anda salin tadi

---

## ✅ LANGKAH 5: Inisialisasi Google Sheets

1. Buka `index.html` dalam pelayar web
2. Log masuk dengan mana-mana akaun sementara ATAU terus pergi ke URL GAS:
   ```
   [URL_GAS_ANDA]?action=initSheet
   ```
3. Ini akan mencipta semua tab/sheet yang diperlukan dan menambah akaun demo
4. Dalam sistem, log masuk sebagai Admin → **Urus Pengguna** → **🔧 Inisialisasi Sheets**

---

## 🔑 Akaun Demo (Selepas Inisialisasi)

| Peranan      | No. Pekerja | Kata Laluan |
|--------------|-------------|-------------|
| Admin        | admin001    | Admin@123   |
| Fasilitator  | fas001      | Fas@123     |
| Peserta      | pes001      | Pes@123     |

---

## 🏗️ Struktur Google Sheets (Auto-dicipta)

| Tab          | Kandungan |
|--------------|-----------|
| `Users`      | Akaun pengguna |
| `Kursus`     | Senarai kursus LDP |
| `Peserta`    | Rekod pendaftaran peserta |
| `PenilaianPeserta` | Markah pra/pasca ujian |
| `PenilaianFasilitator` | Rating Likert oleh peserta |
| `Maklumbalas` | Maklum balas program |

---

## 📂 Struktur Fail Projek

```
LDP sistem/
├── index.html              ← Buka ini dalam pelayar
├── css/
│   └── style.css           ← Tema KKM
├── js/
│   ├── config.js           ← ⚠️ Tukar URL GAS di sini
│   ├── api.js              ← Panggilan API
│   ├── auth.js             ← Pengesahan
│   ├── charts.js           ← Graf & carta
│   └── app.js              ← Logik utama SPA
└── gas/
    └── Code.gs             ← Salin ke Google Apps Script
```

---

## 🔧 Cara Menjalankan Sistem

### Cara 1: Terus dari fail (Paling Mudah)
Klik dua kali pada `index.html` untuk membukanya dalam pelayar.

> ⚠️ **Nota**: Jika CORS error berlaku, gunakan Cara 2.

### Cara 2: Gunakan Python Simple Server (Disyorkan)
```bash
# Dalam folder 'LDP sistem', buka PowerShell/CMD:
python -m http.server 8080

# Kemudian buka dalam pelayar:
# http://localhost:8080
```

### Cara 3: VS Code Live Server
Pasang extension "Live Server" dalam VS Code, kemudian klik kanan `index.html` → Open with Live Server.

---

## ❓ Soalan Lazim

### Ralat "CORS" atau "Failed to fetch"
- Pastikan GAS URL betul dalam `config.js`
- Semak semula deployment GAS: **Access: Anyone**
- Cuba jalankan dari localhost (Cara 2 atau 3)

### Ralat "SPREADSHEET_ID" atau "Spreadsheet not found"
- Pastikan ID dalam `Code.gs` adalah betul
- Pastikan akaun Google yang men-deploy GAS mempunyai akses kepada Spreadsheet

### Data tidak tersimpan
- Selepas ubah kod dalam Apps Script, perlu **deploy semula** (New Deployment)
- Jangan guna "Test Deployment", mesti guna "New Deployment"

---

## 🔒 Keselamatan

- Kata laluan disimpan sebagai hash MD5 (bukan plaintext)
- Sesi disimpan dalam `sessionStorage` (dipadam bila tab ditutup)
- Setiap endpoint disahkan mengikut peranan pengguna

---

*Dibangunkan dengan ❤️ untuk Kementerian Kesihatan Malaysia*
