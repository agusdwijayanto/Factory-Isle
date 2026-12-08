// Lahan bangun: rumput kosong siap dibangun.
// v56: lahan jadi rumput SEMUA — sungai kolom 1, jalan kolom 8, dan rel
// kolom 9 (konvensi v49, waktu lahan masih di rantai utara-selatan)
// DIHAPUS. Lahan sekarang map samping di luar rantai; gerbang utara (8,0)
// dan gerbang selatan (8, h-1) tetap jalan keluar (koordinat, bukan
// terrain — lihat checkMapTrigger dan canPlace yang melarang bangun di
// kedua gerbang itu). Titik (8,0) tidak boleh dibangun (lihat canPlace).
// v52: bangunan beli wagon KELUAR dari lahan (pindah ke kota) — jadi tidak
// ada lagi objek tetap di lahan.
// v66: pintu in/out lahan cukup TANAH cokelat (terrain road) di utara
// (8,0) dan selatan (8, h-1) — gerbang kayu + papan LEMBAH v64 dihapus
// atas kata Agus ("cukup tanah aja, ga usah pake tanda").
// v67: tanahnya SATU saja di selatan; pintu utara dihapus total (kata
// Agus: "kok di lahan ada 2 tanah? cukup 1 aja" lalu "selatan aja").
function stampPlotColumns(g) {
  // Petak pintu selalu di kolom 8 tepi BAWAH di semua ukuran: ekspansi
  // menambah baris di atas, tepi bawah tidak bergerak — lihat
  // expandPlotGrid (01-core.js), yang menyalin grid lama lalu memanggil
  // fungsi ini lagi supaya pintu ikut ukuran baru. Tanah pintu lama yang
  // bergeser ke tengah kolom 8 sesudah ekspansi dibersihkan jadi rumput
  // (terrain road di kolom 8 cuma bisa dari cap ini).
  const h = g.length;
  if (!h || g[0].length <= 8) return;
  for (let gy = 0; gy < h - 1; gy++) {
    const m = g[gy][8];
    if (m.t === 'road' && !m.obj) m.t = 'grass';
  }
  const t = g[h - 1][8];
  t.t = 'road'; t.obj = null;
  t.hp = 0; t.regrowIn = 0; t.stage = 0; t.growIn = 0;
}
function buildPlot() {
  const plot = makeGrid(PLOT_BASE_W, PLOT_BASE_H);
  stampPlotColumns(plot);
  return plot;
}
