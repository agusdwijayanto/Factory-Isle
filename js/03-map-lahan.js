// Lahan bangun: rumput kosong siap dibangun.
// v56: lahan jadi rumput SEMUA — sungai kolom 1, jalan kolom 8, dan rel
// kolom 9 (konvensi v49, waktu lahan masih di rantai utara-selatan)
// DIHAPUS. Lahan sekarang map samping di luar rantai; gerbang utara (8,0)
// dan gerbang selatan (8, h-1) tetap jalan keluar (koordinat, bukan
// terrain — lihat checkMapTrigger dan canPlace yang melarang bangun di
// kedua gerbang itu). Titik (8,0) tidak boleh dibangun (lihat canPlace).
// v52: bangunan beli wagon KELUAR dari lahan (pindah ke kota) — jadi tidak
// ada lagi objek tetap di lahan.
function stampPlotColumns(g) {
  // v64: petak keluar selatan (8, h-1) = JALAN + GERBANG (objek `gate`).
  // Dulu cuma koordinat (rumput kosong), jadi pintu keluar lahan tidak
  // kelihatan di layar. Petaknya selalu di tepi BAWAH di semua ukuran:
  // ekspansi menambah baris di atas, tepi bawah tidak bergerak — lihat
  // expandPlotGrid (01-core.js), yang menyalin grid lama lalu memanggil
  // fungsi ini lagi supaya gerbang ikut ukuran baru.
  const h = g.length;
  if (!h || g[0].length <= 8) return;
  const t = g[h - 1][8];
  t.t = 'road'; t.obj = 'gate';
  t.hp = 0; t.regrowIn = 0; t.stage = 0; t.growIn = 0;
}
function buildPlot() {
  const plot = makeGrid(PLOT_BASE_W, PLOT_BASE_H);
  stampPlotColumns(plot);
  return plot;
}
