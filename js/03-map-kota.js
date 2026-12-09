// v49: Kota 20x20 (dulu 20x14) — 6 toko, Mayor, rel + stasiun.
// v59 (angka kunci Agus (x,z) Blok 5): jalan x=11 (baris 9, z 1-20) +
// jalan z=15 (x 1-20); rel z=19 (x 1-20, kolom 18) tetap; stasiun di timur
// gerbong (20,10); lokomotif (19,9) + gerbong (19,10) di atas rel. Sungai
// tetap tidak lewat kota. JANGKAR SIMPAN: grid[9][10] jalan (v59),
// grid[7][1] lantern, grid[13][7] mayor.
function buildTown() {
  const town = makeGrid(TOWN_W, TOWN_H);
  for (const s of SHOP_SPOTS.filter((s) => s.map === 'town')) {
    town[s.gy][s.gx].obj = 'shop_' + s.id;
    // sprite toko 2×2 sel menutupi 3 petak iso-belakang; blokir supaya pemain tidak bisa jalan menembus bangunan
    if (s.gy - 1 >= 0 && s.gx - 1 >= 0) {
      town[s.gy - 1][s.gx].blocked = true;
      town[s.gy][s.gx - 1].blocked = true;
      town[s.gy - 1][s.gx - 1].blocked = true;
    }
  }
  town[S.mayor.gy][S.mayor.gx].obj = 'mayor'; // v51: (7,13)
  // v54: wagonShop 2×2 — pindah dari (3,3) ke (5,4) karena 3 tetangga utara
  // (3,3) menabrak jalan baris gy=2; blokir 3 petak iso-belakang seperti toko.
  town[4][5].obj = 'wagonShop'; // (5,4) = x16,z6
  town[3][5].blocked = true; // (5,3)
  town[4][4].blocked = true; // (4,4)
  town[3][4].blocked = true; // (4,3)
  // Rel tembus kolom 18 penuh (samping jalan kolom 14); stasiun di timur
  // gerbong (tepi kanan map, sesuai gambar: stasiun di batas Blok 5-6).
  railYAt(town, 18, 0, TOWN_H - 1);
  town[10][19].obj = 'station'; // (19,10)
  town[8][17].obj = 'conductor'; // x12 z18, posisi dikunci Agus
  // Bangunan stasiun lebar: petak di bawah gambarnya tidak bisa ditembus.
  for (const [bx, by] of [[17,9],[18,9],[19,9],[17,10],[18,10],[18,11]]) town[by][bx].blocked = true; // (9,20), selatan stasiun
  // Ukuran gambar bangunan menurut Agus: stasiun x13-15 z16-18 dan
  // Saloon x12-14 z12-14, seluruh petaknya tidak boleh ditembus.
  for (let x = 13; x <= 15; x++) for (let z = 16; z <= 18; z++) town[20 - x][z - 1].blocked = true;
  for (let x = 12; x <= 14; x++) for (let z = 12; z <= 14; z++) town[20 - x][z - 1].blocked = true;
  for (let x = 17; x <= 19; x++) for (let z = 12; z <= 14; z++) town[20 - x][z - 1].blocked = true; // Supply
  town[6][18].obj = 'train'; // lokomotif x14 z19 kata Agus
  town[4][18].obj = 'trainCar'; // gerbong x16 z19 kata Agus
  for (let x = 14; x <= 17; x++) town[20 - x][18].blocked = true; // kereta x14-17 z19 tidak bisa ditembus kata Agus
  // Bangunan tidak bisa ditembus, ukuran persis kata Agus.
  for (const [x1, x2, z1, z2] of [[2,7,12,14],[5,7,3,5],[12,14,2,4],[16,18,4,6]])
    for (let x = x1; x <= x2; x++) for (let z = z1; z <= z2; z++) town[20 - x][z - 1].blocked = true;
  // Jalan: baris 9 mendatar (barat ke Blok 4, timur ke Blok 6), kolom 14
  // utara-selatan (pintu utara ke Blok 2, pintu selatan ke Blok 8). Rel
  // dulu, jalan kemudian — di persilangan (18,9) rel yang terus.
  roadAt(town, [
    ...rng(0, TOWN_W - 1).map((gx) => [gx, 9]),
    ...rng(0, TOWN_H - 1).map((gy) => [14, gy]),
  ]);
  put(town, [[1, 7], [15, 7], [15, 11]], 'lantern'); // (1,7) jangkar simpan; (14,7)->(15,7) jalan 14, (14,11)->(15,11) jalan 14
  put(town, [[3, 5]], 'lamppost');
  put(town, [[5, 7]], 'planter');
  put(town, [[12, 5]], 'bench');
  put(town, [[15, 10]], 'mailbox'); // x10 z16, posisi Agus
  // v66: perkemahan (campTipi + campfire) pindah ke Bukit Angin (Blok 3).
  terrain(town, [[4, 1], [6, 1]], 'clay'); // x19 z13-14 jadi grass kata Agus
  return town;
}
