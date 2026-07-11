// ============================================================
// MAIN APP — js/app.js
// SPA Router + All View Renderers
// ============================================================

// ── State ────────────────────────────────────────────────────
let currentView   = null;
let currentParams = {};

// ── Init ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  Auth.init();
  if (Auth.isLoggedIn()) {
    showApp();
    navigate('dashboard');
  } else {
    showLogin();
  }
});

// ── Show/Hide App Shell ───────────────────────────────────────
function showLogin() {
  document.getElementById('app-shell').style.display = 'none';
  document.getElementById('login-page').style.display = 'flex';
}

function showApp() {
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('app-shell').style.display  = 'flex';
  renderSidebar();
  renderUserInfo();
}

// ── ROUTER ────────────────────────────────────────────────────
function navigate(view, params = {}) {
  currentView   = view;
  currentParams = params;

  Charts.destroyAll();

  const content = document.getElementById('main-content');
  content.innerHTML = loadingHTML('Memuatkan...');

  // Update nav active
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });

  // Close sidebar on mobile
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('visible');

  switch (view) {
    case 'dashboard':              renderDashboard(); break;
    case 'kursus':                 renderKursus(); break;
    case 'peserta':                renderPeserta(params); break;
    case 'penilaian-peserta':      renderPenilaianPeserta(params); break;
    case 'penilaian-fasilitator':  renderPenilaianFasilitator(params); break;
    case 'maklumbalas':            renderMaklumbalas(params); break;
    case 'laporan':                renderLaporan(); break;
    case 'pengguna':               renderPengguna(); break;
    default: content.innerHTML = '<p>Halaman tidak dijumpai.</p>';
  }
}

// ── SIDEBAR ───────────────────────────────────────────────────
function renderSidebar() {
  const user  = Auth.getUser();
  const peranan = user?.peranan || 'peserta';

  const allNavItems = [
    { view: 'dashboard', icon: '📊', label: 'Dashboard', roles: ['admin','fasilitator','peserta'] },
    { view: 'kursus',    icon: '📚', label: 'Kursus LDP', roles: ['admin','fasilitator','peserta'] },
    { section: 'Penilaian' },
    { view: 'penilaian-peserta',     icon: '📝', label: 'Nilai Peserta',      roles: ['admin','fasilitator'] },
    { view: 'penilaian-fasilitator', icon: '⭐', label: 'Nilai Fasilitator',  roles: ['peserta'] },
    { view: 'maklumbalas',           icon: '💬', label: 'Maklum Balas',        roles: ['peserta'] },
    { section: 'Laporan' },
    { view: 'laporan',   icon: '📈', label: 'Laporan & Analitik', roles: ['admin','fasilitator'] },
    { section: 'Pentadbiran' },
    { view: 'pengguna',  icon: '👥', label: 'Urus Pengguna', roles: ['admin'] }
  ];

  const navHTML = allNavItems
    .filter(item => !item.roles || item.roles.includes(peranan))
    .map(item => {
      if (item.section) {
        return `<div class="nav-section-label">${item.section}</div>`;
      }
      return `
        <div class="nav-item" data-view="${item.view}" onclick="navigate('${item.view}')">
          <span class="nav-icon">${item.icon}</span>
          <span>${item.label}</span>
        </div>`;
    }).join('');

  document.getElementById('sidebar-nav').innerHTML = navHTML;
}

function renderUserInfo() {
  const user = Auth.getUser();
  if (!user) return;

  const initial = (user.nama || 'U').charAt(0).toUpperCase();
  const badgeClass = `badge-${user.peranan}`;
  const roleLabel  = { admin: 'Admin', fasilitator: 'Fasilitator', peserta: 'Peserta' }[user.peranan] || user.peranan;

  document.getElementById('sidebar-user').innerHTML = `
    <div class="user-info">
      <div class="user-avatar">${initial}</div>
      <div class="user-detail">
        <h4>${user.nama}</h4>
        <span class="badge ${badgeClass}">${roleLabel}</span>
      </div>
    </div>`;

  document.getElementById('topbar-title').textContent = CONFIG.APP_NAME;
}

// ── LOGIN & REGISTER ──────────────────────────────────────────
function toggleLoginForm(showLogin) {
  const loginForm = document.getElementById('login-form');
  const regForm = document.getElementById('register-form');
  const demoBox = document.getElementById('demo-creds-box');
  const errEl = document.getElementById('login-error');
  const succEl = document.getElementById('login-success');

  errEl.style.display = 'none';
  succEl.style.display = 'none';

  if (showLogin) {
    loginForm.style.display = 'block';
    regForm.style.display = 'none';
    if (demoBox) demoBox.style.display = 'block';
  } else {
    loginForm.style.display = 'none';
    regForm.style.display = 'block';
    if (demoBox) demoBox.style.display = 'none';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-register');
  const errEl = document.getElementById('login-error');
  const succEl = document.getElementById('login-success');

  errEl.style.display = 'none';
  succEl.style.display = 'none';

  const nopekerja = document.getElementById('reg-nopekerja').value.trim();
  const nama = document.getElementById('reg-nama').value.trim();
  const emel = document.getElementById('reg-emel').value.trim();
  const jabatan = document.getElementById('reg-jabatan').value.trim();
  const password = document.getElementById('reg-password').value;

  if (password.length < 6) {
    showLoginError('Kata laluan mestilah sekurang-kurangnya 6 aksara.');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner" style="width:18px;height:18px;border-width:2px;display:inline-block;vertical-align:middle;margin-right:6px;"></span> Mendaftar...';

  try {
    const res = await API.addUser({
      nopekerja,
      nama,
      emel,
      jabatan,
      password,
      peranan: 'peserta' // auto peranan peserta
    });

    if (res.success) {
      succEl.textContent = 'Pendaftaran berjaya! Sila log masuk dengan No. Pekerja anda.';
      succEl.style.display = 'block';
      document.getElementById('register-form').reset();
      setTimeout(() => {
        toggleLoginForm(true);
      }, 2000);
    } else {
      showLoginError(res.message || 'Pendaftaran gagal.');
    }
  } catch (err) {
    showLoginError('Ralat sambungan: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = 'Daftar Sekarang';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-login');
  const nopekerja = document.getElementById('nopekerja').value.trim();
  const password  = document.getElementById('password').value;
  const errEl = document.getElementById('login-error');
  const succEl = document.getElementById('login-success');

  if (!nopekerja || !password) {
    showLoginError('Sila isi semua medan.');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<span class="spinner" style="width:18px;height:18px;border-width:2px;display:inline-block;vertical-align:middle;margin-right:6px;"></span> Log masuk...';
  errEl.style.display = 'none';
  succEl.style.display = 'none';

  try {
    const res = await Auth.login(nopekerja, password);
    if (res.success) {
      showApp();
      navigate('dashboard');
      showToast('Selamat datang, ' + res.user.nama + '!', 'success');
    } else {
      showLoginError(res.message || 'Log masuk gagal.');
    }
  } catch (err) {
    showLoginError('Ralat sambungan. Semak URL GAS dalam config.js. (' + err.message + ')');
  } finally {
    btn.disabled = false;
    btn.innerHTML = 'Log Masuk';
  }
}

function showLoginError(msg) {
  const el = document.getElementById('login-error');
  el.textContent = msg;
  el.style.display = 'block';
}

// ── DASHBOARD ─────────────────────────────────────────────────
async function renderDashboard() {
  const user = Auth.getUser();
  const content = document.getElementById('main-content');

  try {
    const res = await API.getDashboardStats(user.id, user.peranan);
    if (!res.success) throw new Error(res.message);

    const d = res.data;

    let statsHTML = '';
    let bodyHTML  = '';

    if (user.peranan === 'admin') {
      statsHTML = `
        <div class="stats-grid">
          ${statCard('📚', 'Jumlah Kursus',       d.jumlahKursus || 0,        'blue',   `${d.kursusAktif||0} sedang berjalan`)}
          ${statCard('👥', 'Jumlah Peserta',       d.jumlahPeserta || 0,       'gold',   `${d.pesertaLulus||0} lulus`)}
          ${statCard('✅', 'Peserta Lulus',        d.pesertaLulus || 0,        'green',  `Skor purata: ${d.purataSkorPasca||'—'}`)}
          ${statCard('❌', 'Peserta Gagal',        d.pesertaGagal || 0,        'red',    '')}
          ${statCard('📝', 'Jumlah Penilaian',     d.jumlahPenilaian || 0,     'purple', '')}
          ${statCard('💬', 'Maklum Balas Diterima', d.jumlahMaklumbalas || 0,   'teal',   '')}
        </div>`;

      bodyHTML = `
        <div class="card">
          <div class="card-header">
            <div class="card-title">🎯 Status Kursus</div>
            <button class="btn btn-sm btn-blue" onclick="navigate('kursus')">Lihat Semua Kursus →</button>
          </div>
          <div class="card-body">
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;text-align:center;">
              ${miniStatBox('Akan Datang', d.kursusAkanDatang||0, '#f59e0b')}
              ${miniStatBox('Sedang Berjalan', d.kursusAktif||0, '#3b82f6')}
              ${miniStatBox('Selesai', d.kursusSelesai||0, '#10b981')}
            </div>
          </div>
        </div>`;

    } else if (user.peranan === 'fasilitator') {
      statsHTML = `
        <div class="stats-grid">
          ${statCard('📚', 'Kursus Saya',       d.jumlahKursus||0,   'blue',  `${d.kursusAktif||0} sedang berjalan`)}
          ${statCard('👥', 'Jumlah Peserta',    d.jumlahPeserta||0,  'gold',  '')}
          ${statCard('✅', 'Peserta Lulus',     d.pesertaLulus||0,   'green', '')}
          ${statCard('❌', 'Peserta Gagal',     d.pesertaGagal||0,   'red',   '')}
          ${statCard('⏳', 'Belum Dinilai',     d.belumDinilai||0,   'purple','Perlu penilaian')}
        </div>`;

      bodyHTML = `
        <div class="card">
          <div class="card-header">
            <div class="card-title">⚡ Tindakan Pantas</div>
          </div>
          <div class="card-body" style="display:flex;gap:12px;flex-wrap:wrap;">
            <button class="btn btn-blue" onclick="navigate('penilaian-peserta')">📝 Nilai Peserta</button>
            <button class="btn btn-gold" onclick="navigate('laporan')">📈 Lihat Laporan</button>
            <button class="btn btn-ghost" onclick="navigate('kursus')">📚 Kursus Saya</button>
          </div>
        </div>`;

    } else {
      // Peserta
      statsHTML = `
        <div class="stats-grid">
          ${statCard('📚', 'Kursus Didaftar',   d.jumlahKursusDaftar||0, 'blue',  `${d.kursusSelesai||0} selesai`)}
          ${statCard('✅', 'Kursus Lulus',      d.jumlahLulus||0,        'green', '')}
          ${statCard('📊', 'Purata Skor',       d.purataSkor||'—',       'gold',  'Pasca Ujian')}
          ${statCard('💬', 'Maklum Balas Diisi',d.maklumbalasIsi||0,     'teal',  '')}
        </div>`;

      bodyHTML = `
        <div class="card">
          <div class="card-header">
            <div class="card-title">⚡ Tindakan Pantas</div>
          </div>
          <div class="card-body" style="display:flex;gap:12px;flex-wrap:wrap;">
            <button class="btn btn-blue" onclick="navigate('kursus')">📚 Lihat Kursus Saya</button>
            <button class="btn btn-gold" onclick="navigate('penilaian-fasilitator')">⭐ Nilai Fasilitator</button>
            <button class="btn btn-ghost" onclick="navigate('maklumbalas')">💬 Isi Maklum Balas</button>
          </div>
        </div>`;
    }

    content.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h2>👋 Selamat Datang, ${user.nama.split(' ')[0]}!</h2>
          <p>${CONFIG.ORG} — ${new Date().toLocaleDateString('ms-MY', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
        </div>
      </div>
      ${statsHTML}
      ${bodyHTML}`;

  } catch (err) {
    content.innerHTML = errorHTML('Gagal memuatkan dashboard.', err.message);
  }
}

// ── KURSUS ────────────────────────────────────────────────────
async function renderKursus() {
  const user    = Auth.getUser();
  const content = document.getElementById('main-content');
  const isAdmin = Auth.hasRole('admin');
  const isFas   = Auth.hasRole('fasilitator');

  try {
    const filters = isFas ? { fasilitatorId: user.id } : {};
    const [kursusRes, usersRes] = await Promise.all([
      API.getKursus(filters),
      isAdmin ? API.getUsers({ peranan: 'fasilitator' }) : Promise.resolve({ success: true, data: [] })
    ]);

    if (!kursusRes.success) throw new Error(kursusRes.message);
    const kursus    = kursusRes.data || [];
    const fasilitatorsAll = usersRes.data || [];

    const renderTable = (data) => {
      if (!data.length) return emptyHTML('Tiada kursus dijumpai', 'Cuba ubah carian atau tambah kursus baru');

      return `
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nama Kursus</th>
                <th>Tarikh</th>
                <th>Lokasi</th>
                <th>Fasilitator</th>
                <th>Kapasiti</th>
                <th>Status</th>
                <th>Tindakan</th>
              </tr>
            </thead>
            <tbody>
              ${data.map((k, i) => `
                <tr>
                  <td class="text-muted">${i+1}</td>
                  <td>
                    <div class="font-bold">${esc(k.nama)}</div>
                    <div class="text-small text-muted">${esc(k.kategori||'')}</div>
                  </td>
                  <td>
                    <div>${formatDate(k.tarikhMula)}</div>
                    <div class="text-small text-muted">hingga ${formatDate(k.tarikhTamat)}</div>
                  </td>
                  <td>${esc(k.lokasi)}</td>
                  <td>${esc(k.fasilitatorNama||'-')}</td>
                  <td>${k.kapasiti} orang</td>
                  <td><span class="badge ${CONFIG.STATUS_KURSUS[k.status]?.class||''}">${CONFIG.STATUS_KURSUS[k.status]?.label||k.status}</span></td>
                  <td>
                    <div class="d-flex gap-8">
                      ${Auth.hasRole('admin','fasilitator') ? `<button class="btn btn-xs btn-blue" onclick="navigate('peserta', {kursusId:'${k.id}',kursusNama:'${esc(k.nama)}'})">👥 Peserta</button>` : ''}
                      ${isAdmin ? `
                        <button class="btn btn-xs btn-ghost" onclick="showModalKursus(${JSON.stringify(JSON.stringify(k))})">✏️</button>
                        <button class="btn btn-xs btn-danger" onclick="deleteKursus('${k.id}','${esc(k.nama)}')">🗑️</button>
                      ` : ''}
                      ${Auth.hasRole('peserta') ? `<button class="btn btn-xs btn-blue" onclick="navigate('penilaian-fasilitator',{kursusId:'${k.id}',kursusNama:'${esc(k.nama)}',fasilitatorId:'${k.fasilitatorId}',fasilitatorNama:'${esc(k.fasilitatorNama)}'})">⭐ Nilai</button>` : ''}
                    </div>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    };

    let filtered = kursus;

    content.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h2>📚 Senarai Kursus LDP</h2>
          <p>${kursus.length} kursus dijumpai</p>
        </div>
        <div class="d-flex gap-8">
          ${isAdmin ? `<button class="btn btn-blue" onclick="showModalKursus(null, ${JSON.stringify(JSON.stringify(fasilitatorsAll))})">+ Tambah Kursus</button>` : ''}
        </div>
      </div>

      <div class="toolbar">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input type="text" id="carian-kursus" placeholder="Cari nama kursus..." oninput="filterKursus()">
        </div>
        <select class="filter-select" id="filter-status" onchange="filterKursus()">
          <option value="">Semua Status</option>
          <option value="akan_datang">Akan Datang</option>
          <option value="berjalan">Sedang Berjalan</option>
          <option value="selesai">Selesai</option>
        </select>
        <select class="filter-select" id="filter-kategori" onchange="filterKursus()">
          <option value="">Semua Kategori</option>
          ${CONFIG.KATEGORI_KURSUS.map(k => `<option value="${k}">${k}</option>`).join('')}
        </select>
      </div>

      <div class="card">
        <div id="kursus-table-body">
          ${renderTable(kursus)}
        </div>
      </div>`;

    // Store kursus data for filtering
    window._kursusData = kursus;
    window._kursusRenderFn = renderTable;
    window._fasilitatorsAll = fasilitatorsAll;

  } catch (err) {
    content.innerHTML = errorHTML('Gagal memuatkan senarai kursus.', err.message);
  }
}

function filterKursus() {
  const q     = document.getElementById('carian-kursus')?.value.toLowerCase() || '';
  const stat  = document.getElementById('filter-status')?.value || '';
  const kat   = document.getElementById('filter-kategori')?.value || '';

  let data = window._kursusData || [];
  if (q)    data = data.filter(k => k.nama.toLowerCase().includes(q));
  if (stat) data = data.filter(k => k.status === stat);
  if (kat)  data = data.filter(k => k.kategori === kat);

  document.getElementById('kursus-table-body').innerHTML = window._kursusRenderFn(data);
}

// Modal Tambah/Edit Kursus
function showModalKursus(kursusJsonStr, fasJsonStr) {
  const k   = kursusJsonStr ? JSON.parse(kursusJsonStr) : null;
  const fas = fasJsonStr ? JSON.parse(fasJsonStr) : (window._fasilitatorsAll || []);
  const isEdit = !!k;

  const modal = createModal('modal-kursus', isEdit ? '✏️ Kemaskini Kursus' : '+ Tambah Kursus Baru', `
    <form id="form-kursus" onsubmit="submitKursus(event)">
      <div class="form-group">
        <label class="form-label">Nama Kursus *</label>
        <input class="form-control" id="kursus-nama" required value="${esc(k?.nama||'')}">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Tarikh Mula *</label>
          <input type="date" class="form-control" id="kursus-tarikhMula" required value="${k?.tarikhMula||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Tarikh Tamat *</label>
          <input type="date" class="form-control" id="kursus-tarikhTamat" required value="${k?.tarikhTamat||''}">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Lokasi *</label>
        <input class="form-control" id="kursus-lokasi" required value="${esc(k?.lokasi||'')}">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Fasilitator</label>
          <select class="form-control" id="kursus-fasilitatorId">
            <option value="">-- Pilih Fasilitator --</option>
            ${fas.map(f => `<option value="${f.id}" ${k?.fasilitatorId===f.id?'selected':''}>${esc(f.nama)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Kapasiti (orang)</label>
          <input type="number" class="form-control" id="kursus-kapasiti" min="1" value="${k?.kapasiti||30}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Kategori</label>
          <select class="form-control" id="kursus-kategori">
            <option value="">-- Pilih Kategori --</option>
            ${CONFIG.KATEGORI_KURSUS.map(c => `<option value="${c}" ${k?.kategori===c?'selected':''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select class="form-control" id="kursus-status">
            <option value="akan_datang" ${k?.status==='akan_datang'?'selected':''}>Akan Datang</option>
            <option value="berjalan"    ${k?.status==='berjalan'?'selected':''}>Sedang Berjalan</option>
            <option value="selesai"     ${k?.status==='selesai'?'selected':''}>Selesai</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Deskripsi</label>
        <textarea class="form-control" id="kursus-deskripsi">${esc(k?.deskripsi||'')}</textarea>
      </div>
      ${isEdit ? `<input type="hidden" id="kursus-id" value="${k.id}">` : ''}
    </form>
  `, `
    <button class="btn btn-ghost" onclick="closeModal('modal-kursus')">Batal</button>
    <button class="btn btn-blue" onclick="document.getElementById('form-kursus').requestSubmit()">${isEdit ? 'Kemaskini' : 'Simpan Kursus'}</button>
  `);

  document.body.appendChild(modal);
}

async function submitKursus(e) {
  e.preventDefault();
  const id = document.getElementById('kursus-id')?.value;
  const data = {
    id,
    nama:          document.getElementById('kursus-nama').value,
    tarikhMula:    document.getElementById('kursus-tarikhMula').value,
    tarikhTamat:   document.getElementById('kursus-tarikhTamat').value,
    lokasi:        document.getElementById('kursus-lokasi').value,
    fasilitatorId: document.getElementById('kursus-fasilitatorId').value,
    kapasiti:      document.getElementById('kursus-kapasiti').value,
    kategori:      document.getElementById('kursus-kategori').value,
    status:        document.getElementById('kursus-status').value,
    deskripsi:     document.getElementById('kursus-deskripsi').value
  };

  try {
    const res = id ? await API.updateKursus(data) : await API.addKursus(data);
    if (res.success) {
      closeModal('modal-kursus');
      showToast(res.message, 'success');
      navigate('kursus');
    } else {
      showToast(res.message, 'error');
    }
  } catch (err) {
    showToast('Ralat: ' + err.message, 'error');
  }
}

async function deleteKursus(id, nama) {
  if (!confirm(`Padam kursus "${nama}"? Tindakan ini tidak boleh dibatalkan.`)) return;
  try {
    const res = await API.deleteKursus(id);
    showToast(res.success ? res.message : res.message, res.success ? 'success' : 'error');
    if (res.success) navigate('kursus');
  } catch (err) { showToast('Ralat: ' + err.message, 'error'); }
}

// ── PESERTA ───────────────────────────────────────────────────
async function renderPeserta(params) {
  const { kursusId, kursusNama } = params;
  const content = document.getElementById('main-content');
  const isAdmin = Auth.hasRole('admin');
  const isFas   = Auth.hasRole('fasilitator','admin');

  try {
    const [pesertaRes, usersRes] = await Promise.all([
      API.getPeserta({ kursusId }),
      isAdmin ? API.getUsers({ peranan: 'peserta' }) : Promise.resolve({ success: true, data: [] })
    ]);

    const peserta = pesertaRes.data || [];
    const allPeserta = usersRes.data || [];
    const kursusNamaDisplay = kursusNama || 'Kursus';

    const tableHTML = (data) => {
      if (!data.length) return emptyHTML('Tiada peserta didaftarkan', 'Tambah peserta untuk kursus ini');
      return `
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>No. Pekerja</th>
                <th>Nama</th>
                <th>Jabatan</th>
                <th>Kehadiran</th>
                <th>Status</th>
                ${isFas ? '<th>Kehadiran Toggle</th>' : ''}
                <th>Tindakan</th>
              </tr>
            </thead>
            <tbody>
              ${data.map((p, i) => `
                <tr id="row-${p.id}">
                  <td class="text-muted">${i+1}</td>
                  <td>${esc(p.nopekerja)}</td>
                  <td class="font-bold">${esc(p.nama)}</td>
                  <td>${esc(p.jabatan)}</td>
                  <td>
                    <div style="display:flex;align-items:center;gap:8px;">
                      <div class="progress-bar" style="width:80px;">
                        <div class="progress-fill ${parseFloat(p.kehadiran)>=80?'green':parseFloat(p.kehadiran)>=60?'gold':'danger'}" style="width:${Math.min(parseFloat(p.kehadiran)||0,100)}%"></div>
                      </div>
                      <span class="text-small">${parseFloat(p.kehadiran)||0}%</span>
                    </div>
                  </td>
                  <td><span class="badge badge-${p.statusLulus}">${statusLabel(p.statusLulus)}</span></td>
                  ${isFas ? `
                    <td>
                      <select class="filter-select" style="font-size:12px;padding:5px 28px 5px 8px;" onchange="updateKehadiran('${p.id}',this.value)">
                        <option value="">-- Kemaskini --</option>
                        <option value="100">Hadir Penuh (100%)</option>
                        <option value="80">Hadir 80%</option>
                        <option value="60">Hadir 60%</option>
                        <option value="0">Tidak Hadir (0%)</option>
                      </select>
                    </td>` : ''}
                  <td>
                    <div class="d-flex gap-8">
                      ${isFas ? `<button class="btn btn-xs btn-blue" onclick="navigate('penilaian-peserta',{kursusId:'${kursusId}',kursusNama:'${esc(kursusNamaDisplay)}',pesertaId:'${p.userId}',pesertaNama:'${esc(p.nama)}'})">📝 Nilai</button>` : ''}
                      ${isAdmin ? `<button class="btn btn-xs btn-danger" onclick="removePeserta('${p.id}','${esc(p.nama)}')">🗑️</button>` : ''}
                    </div>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    };

    content.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h2>👥 Peserta Kursus</h2>
          <p>📚 ${esc(kursusNamaDisplay)} — ${peserta.length} peserta</p>
        </div>
        <div class="d-flex gap-8">
          <button class="btn btn-ghost" onclick="navigate('kursus')">← Kembali</button>
          ${isAdmin ? `<button class="btn btn-blue" onclick="showModalTambahPeserta('${kursusId}', ${JSON.stringify(JSON.stringify(allPeserta))})">+ Daftar Peserta</button>` : ''}
          ${isFas ? `<button class="btn btn-gold" onclick="navigate('penilaian-peserta',{kursusId:'${kursusId}',kursusNama:'${esc(kursusNamaDisplay)}'})">📝 Nilai Semua</button>` : ''}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">📋 Senarai Peserta</div>
          <div class="d-flex gap-8">
            <span class="badge badge-lulus">${peserta.filter(p=>p.statusLulus==='lulus').length} Lulus</span>
            <span class="badge badge-gagal">${peserta.filter(p=>p.statusLulus==='gagal').length} Gagal</span>
            <span class="badge badge-belum">${peserta.filter(p=>p.statusLulus==='belum').length} Belum</span>
          </div>
        </div>
        <div id="peserta-table">${tableHTML(peserta)}</div>
      </div>`;

    window._pesertaData = peserta;

  } catch (err) {
    content.innerHTML = errorHTML('Gagal memuatkan senarai peserta.', err.message);
  }
}

function showModalTambahPeserta(kursusId, allPesertaJsonStr) {
  const all = JSON.parse(allPesertaJsonStr);
  createModal('modal-peserta', '+ Daftar Peserta', `
    <div class="form-group">
      <label class="form-label">Pilih Peserta</label>
      <select class="form-control" id="select-peserta" style="height:200px;" multiple>
        ${all.map(u => `<option value="${u.id}">${esc(u.nopekerja)} — ${esc(u.nama)} (${esc(u.jabatan)})</option>`).join('')}
      </select>
      <div class="text-small text-muted mt-16">Tahan Ctrl untuk pilih berbilang peserta</div>
    </div>
  `, `
    <button class="btn btn-ghost" onclick="closeModal('modal-peserta')">Batal</button>
    <button class="btn btn-blue" onclick="submitTambahPeserta('${kursusId}')">Daftar Peserta</button>
  `);
  document.body.appendChild(document.getElementById('modal-peserta')?.parentElement || document.querySelector('.modal-overlay'));
}

async function submitTambahPeserta(kursusId) {
  const sel = document.getElementById('select-peserta');
  const selected = Array.from(sel.selectedOptions).map(o => o.value);
  if (!selected.length) { showToast('Sila pilih sekurang-kurangnya seorang peserta', 'warning'); return; }

  let ok = 0, fail = 0;
  for (const userId of selected) {
    try {
      const res = await API.addPeserta({ kursusId, userId });
      res.success ? ok++ : fail++;
    } catch { fail++; }
  }

  closeModal('modal-peserta');
  showToast(`${ok} peserta berjaya didaftarkan${fail ? `, ${fail} gagal` : ''}`, ok ? 'success' : 'error');
  navigate('peserta', currentParams);
}

async function removePeserta(id, nama) {
  if (!confirm(`Keluarkan "${nama}" daripada kursus ini?`)) return;
  try {
    const res = await API.removePeserta(id);
    showToast(res.message, res.success ? 'success' : 'error');
    if (res.success) navigate('peserta', currentParams);
  } catch (err) { showToast(err.message, 'error'); }
}

async function updateKehadiran(pesertaRecordId, peratus) {
  if (!peratus) return;
  const statusLulus = parseFloat(peratus) >= 60 ? 'lulus' : 'gagal';
  try {
    const res = await API.updateKehadiran({ id: pesertaRecordId, kehadiran: peratus, statusLulus });
    if (res.success) {
      showToast('Kehadiran dikemaskini', 'success');
      navigate('peserta', currentParams);
    } else { showToast(res.message, 'error'); }
  } catch (err) { showToast(err.message, 'error'); }
}

// ── PENILAIAN PESERTA (Fasilitator) ──────────────────────────
async function renderPenilaianPeserta(params) {
  const { kursusId, kursusNama, pesertaId, pesertaNama } = params;
  const user    = Auth.getUser();
  const content = document.getElementById('main-content');

  try {
    const [kursusRes, pesertaRes] = await Promise.all([
      kursusId ? Promise.resolve(null) : API.getKursus(Auth.hasRole('fasilitator') ? { fasilitatorId: user.id } : {}),
      kursusId && pesertaId ? API.getPenilaianPeserta({ kursusId, pesertaId }) : Promise.resolve({ success:true, data:[] })
    ]);

    // If no kursus selected, show selector
    if (!kursusId) {
      const kursus = kursusRes?.data || [];
      content.innerHTML = `
        <div class="page-header">
          <div class="page-header-left"><h2>📝 Penilaian Peserta</h2><p>Pilih kursus untuk nilai peserta</p></div>
        </div>
        <div class="card">
          <div class="card-body">
            ${kursus.length ? kursus.map(k => `
              <div style="padding:14px;border:1px solid var(--border);border-radius:10px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;transition:all .2s;" onmouseover="this.style.borderColor='var(--primary)'" onmouseout="this.style.borderColor='var(--border)'" onclick="navigate('peserta',{kursusId:'${k.id}',kursusNama:'${esc(k.nama)}'})">
                <div>
                  <div class="font-bold">${esc(k.nama)}</div>
                  <div class="text-small text-muted">${formatDate(k.tarikhMula)} — ${esc(k.lokasi)}</div>
                </div>
                <span class="badge ${CONFIG.STATUS_KURSUS[k.status]?.class}">${CONFIG.STATUS_KURSUS[k.status]?.label||k.status}</span>
              </div>`).join('') : emptyHTML('Tiada kursus', 'Anda belum ditetapkan kepada mana-mana kursus')}
          </div>
        </div>`;
      return;
    }

    // Show penilaian form
    const existing = pesertaRes.data?.[0] || null;

    content.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h2>📝 Borang Penilaian Peserta</h2>
          <p>📚 ${esc(kursusNama||kursusId)}${pesertaNama ? ` — 👤 ${esc(pesertaNama)}` : ''}</p>
        </div>
        <button class="btn btn-ghost" onclick="navigate('peserta',currentParams)">← Kembali</button>
      </div>

      ${!pesertaId ? `
        <div class="alert alert-info">ℹ️ Pilih peserta dari halaman senarai peserta untuk mengisi penilaian individu.</div>
        <button class="btn btn-blue" onclick="navigate('peserta',{kursusId:'${kursusId}',kursusNama:'${esc(kursusNama)}'})">👥 Pergi ke Senarai Peserta</button>
      ` : `
        ${existing ? `<div class="alert alert-warning">⚠️ Penilaian sedia ada. Mengisi borang ini akan mengemaskini rekod.</div>` : ''}
        <div class="card">
          <div class="card-header">
            <div class="card-title">📊 Markah Ujian & Penilaian</div>
          </div>
          <div class="card-body">
            <form id="form-penilaian-peserta" onsubmit="submitPenilaianPeserta(event)">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Skor Pra-Ujian (0–100)</label>
                  <input type="number" class="form-control" id="pp-skorPra" min="0" max="100" value="${existing?.skorPra||0}" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Skor Pasca-Ujian (0–100) *</label>
                  <input type="number" class="form-control" id="pp-skorPasca" min="0" max="100" value="${existing?.skorPasca||0}" required oninput="updateStatusPreview()">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Skor Tugasan/Projek (0–100)</label>
                  <input type="number" class="form-control" id="pp-skorTugasan" min="0" max="100" value="${existing?.skorTugasan||0}">
                </div>
                <div class="form-group">
                  <label class="form-label">Peratusan Kehadiran (%)</label>
                  <input type="number" class="form-control" id="pp-kehadiran" min="0" max="100" value="${existing?.peratusanKehadiran||0}">
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Ulasan Fasilitator</label>
                <textarea class="form-control" id="pp-ulasan">${esc(existing?.ulasan||'')}</textarea>
              </div>
              <div id="status-preview" style="padding:14px;border-radius:10px;background:var(--bg);text-align:center;margin-bottom:16px;">
                <span style="font-size:14px;">Status: </span>
                <span id="status-badge" class="badge ${parseFloat(existing?.skorPasca||0)>=60?'badge-lulus':'badge-gagal'}">
                  ${parseFloat(existing?.skorPasca||0)>=60?'✅ LULUS':'❌ GAGAL'}
                </span>
                <span class="text-small text-muted" style="margin-left:8px;">(Minimum: 60 markah)</span>
              </div>
              <input type="hidden" id="pp-kursusId" value="${kursusId}">
              <input type="hidden" id="pp-pesertaId" value="${pesertaId}">
              <input type="hidden" id="pp-fasilitatorId" value="${user.id}">
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" onclick="navigate('peserta',{kursusId:'${kursusId}',kursusNama:'${esc(kursusNama)}'})">Batal</button>
            <button class="btn btn-blue btn-lg" onclick="document.getElementById('form-penilaian-peserta').requestSubmit()">💾 Simpan Penilaian</button>
          </div>
        </div>
      `}`;

  } catch (err) {
    content.innerHTML = errorHTML('Gagal memuatkan borang penilaian.', err.message);
  }
}

function updateStatusPreview() {
  const skor = parseFloat(document.getElementById('pp-skorPasca')?.value || 0);
  const badge = document.getElementById('status-badge');
  if (badge) {
    badge.className = `badge ${skor >= 60 ? 'badge-lulus' : 'badge-gagal'}`;
    badge.textContent = skor >= 60 ? '✅ LULUS' : '❌ GAGAL';
  }
}

async function submitPenilaianPeserta(e) {
  e.preventDefault();
  const data = {
    kursusId:            document.getElementById('pp-kursusId').value,
    pesertaId:           document.getElementById('pp-pesertaId').value,
    fasilitatorId:       document.getElementById('pp-fasilitatorId').value,
    skorPra:             document.getElementById('pp-skorPra').value,
    skorPasca:           document.getElementById('pp-skorPasca').value,
    skorTugasan:         document.getElementById('pp-skorTugasan').value,
    peratusanKehadiran:  document.getElementById('pp-kehadiran').value,
    ulasan:              document.getElementById('pp-ulasan').value
  };

  try {
    const res = await API.savePenilaianPeserta(data);
    if (res.success) {
      showToast(res.message, 'success');
      navigate('peserta', { kursusId: data.kursusId, kursusNama: currentParams.kursusNama });
    } else { showToast(res.message, 'error'); }
  } catch (err) { showToast('Ralat: ' + err.message, 'error'); }
}

// ── PENILAIAN FASILITATOR (Peserta) ──────────────────────────
async function renderPenilaianFasilitator(params) {
  const { kursusId, kursusNama, fasilitatorId, fasilitatorNama } = params;
  const user    = Auth.getUser();
  const content = document.getElementById('main-content');

  try {
    if (!kursusId) {
      // Show kursus selector for peserta
      const kursusRes   = await API.getPeserta({ userId: user.id });
      const pesertaRecs = kursusRes.data || [];
      const kursusIds   = [...new Set(pesertaRecs.map(p => p.kursusId))];
      const allKursus   = await API.getKursus();
      const myKursus    = (allKursus.data || []).filter(k => kursusIds.includes(k.id));

      content.innerHTML = `
        <div class="page-header">
          <div class="page-header-left"><h2>⭐ Nilai Fasilitator</h2><p>Pilih kursus untuk menilai fasilitator</p></div>
        </div>
        <div class="card">
          <div class="card-body">
            ${myKursus.length ? myKursus.map(k => `
              <div style="padding:14px;border:1px solid var(--border);border-radius:10px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;transition:all .2s;" onclick="navigate('penilaian-fasilitator',{kursusId:'${k.id}',kursusNama:'${esc(k.nama)}',fasilitatorId:'${k.fasilitatorId}',fasilitatorNama:'${esc(k.fasilitatorNama)}'})">
                <div>
                  <div class="font-bold">${esc(k.nama)}</div>
                  <div class="text-small text-muted">Fasilitator: ${esc(k.fasilitatorNama)} | ${formatDate(k.tarikhMula)}</div>
                </div>
                <span class="badge ${CONFIG.STATUS_KURSUS[k.status]?.class}">${CONFIG.STATUS_KURSUS[k.status]?.label}</span>
              </div>`).join('') : emptyHTML('Tiada kursus', 'Anda belum didaftarkan dalam mana-mana kursus')}
          </div>
        </div>`;
      return;
    }

    // Check if already rated
    const checkRes = await API.getPenilaianFasilitator({ kursusId, penilaiId: user.id, fasilitatorId });
    const alreadyRated = (checkRes.data || []).length > 0;

    content.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h2>⭐ Borang Penilaian Fasilitator</h2>
          <p>📚 ${esc(kursusNama)} — 👤 Fasilitator: ${esc(fasilitatorNama||'Tidak Dinyatakan')}</p>
        </div>
        <button class="btn btn-ghost" onclick="navigate('penilaian-fasilitator')">← Kembali</button>
      </div>

      ${alreadyRated ? `
        <div class="alert alert-success">✅ Anda telah menilai fasilitator ini untuk kursus ini. Terima kasih atas maklum balas anda!</div>
        <button class="btn btn-ghost" onclick="navigate('dashboard')">← Kembali ke Dashboard</button>
      ` : `
        <div class="card">
          <div class="card-header">
            <div class="card-title">⭐ Penilaian Aspek Fasilitator (Skala: 1 = Sangat Lemah, 5 = Cemerlang)</div>
          </div>
          <div class="card-body">
            <form id="form-penilaian-fas" onsubmit="submitPenilaianFasilitator(event)">
              ${CONFIG.ASPEK_FASILITATOR.map((aspek, i) => `
                <div class="likert-group">
                  <div class="likert-question">${i+1}. ${aspek}</div>
                  <div class="likert-options">
                    ${[1,2,3,4,5].map(v => `
                      <div class="likert-option">
                        <input type="radio" name="skor${i+1}" id="fas-skor${i+1}-${v}" value="${v}" required>
                        <label for="fas-skor${i+1}-${v}">${v}</label>
                      </div>`).join('')}
                  </div>
                  <div class="likert-labels">
                    <span>Sangat Lemah</span><span>Lemah</span><span>Sederhana</span><span>Baik</span><span>Cemerlang</span>
                  </div>
                  <div class="divider"></div>
                </div>`).join('')}
              <div class="form-group">
                <label class="form-label">Ulasan / Cadangan (Pilihan)</label>
                <textarea class="form-control" id="fas-ulasan" placeholder="Tulis ulasan atau cadangan anda di sini..."></textarea>
              </div>
              <input type="hidden" id="fas-kursusId" value="${kursusId}">
              <input type="hidden" id="fas-penilaiId" value="${user.id}">
              <input type="hidden" id="fas-fasilitatorId" value="${fasilitatorId}">
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" onclick="navigate('dashboard')">Batal</button>
            <button class="btn btn-blue btn-lg" onclick="document.getElementById('form-penilaian-fas').requestSubmit()">⭐ Hantar Penilaian</button>
          </div>
        </div>`}`;

  } catch (err) {
    content.innerHTML = errorHTML('Gagal memuatkan borang penilaian fasilitator.', err.message);
  }
}

async function submitPenilaianFasilitator(e) {
  e.preventDefault();
  const data = {
    kursusId:     document.getElementById('fas-kursusId').value,
    penilaiId:    document.getElementById('fas-penilaiId').value,
    fasilitatorId:document.getElementById('fas-fasilitatorId').value,
    ulasan:       document.getElementById('fas-ulasan').value
  };

  CONFIG.ASPEK_FASILITATOR.forEach((_, i) => {
    const selected = document.querySelector(`input[name="skor${i+1}"]:checked`);
    data[`skor${i+1}`] = selected ? selected.value : 0;
  });

  try {
    const res = await API.savePenilaianFasilitator(data);
    if (res.success) {
      showToast(res.message, 'success');
      navigate('dashboard');
    } else { showToast(res.message, 'error'); }
  } catch (err) { showToast('Ralat: ' + err.message, 'error'); }
}

// ── MAKLUM BALAS ──────────────────────────────────────────────
async function renderMaklumbalas(params = {}) {
  const user    = Auth.getUser();
  const content = document.getElementById('main-content');
  let { kursusId, kursusNama } = params;

  try {
    if (!kursusId) {
      // Show kursus selector
      const pesertaRes = await API.getPeserta({ userId: user.id });
      const kursusIds  = [...new Set((pesertaRes.data||[]).map(p => p.kursusId))];
      const allKursus  = await API.getKursus();
      const myKursus   = (allKursus.data||[]).filter(k => kursusIds.includes(k.id) && k.status === 'selesai');

      content.innerHTML = `
        <div class="page-header">
          <div class="page-header-left"><h2>💬 Maklum Balas Program</h2><p>Pilih kursus yang telah selesai</p></div>
        </div>
        <div class="card">
          <div class="card-body">
            ${myKursus.length ? myKursus.map(k => `
              <div style="padding:14px;border:1px solid var(--border);border-radius:10px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;transition:all .2s;" onclick="navigate('maklumbalas',{kursusId:'${k.id}',kursusNama:'${esc(k.nama)}'})">
                <div>
                  <div class="font-bold">${esc(k.nama)}</div>
                  <div class="text-small text-muted">${formatDate(k.tarikhMula)} hingga ${formatDate(k.tarikhTamat)}</div>
                </div>
                <span class="badge badge-selesai">Selesai</span>
              </div>`).join('') : emptyHTML('Tiada kursus selesai', 'Maklum balas hanya boleh diisi untuk kursus yang telah selesai')}
          </div>
        </div>`;
      return;
    }

    const checkRes    = await API.getMaklumbalas({ kursusId, pesertaId: user.id });
    const alreadyFill = (checkRes.data||[]).length > 0;

    content.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h2>💬 Borang Maklum Balas Program</h2>
          <p>📚 ${esc(kursusNama)}</p>
        </div>
        <button class="btn btn-ghost" onclick="navigate('maklumbalas')">← Kembali</button>
      </div>

      ${alreadyFill ? `
        <div class="alert alert-success">✅ Anda telah mengisi maklum balas untuk kursus ini. Terima kasih!</div>
        <button class="btn btn-ghost" onclick="navigate('dashboard')">← Kembali ke Dashboard</button>
      ` : `
        <div class="card">
          <div class="card-header">
            <div class="card-title">💬 Penilaian Program (Skala: 1 = Sangat Tidak Setuju, 5 = Sangat Setuju)</div>
          </div>
          <div class="card-body">
            <form id="form-maklumbalas" onsubmit="submitMaklumbalas(event)">
              ${CONFIG.ASPEK_MAKLUMBALAS.map((aspek, i) => `
                <div class="likert-group">
                  <div class="likert-question">${i+1}. ${aspek.label}</div>
                  <div class="likert-options">
                    ${[1,2,3,4,5].map(v => `
                      <div class="likert-option">
                        <input type="radio" name="${aspek.key}" id="mb-${aspek.key}-${v}" value="${v}" required>
                        <label for="mb-${aspek.key}-${v}">${v}</label>
                      </div>`).join('')}
                  </div>
                  <div class="likert-labels">
                    <span>Sangat Tidak Setuju</span><span></span><span>Sederhana</span><span></span><span>Sangat Setuju</span>
                  </div>
                  <div class="divider"></div>
                </div>`).join('')}
              <div class="form-group">
                <label class="form-label">Cadangan Penambahbaikan</label>
                <textarea class="form-control" id="mb-cadangan" placeholder="Tulis cadangan anda untuk menambahbaik program ini..." style="min-height:120px;"></textarea>
              </div>
              <input type="hidden" id="mb-kursusId" value="${kursusId}">
              <input type="hidden" id="mb-pesertaId" value="${user.id}">
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" onclick="navigate('dashboard')">Batal</button>
            <button class="btn btn-blue btn-lg" onclick="document.getElementById('form-maklumbalas').requestSubmit()">💬 Hantar Maklum Balas</button>
          </div>
        </div>`}`;

  } catch (err) {
    content.innerHTML = errorHTML('Gagal memuatkan borang maklum balas.', err.message);
  }
}

async function submitMaklumbalas(e) {
  e.preventDefault();
  const data = {
    kursusId:  document.getElementById('mb-kursusId').value,
    pesertaId: document.getElementById('mb-pesertaId').value,
    cadangan:  document.getElementById('mb-cadangan').value
  };

  CONFIG.ASPEK_MAKLUMBALAS.forEach(a => {
    const sel = document.querySelector(`input[name="${a.key}"]:checked`);
    data[a.key] = sel ? sel.value : 0;
  });

  try {
    const res = await API.saveMaklumbalas(data);
    if (res.success) {
      showToast(res.message, 'success');
      navigate('dashboard');
    } else { showToast(res.message, 'error'); }
  } catch (err) { showToast('Ralat: ' + err.message, 'error'); }
}

// ── LAPORAN ───────────────────────────────────────────────────
async function renderLaporan() {
  const content = document.getElementById('main-content');

  try {
    const [laporanRes, kursusRes] = await Promise.all([
      API.getLaporan(),
      API.getKursus(Auth.hasRole('fasilitator') ? { fasilitatorId: Auth.getUser().id } : {})
    ]);

    if (!laporanRes.success) throw new Error(laporanRes.message);

    const { kursus, penilaian, fasilitatorStats, maklumbalasStats, summary } = laporanRes.data;
    const allKursus = kursusRes.data || [];

    content.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h2>📈 Laporan & Analitik</h2>
          <p>Gambaran keseluruhan prestasi program LDP KKM</p>
        </div>
        <div class="d-flex gap-8">
          <select class="filter-select" id="filter-kursus-laporan" onchange="filterLaporan()">
            <option value="">Semua Kursus</option>
            ${allKursus.map(k => `<option value="${k.id}">${esc(k.nama)}</option>`).join('')}
          </select>
          <button class="btn btn-ghost" onclick="window.print()">🖨️ Cetak</button>
        </div>
      </div>

      <div class="stats-grid">
        ${statCard('📚','Jumlah Kursus', summary.jumlahKursus,'blue','')}
        ${statCard('👥','Jumlah Peserta', summary.jumlahPeserta,'gold','')}
        ${statCard('✅','Peserta Lulus', summary.pesertaLulus,'green', `${summary.jumlahPeserta ? Math.round(summary.pesertaLulus/summary.jumlahPeserta*100) : 0}% kadar lulus`)}
        ${statCard('❌','Peserta Gagal', summary.pesertaGagal,'red','')}
      </div>

      <div class="charts-grid">
        <div class="chart-card">
          <h3>📊 Perbandingan Skor Pra & Pasca Ujian</h3>
          <canvas id="chart-pra-pasca"></canvas>
        </div>
        <div class="chart-card">
          <h3>🥧 Status Lulus / Gagal Peserta</h3>
          <canvas id="chart-status"></canvas>
        </div>
      </div>

      <div class="charts-grid">
        <div class="chart-card">
          <h3>⭐ Purata Penilaian Fasilitator (per aspek)</h3>
          <canvas id="chart-radar"></canvas>
        </div>
        <div class="chart-card">
          <h3>💬 Purata Maklum Balas Program (per aspek)</h3>
          <canvas id="chart-maklumbalas"></canvas>
        </div>
      </div>

      <div class="card mb-24">
        <div class="card-header">
          <div class="card-title">📋 Rekod Penilaian Peserta</div>
          <button class="btn btn-sm btn-ghost" onclick="exportCSV()">⬇️ Export CSV</button>
        </div>
        <div class="table-wrapper">
          <table class="table" id="table-penilaian">
            <thead>
              <tr>
                <th>#</th><th>No. Pekerja</th><th>Nama Peserta</th>
                <th>Nama Kursus</th><th>Pra-Ujian</th><th>Pasca-Ujian</th>
                <th>Tugasan</th><th>Kehadiran</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${penilaian.length ? penilaian.map((p, i) => `
                <tr>
                  <td>${i+1}</td>
                  <td>${esc(p.nopekerja)}</td>
                  <td class="font-bold">${esc(p.namaPeserta)}</td>
                  <td>${esc(p.namaKursus)}</td>
                  <td>${p.skorPra}</td>
                  <td>${p.skorPasca}</td>
                  <td>${p.skorTugasan}</td>
                  <td>${p.peratusanKehadiran}%</td>
                  <td><span class="badge badge-${p.statusLulus}">${statusLabel(p.statusLulus)}</span></td>
                </tr>`).join('') : `<tr><td colspan="9" class="text-center text-muted" style="padding:32px;">Tiada data penilaian</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">⭐ Skor Purata Fasilitator</div></div>
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Fasilitator</th>
                ${CONFIG.ASPEK_FASILITATOR.map(a => `<th>${a.split(' ').slice(0,2).join(' ')}</th>`).join('')}
                <th>Purata</th>
                <th>Bilangan</th>
              </tr>
            </thead>
            <tbody>
              ${fasilitatorStats.length ? fasilitatorStats.map(f => `
                <tr>
                  <td class="font-bold">${esc(f.nama)}</td>
                  ${[1,2,3,4,5,6].map(n => `<td>${f['skor'+n]}</td>`).join('')}
                  <td><strong>${f.purata}</strong></td>
                  <td>${f.count} penilai</td>
                </tr>`).join('') : `<tr><td colspan="${8+CONFIG.ASPEK_FASILITATOR.length}" class="text-center text-muted" style="padding:32px;">Tiada data penilaian fasilitator</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>`;

    // Render charts
    setTimeout(() => {
      // Pra vs Pasca
      const names    = penilaian.map(p => p.namaPeserta.split(' ')[0]);
      const praSkor  = penilaian.map(p => parseFloat(p.skorPra)||0);
      const pascaSkor= penilaian.map(p => parseFloat(p.skorPasca)||0);
      if (names.length) Charts.renderBarPraPasca('chart-pra-pasca', names, praSkor, pascaSkor);

      // Status doughnut
      Charts.renderDoughnutStatus('chart-status', summary.pesertaLulus, summary.pesertaGagal, summary.pesertaBelum);

      // Radar fasilitator
      if (fasilitatorStats.length) Charts.renderRadarFasilitator('chart-radar', fasilitatorStats);

      // Maklum balas bar
      if (maklumbalasStats.length) Charts.renderBarMaklumbalas('chart-maklumbalas', maklumbalasStats);
    }, 100);

    window._laporanPenilaian = penilaian;

  } catch (err) {
    content.innerHTML = errorHTML('Gagal memuatkan laporan.', err.message);
  }
}

async function filterLaporan() {
  const kursusId = document.getElementById('filter-kursus-laporan')?.value;
  // Re-render with filter
  navigate('laporan');
}

function exportCSV() {
  const data = window._laporanPenilaian || [];
  if (!data.length) { showToast('Tiada data untuk dieksport', 'warning'); return; }

  const headers = ['No. Pekerja','Nama Peserta','Nama Kursus','Pra-Ujian','Pasca-Ujian','Tugasan','Kehadiran (%)','Status'];
  const rows = data.map(p => [p.nopekerja, p.namaPeserta, p.namaKursus, p.skorPra, p.skorPasca, p.skorTugasan, p.peratusanKehadiran, p.statusLulus]);

  const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = Object.assign(document.createElement('a'), { href: url, download: 'laporan_ldp_kkm.csv' });
  a.click();
  URL.revokeObjectURL(url);
  showToast('CSV berjaya dieksport!', 'success');
}

// ── PENGGUNA (Admin) ──────────────────────────────────────────
async function renderPengguna() {
  if (!Auth.hasRole('admin')) { navigate('dashboard'); return; }
  const content = document.getElementById('main-content');

  try {
    const res   = await API.getUsers();
    const users = res.data || [];

    content.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h2>👥 Pengurusan Pengguna</h2>
          <p>${users.length} pengguna berdaftar</p>
        </div>
        <div class="d-flex gap-8">
          <button class="btn btn-gold" onclick="initSheets()">🔧 Inisialisasi Sheets</button>
          <button class="btn btn-blue" onclick="showModalPengguna()">+ Tambah Pengguna</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr><th>#</th><th>No. Pekerja</th><th>Nama</th><th>Emel</th><th>Peranan</th><th>Jabatan</th><th>Status</th><th>Tindakan</th></tr>
            </thead>
            <tbody>
              ${users.map((u, i) => `
                <tr>
                  <td class="text-muted">${i+1}</td>
                  <td class="font-bold">${esc(u.nopekerja)}</td>
                  <td>${esc(u.nama)}</td>
                  <td class="text-muted">${esc(u.emel||'-')}</td>
                  <td><span class="badge badge-${u.peranan}">${u.peranan}</span></td>
                  <td>${esc(u.jabatan||'-')}</td>
                  <td><span class="badge ${u.aktif?'badge-lulus':'badge-gagal'}">${u.aktif?'Aktif':'Tidak Aktif'}</span></td>
                  <td>
                    <div class="d-flex gap-8">
                      <button class="btn btn-xs btn-ghost" onclick='showModalPengguna(${JSON.stringify(JSON.stringify(u))})'>✏️ Edit</button>
                      <button class="btn btn-xs btn-danger" onclick="deleteUser('${u.id}','${esc(u.nama)}')">🗑️</button>
                    </div>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;

  } catch (err) {
    content.innerHTML = errorHTML('Gagal memuatkan senarai pengguna.', err.message);
  }
}

function showModalPengguna(userJsonStr) {
  const u      = userJsonStr ? JSON.parse(userJsonStr) : null;
  const isEdit = !!u;

  const modal = createModal('modal-pengguna', isEdit ? '✏️ Kemaskini Pengguna' : '+ Tambah Pengguna Baru', `
    <form id="form-pengguna" onsubmit="submitPengguna(event)">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">No. Pekerja *</label>
          <input class="form-control" id="u-nopekerja" required value="${esc(u?.nopekerja||'')}" ${isEdit?'readonly':''}>
        </div>
        <div class="form-group">
          <label class="form-label">Peranan *</label>
          <select class="form-control" id="u-peranan">
            ${['admin','fasilitator','peserta'].map(r => `<option value="${r}" ${u?.peranan===r?'selected':''}>${r}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Nama Penuh *</label>
        <input class="form-control" id="u-nama" required value="${esc(u?.nama||'')}">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Emel</label>
          <input type="email" class="form-control" id="u-emel" value="${esc(u?.emel||'')}">
        </div>
        <div class="form-group">
          <label class="form-label">Jabatan</label>
          <input class="form-control" id="u-jabatan" value="${esc(u?.jabatan||'')}">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">${isEdit ? 'Kata Laluan Baru (kosongkan jika tidak tukar)' : 'Kata Laluan *'}</label>
        <input type="password" class="form-control" id="u-password" ${!isEdit?'required':''} placeholder="${isEdit?'Kosongkan jika tidak tukar':'Sekurang-kurangnya 6 aksara'}">
      </div>
      ${isEdit ? `<input type="hidden" id="u-id" value="${u.id}">` : ''}
    </form>
  `, `
    <button class="btn btn-ghost" onclick="closeModal('modal-pengguna')">Batal</button>
    <button class="btn btn-blue" onclick="document.getElementById('form-pengguna').requestSubmit()">${isEdit?'Kemaskini':'Tambah Pengguna'}</button>
  `);

  document.body.appendChild(modal);
}

async function submitPengguna(e) {
  e.preventDefault();
  const id = document.getElementById('u-id')?.value;
  const data = {
    id,
    nopekerja: document.getElementById('u-nopekerja').value,
    nama:      document.getElementById('u-nama').value,
    emel:      document.getElementById('u-emel').value,
    jabatan:   document.getElementById('u-jabatan').value,
    peranan:   document.getElementById('u-peranan').value,
    password:  !id ? document.getElementById('u-password').value : undefined,
    newPassword: id ? document.getElementById('u-password').value : undefined
  };

  try {
    const res = id ? await API.updateUser(data) : await API.addUser(data);
    if (res.success) {
      closeModal('modal-pengguna');
      showToast(res.message, 'success');
      navigate('pengguna');
    } else { showToast(res.message, 'error'); }
  } catch (err) { showToast('Ralat: ' + err.message, 'error'); }
}

async function deleteUser(id, nama) {
  if (!confirm(`Nyahaktifkan akaun "${nama}"?`)) return;
  try {
    const res = await API.deleteUser(id);
    showToast(res.message, res.success ? 'success' : 'error');
    if (res.success) navigate('pengguna');
  } catch (err) { showToast(err.message, 'error'); }
}

async function initSheets() {
  if (!confirm('Ini akan memulakan Google Sheets dengan struktur yang betul dan menambah data contoh jika kosong. Teruskan?')) return;
  try {
    const res = await API.initSheet();
    showToast(res.message, res.success ? 'success' : 'error');
  } catch (err) { showToast('Ralat: ' + err.message, 'error'); }
}

// ── MODAL HELPERS ─────────────────────────────────────────────
function createModal(id, title, body, footer) {
  closeModal(id);
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'overlay-' + id;
  overlay.onclick = (e) => { if (e.target === overlay) closeModal(id); };

  overlay.innerHTML = `
    <div class="modal" id="${id}">
      <div class="modal-header">
        <div class="modal-title">${title}</div>
        <button class="modal-close" onclick="closeModal('${id}')">✕</button>
      </div>
      <div class="modal-body">${body}</div>
      <div class="modal-footer">${footer}</div>
    </div>`;

  return overlay;
}

function closeModal(id) {
  const overlay = document.getElementById('overlay-' + id);
  if (overlay) overlay.remove();
}

// ── TOAST ─────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]||'ℹ️'}</span><span class="toast-msg">${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; toast.style.transition = '.3s'; }, 3000);
  setTimeout(() => toast.remove(), 3400);
}

// ── HTML HELPERS ──────────────────────────────────────────────
function loadingHTML(msg) {
  return `<div class="loading-state"><div class="spinner"></div><p>${msg}</p></div>`;
}

function errorHTML(msg, detail) {
  return `
    <div class="alert alert-danger">
      <div>
        <div class="font-bold">${msg}</div>
        ${detail ? `<div class="text-small" style="margin-top:4px;opacity:.8;">${esc(detail)}</div>` : ''}
      </div>
    </div>
    <div class="alert alert-info">ℹ️ Pastikan URL GAS telah ditetapkan dengan betul dalam fail <code>js/config.js</code></div>`;
}

function emptyHTML(title, subtitle) {
  return `
    <div class="empty-state">
      <div class="empty-icon">📭</div>
      <h3>${title}</h3>
      <p>${subtitle}</p>
    </div>`;
}

function statCard(icon, label, value, color, sub) {
  return `
    <div class="stat-card ${color}">
      <div class="stat-icon ${color}">${icon}</div>
      <div class="stat-info">
        <div class="stat-value">${value}</div>
        <div class="stat-label">${label}</div>
        ${sub ? `<div class="stat-sub">${sub}</div>` : ''}
      </div>
    </div>`;
}

function miniStatBox(label, value, color) {
  return `
    <div style="padding:16px;border-radius:10px;background:${color}15;border:1px solid ${color}30;">
      <div style="font-size:28px;font-weight:800;color:${color};">${value}</div>
      <div style="font-size:12px;color:var(--text-secondary);margin-top:4px;">${label}</div>
    </div>`;
}

// ── UTILS ─────────────────────────────────────────────────────
function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('ms-MY', { day:'numeric', month:'short', year:'numeric' });
  } catch { return dateStr; }
}

function statusLabel(status) {
  const map = { lulus: '✅ Lulus', gagal: '❌ Gagal', belum: '⏳ Belum Dinilai' };
  return map[status] || status;
}

// ── SIDEBAR TOGGLE (Mobile) ───────────────────────────────────
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebar-overlay').classList.toggle('visible');
}

// ── LOGOUT ────────────────────────────────────────────────────
function logout() {
  if (!confirm('Adakah anda pasti untuk log keluar?')) return;
  Auth.logout();
  Charts.destroyAll();
  showLogin();
  showToast('Anda telah log keluar.', 'info');
}
