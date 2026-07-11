// ============================================================
// API MODULE — js/api.js
// Semua panggilan ke Google Apps Script Web App
// ============================================================

const API = (() => {

  // Buat GET request ke GAS
  async function get(params) {
    const url = new URL(CONFIG.GAS_URL);
    Object.entries(params).forEach(([k, v]) => {
      url.searchParams.append(k, typeof v === 'object' ? JSON.stringify(v) : v);
    });

    const res = await fetch(url.toString(), {
      method: 'GET',
      mode: 'cors',
      cache: 'no-cache'
    });

    if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
    return await res.json();
  }

  // Buat write request (via GET dengan subAction)
  async function write(subAction, data) {
    return get({
      action: 'saveData',
      subAction,
      data: JSON.stringify(data)
    });
  }

  return {

    // ── Auth ──────────────────────────────────────────────
    async login(nopekerja, password) {
      return get({ action: 'login', nopekerja, password });
    },

    // ── Init Sheets ───────────────────────────────────────
    async initSheet() {
      return get({ action: 'initSheet' });
    },

    // ── Dashboard ─────────────────────────────────────────
    async getDashboardStats(userId, peranan) {
      return get({ action: 'getDashboardStats', userId, peranan });
    },

    // ── Kursus ────────────────────────────────────────────
    async getKursus(filters = {}) {
      return get({ action: 'getKursus', ...filters });
    },

    async addKursus(data) {
      return write('addKursus', data);
    },

    async updateKursus(data) {
      return write('updateKursus', data);
    },

    async deleteKursus(kursusId) {
      return get({ action: 'saveData', subAction: 'deleteKursus', kursusId });
    },

    // ── Peserta ───────────────────────────────────────────
    async getPeserta(filters = {}) {
      return get({ action: 'getPeserta', ...filters });
    },

    async addPeserta(data) {
      return write('addPeserta', data);
    },

    async removePeserta(pesertaId) {
      return get({ action: 'saveData', subAction: 'removePeserta', pesertaId });
    },

    async updateKehadiran(data) {
      return write('updateKehadiran', data);
    },

    // ── Users ─────────────────────────────────────────────
    async getUsers(filters = {}) {
      return get({ action: 'getUsers', ...filters });
    },

    async addUser(data) {
      return write('addUser', data);
    },

    async updateUser(data) {
      return write('updateUser', data);
    },

    async deleteUser(userId) {
      return get({ action: 'saveData', subAction: 'deleteUser', userId });
    },

    // ── Penilaian Peserta ─────────────────────────────────
    async getPenilaianPeserta(filters = {}) {
      return get({ action: 'getPenilaianPeserta', ...filters });
    },

    async savePenilaianPeserta(data) {
      return write('savePenilaianPeserta', data);
    },

    // ── Penilaian Fasilitator ─────────────────────────────
    async getPenilaianFasilitator(filters = {}) {
      return get({ action: 'getPenilaianFas', ...filters });
    },

    async savePenilaianFasilitator(data) {
      return write('savePenilaianFas', data);
    },

    // ── Maklum Balas ──────────────────────────────────────
    async getMaklumbalas(filters = {}) {
      return get({ action: 'getMaklumbalas', ...filters });
    },

    async saveMaklumbalas(data) {
      return write('saveMaklumbalas', data);
    },

    // ── Laporan ───────────────────────────────────────────
    async getLaporan(filters = {}) {
      return get({ action: 'getLaporan', ...filters });
    }
  };
})();
