// ============================================================
// CHARTS MODULE — js/charts.js
// ============================================================

const Charts = (() => {
  const instances = {};

  function destroy(id) {
    if (instances[id]) {
      instances[id].destroy();
      delete instances[id];
    }
  }

  function destroyAll() {
    Object.keys(instances).forEach(destroy);
  }

  const COLORS = {
    blue:   '#003087',
    gold:   '#C9A227',
    green:  '#10b981',
    red:    '#ef4444',
    purple: '#8b5cf6',
    teal:   '#14b8a6',
    orange: '#f59e0b',
    pink:   '#ec4899'
  };

  const PALETTE = Object.values(COLORS);

  function defaults() {
    return {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          labels: { font: { family: 'Inter', size: 12 }, padding: 16 }
        },
        tooltip: {
          backgroundColor: 'rgba(15,23,42,.9)',
          titleFont: { family: 'Inter', size: 12, weight: '600' },
          bodyFont:  { family: 'Inter', size: 12 },
          padding: 10, cornerRadius: 8
        }
      }
    };
  }

  // Bar chart — Pra vs Pasca ujian
  function renderBarPraPasca(canvasId, labels, praSkor, pascaSkor) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Pra-Ujian',
            data: praSkor,
            backgroundColor: 'rgba(0,48,135,.45)',
            borderColor: COLORS.blue,
            borderWidth: 2,
            borderRadius: 6
          },
          {
            label: 'Pasca-Ujian',
            data: pascaSkor,
            backgroundColor: 'rgba(201,162,39,.55)',
            borderColor: COLORS.gold,
            borderWidth: 2,
            borderRadius: 6
          }
        ]
      },
      options: {
        ...defaults(),
        scales: {
          y: {
            beginAtZero: true, max: 100,
            ticks: { font: { family: 'Inter', size: 11 } },
            grid: { color: 'rgba(0,0,0,.05)' }
          },
          x: { ticks: { font: { family: 'Inter', size: 11 } }, grid: { display: false } }
        }
      }
    });
  }

  // Doughnut — Status Lulus/Gagal
  function renderDoughnutStatus(canvasId, lulus, gagal, belum) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    instances[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Lulus', 'Gagal', 'Belum Dinilai'],
        datasets: [{
          data: [lulus, gagal, belum],
          backgroundColor: [COLORS.green, COLORS.red, '#e2e8f0'],
          borderColor: ['#fff', '#fff', '#fff'],
          borderWidth: 3,
          hoverOffset: 8
        }]
      },
      options: {
        ...defaults(),
        cutout: '68%',
        plugins: {
          ...defaults().plugins,
          legend: { position: 'bottom', labels: { font: { family: 'Inter', size: 12 }, padding: 20 } }
        }
      }
    });
  }

  // Radar — Penilaian Fasilitator (6 aspek)
  function renderRadarFasilitator(canvasId, datasets) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const labels = CONFIG.ASPEK_FASILITATOR.map(a => a.split(' ').slice(0,2).join(' '));

    instances[canvasId] = new Chart(ctx, {
      type: 'radar',
      data: {
        labels,
        datasets: datasets.map((d, i) => ({
          label: d.nama,
          data: [d.skor1, d.skor2, d.skor3, d.skor4, d.skor5, d.skor6].map(Number),
          backgroundColor: PALETTE[i % PALETTE.length] + '22',
          borderColor: PALETTE[i % PALETTE.length],
          borderWidth: 2,
          pointBackgroundColor: PALETTE[i % PALETTE.length],
          pointRadius: 4
        }))
      },
      options: {
        ...defaults(),
        scales: {
          r: {
            min: 0, max: 5,
            ticks: { stepSize: 1, font: { family: 'Inter', size: 10 } },
            pointLabels: { font: { family: 'Inter', size: 11 } },
            grid: { color: 'rgba(0,0,0,.08)' }
          }
        }
      }
    });
  }

  // Bar — Maklum Balas per aspek
  function renderBarMaklumbalas(canvasId, data) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    const labels  = data.map(d => d.namaKursus.length > 20 ? d.namaKursus.substring(0,18)+'…' : d.namaKursus);
    const aspects = CONFIG.ASPEK_MAKLUMBALAS;
    const palette = [COLORS.blue, COLORS.gold, COLORS.green, COLORS.purple];

    instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: aspects.map((a, i) => ({
          label: a.label.split(' ').slice(0,2).join(' '),
          data: data.map(d => parseFloat(d[a.key])||0),
          backgroundColor: palette[i % palette.length] + '88',
          borderColor: palette[i % palette.length],
          borderWidth: 2,
          borderRadius: 4
        }))
      },
      options: {
        ...defaults(),
        scales: {
          y: {
            beginAtZero: true, max: 5,
            ticks: { font: { family: 'Inter', size: 11 } },
            grid: { color: 'rgba(0,0,0,.05)' }
          },
          x: { ticks: { font: { family: 'Inter', size: 10 } }, grid: { display: false } }
        }
      }
    });
  }

  // Line — Tren Kehadiran
  function renderLineKehadiran(canvasId, labels, kehadiranData) {
    destroy(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Purata Kehadiran (%)',
          data: kehadiranData,
          backgroundColor: 'rgba(0,48,135,.08)',
          borderColor: COLORS.blue,
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: COLORS.blue,
          pointRadius: 5
        }]
      },
      options: {
        ...defaults(),
        scales: {
          y: {
            beginAtZero: true, max: 100,
            ticks: { font: { family: 'Inter', size: 11 } },
            grid: { color: 'rgba(0,0,0,.05)' }
          },
          x: { ticks: { font: { family: 'Inter', size: 11 } }, grid: { display: false } }
        }
      }
    });
  }

  return { renderBarPraPasca, renderDoughnutStatus, renderRadarFasilitator, renderBarMaklumbalas, renderLineKehadiran, destroyAll };
})();
