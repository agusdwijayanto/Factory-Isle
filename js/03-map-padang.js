// v49: Padang Rumput, 20x20 — dua varian (utara & selatan kota).
// v59 (angka kunci Agus (x,z)): varian UTARA = Blok 3 + Blok 6 (tanpa
// sungai, tanpa rel); jalan x=11 (baris 9, z 1-5); Plot di (11,11) = Blok 6
// (bukan Blok 3), di rumput timur ujung jalan. Variasi SELATAN = Blok 7 +
// Blok 8 (sungai masuk dari utara lewat kolom 1, belok timur di baris 11
// ke Pelabuhan; rel masuk dari utara kolom 18 turun sampai baris 9, belok
// timur ke Pelabuhan); jalan x=15 (baris 5, z 1-20) + jalan z=15 (x 15-20,
// turun ke baris 5); jembatan di (1,5) tempat jalan menyeberang sungai
// kolom 1.
// v60: jalan utara persis (11,1-5) — perpanjangan v59 sampai z=10 dihapus
// (angka Agus z=5); rel selatan tegak (11-20,19) nyambung ke rel Kota,
// jembatan (18,11) dihapus karena rel tidak lagi menyeberang sungai.
// v61: Lembah Hijau PISAH jadi map sendiri (meadow_e) — Blok 3 (Bukit Angin)
// cuma jalan, Blok 6 (Lembah Hijau) jalan + Plot. Jalan Blok 3 diteruskan
// sampai tepi timur (z=20) supaya pintu timur ke Lembah Hijau ada di jalan.
// v66: jalan Blok 3 dipotong lagi jadi (11,1-5) saja, pintu timur ke Lembah
// Hijau dihapus (Lembah Hijau lewat Kota); perkemahan (tipi + api unggun)
// pindah dari Kota ke sini, api unggun (16,11).
// v51: varian UTARA membawa petak putih plot di (10,9) — diinjak langsung
// pindah ke lahan.
// v62: Padang Ilalang (Blok 7) dan Savana Selatan (Blok 8) PISAH jadi map
// sendiri-sendiri — 9 blok, 10 map. Blok 7 (meadow_s) bawa sungai + jalan
// + jembatan, tanpa rel. Blok 8 (meadow_se, baru) bawa sungai baris 11 +
// jalan + rel (posisi v61, belokan tetap (11,19)). Jalan baris 5 Blok 7
// diteruskan sampai tepi timur supaya pintu ke Blok 8 ada di jalan
// (keputusan sama kayak v61 Blok 3).
function buildMeadow() {
  const g = makeGrid(MAP_W, MAP_H);
  // Pasir tepi: utara kolom 2.
  terrain(g, [[2, 4], [2, 11], [2, 17]], 'sand');
  // v66: jalan Blok 3 cuma (11,1-5), tidak tembus ke Lembah Hijau.
  roadAt(g, rng(0, 4).map((gx) => [gx, 9]));
  // v66: perkemahan pindah dari Kota — api unggun (16,11), tipi sebelahan
  // di baratnya (16,10), susunan sama kayak dulu di Kota.
  put(g, [[9, 4]], 'campTipi');
  put(g, [[10, 4]], 'campfire');
  put(g, [[3, 4], [4, 8], [15, 4], [16, 10], [3, 15], [14, 16], [6, 12], [17, 8]], 'tree'); // (4,9)->(4,8): jalan baris 9 (utara)
  put(g, [[5, 3], [12, 4], [7, 8], [13, 13], [4, 17], [11, 17]], 'flowers'); // (7,9)->(7,8): jalan baris 9
  put(g, [[11, 7], [12, 15]], 'lantern'); // (10,7)->(11,7) jalan 10, (12,14)->(12,15) cabang 14
  return g;
}

// v62: Padang Ilalang (Blok 7) map sendiri — sungai + jalan, tanpa rel
// (rel cuma di Blok 8). Pintu utara (14,0) ke Hutan Kapas, pintu timur
// (19,5) ke Savana Selatan. v66: jalan barat (15,1-14) dihapus (buntu,
// tidak ada pintu barat), sisa bentuk L; jembatan (15,2) jadi sungai lagi.
function buildMeadowS() {
  const g = makeGrid(MAP_W, MAP_H);
  // Sungai: kolom 1 dari utara (lanjutan Hutan Kapas), belok timur di
  // baris 11 menuju Savana Selatan.
  terrain(g, rng(0, 11).map((gy) => [1, gy]), 'water');
  terrain(g, rng(1, 19).map((gx) => [gx, 11]), 'water');
  terrain(g, [[17, 4], [17, 18]], 'sand');
  // Jalan bentuk L: kolom 14 turun dari utara (Blok 4) ke baris 5, lalu
  // baris 5 ke timur sampai pintu Blok 8. Barat baris 5 dihapus (v66).
  roadAt(g, rng(14, 19).map((gx) => [gx, 5]));
  roadAt(g, rng(0, 5).map((gy) => [14, gy]));
  put(g, [[3, 4], [4, 8], [15, 4], [16, 10], [3, 15], [14, 16], [6, 12], [17, 8]], 'tree');
  put(g, [[12, 4], [7, 9], [14, 13], [4, 17], [11, 18]], 'flowers');
  put(g, [[10, 7], [12, 14]], 'lantern');
  g[3][6].obj = 'shop_posko'; // v86 posko hutan (17,7)
  g[2][6].blocked = true; g[3][5].blocked = true; g[2][5].blocked = true;
  return g;
}

// v62: Savana Selatan (Blok 8) map sendiri — sungai baris 11 + jalan +
// rel (posisi v61, belokan tetap (11,19)). Pintu barat (0,5) ke Padang
// Ilalang, pintu utara (14,0) ke Kota, pintu timur (19,5) ke Pelabuhan.
function buildMeadowSE() {
  const g = makeGrid(MAP_W, MAP_H);
  // Sungai baris 11 dari tepi barat (lanjutan Blok 7) menuju Pelabuhan.
  terrain(g, rng(0, 19).map((gx) => [gx, 11]), 'water');
  terrain(g, [[17, 4], [17, 18]], 'sand');
  // Rel: kolom 18 (x 11-20) turun dari utara (rel Kota), belok timur di
  // baris 9 (x=11) menuju Pelabuhan. Rel dulu, jalan kemudian.
  railYAt(g, 18, 0, 9);
  railXAt(g, 9, 18, 19);
  terrain(g, [[18, 9]], 'railBend'); // tikungan L, bukan rel tegak
  // Jalan: baris 5 mendatar, kolom 14 turun dari utara (Kota) ke baris 5.
  roadAt(g, rng(0, 19).map((gx) => [gx, 5]));
  roadAt(g, rng(0, 5).map((gy) => [14, gy]));
  put(g, [[3, 4], [4, 8], [15, 4], [16, 10], [3, 15], [14, 16], [6, 12], [17, 8]], 'tree');
  put(g, [[6, 3], [12, 4], [7, 9], [14, 13], [4, 17], [11, 18]], 'flowers');
  put(g, [[10, 7], [12, 14]], 'lantern');
  return g;
}

// v61: Lembah Hijau (Blok 6) map sendiri — jalan + Plot. Jalan baris 9
// (x=11) dari tepi barat sampai ujung Plot (z=10); petak putih + papan
// "PLOT" di (10,9)/(11,9). Pintu barat (0,9) ke Kota, petak putih ke Lahan.
function buildMeadowE() {
  const g = makeGrid(MAP_W, MAP_H);
  terrain(g, [[2, 4], [2, 11], [2, 17]], 'sand');
  roadAt(g, rng(0, 9).map((gx) => [gx, 9]));
  put(g, [[3, 4], [15, 4], [4, 14], [16, 14], [7, 15], [13, 3]], 'tree');
  put(g, [[5, 12], [12, 13], [7, 4], [14, 15]], 'flowers');
  put(g, [[5, 7], [14, 7]], 'lantern');
  g[6][3].obj = 'shop_exchange'; // v84: pedagang keliling (14,4)
  g[5][3].blocked = true; g[6][2].blocked = true; g[5][2].blocked = true;
  g[9][10].obj = 'plotpad'; // (10,9) = petak putih ke Lahan
  g[9][11].obj = 'plotsign'; // papan "PLOT" tepat di timur petak putih
  return g;
}
function buildMeadowN() { return buildMeadow(); }
