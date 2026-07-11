// ============================================================
// KONFIGURASI — js/config.js
// PENTING: Tukar GAS_URL kepada URL Web App anda selepas deploy
// ============================================================

const CONFIG = {
  // Tampal URL Google Apps Script Web App di sini selepas deploy
  GAS_URL: 'https://script.google.com/macros/s/AKfycbxPW3riP3ElC54vV-IRrNEsYn_J1zRSwZuuMlC6xkDvwoabzWbI2mPmhTDWhI4f5SG5Jg/exec',

  APP_NAME: 'Sistem Penilaian LDP KKM',
  VERSION:  '1.0.0',
  ORG:      'Kementerian Kesihatan Malaysia',

  // Kunci session storage
  SESSION_KEY: 'ldp_kkm_user',

  // Skor minimum lulus
  MIN_LULUS: 60,

  // Kategori kursus
  KATEGORI_KURSUS: [
    'Perubatan & Klinikal',
    'Pengurusan & Pentadbiran',
    'ICT & Teknologi',
    'Keselamatan & Kesihatan',
    'Pembangunan Diri',
    'Kecemasan & Bencana',
    'Farmasi',
    'Kejururawatan',
    'Lain-lain'
  ],

  // Status kursus
  STATUS_KURSUS: {
    akan_datang: { label: 'Akan Datang', class: 'badge-akan_datang' },
    berjalan:    { label: 'Sedang Berjalan', class: 'badge-berjalan' },
    selesai:     { label: 'Selesai', class: 'badge-selesai' }
  },

  // Aspek penilaian fasilitator
  ASPEK_FASILITATOR: [
    'Penguasaan Isi Kandungan',
    'Kemahiran Penyampaian',
    'Interaksi dengan Peserta',
    'Penggunaan Bahan Bantu Mengajar',
    'Pengurusan Masa',
    'Keberkesanan Keseluruhan'
  ],

  // Aspek maklum balas program
  ASPEK_MAKLUMBALAS: [
    { key: 'skorKandungan',      label: 'Kandungan & Relevansi Kursus' },
    { key: 'skorMasa',           label: 'Kesesuaian Tempoh Masa' },
    { key: 'skorLogistik',       label: 'Kemudahan & Logistik' },
    { key: 'skorKeberkesanan',   label: 'Keberkesanan Keseluruhan' }
  ]
};
