// v49: Gurun + Pelabuhan, 20x20 — ujung TIMUR-SELATAN pulau 3x3 (Blok 9).
// Desa gurun di timur laut (pasir), pantai + dermaga di selatan (laut),
// pulau palem di teluk tenggara (dicapai dengan berenang), stasiun +
// kereta di ujung timur rel baris 9.
// v59 (angka kunci Agus (x,z) Blok 9): jalan x=15 (baris 5, z 1-10, barat
// ke Blok 8); rel x=11 (baris 9, z 1-10); kereta di ujung timur rel
// (lokomotif (11,9) menghadap timur, gerbong di timurnya (11,10)); stasiun
// di utara gerbong (12,10). Toko Pelabuhan pindah ke (4,7) supaya tidak
// menabrak rel baris 9. Sungai masuk dari barat di baris 11 (lanjutan Padang
// Rumput Selatan), turun kolom 18 ke teluk.
function buildHarbor() {
  const harbor = makeGrid(MAP_W, MAP_H);
  // Seluruh daratan pelabuhan pasir.
  terrain(harbor, [...rng(0, MAP_W - 1).flatMap((gx) => rng(0, MAP_H - 1).map((gy) => [gx, gy]))], 'sandFloor');
  // Jalan: baris 5 dari pintu barat (Blok 8) ke tengah map.
  terrain(harbor, rng(0, 9).map((gx) => [gx, 5]), 'road');
  // Rel terminus: mendatar baris 9 (barat ke Blok 8).
  terrain(harbor, rng(0, 9).map((gx) => [gx, 9]), 'railX'); // pasir bukan rumput, railXAt tidak nempel
  harbor[8][9].obj = 'station'; // (9,8), utara lokomotif
  harbor[7][9].obj = 'conductor'; // (13,10), utara stasiun, petak kosong
  harbor[9][9].obj = 'train'; // (9,9), lokomotif di ujung depan (v74)
  harbor[9][8].obj = 'trainCar'; // (8,9), gerbong di belakang lokomotif
  for (const s of SHOP_SPOTS.filter((s) => s.map === 'harbor')) harbor[s.gy][s.gx].obj = 'shop_' + s.id;
  // Laut: tepi selatan + jalur timur + teluk tenggara.
  terrain(harbor, [...rng(0, MAP_W - 1).flatMap((gx) => [[gx, 18], [gx, 19]])], 'water');
  terrain(harbor, rng(0, 17).map((gy) => [MAP_W - 1, gy]), 'water');
  terrain(harbor, [...rng(13, 19).flatMap((gx) => rng(15, 17).map((gy) => [gx, gy]))], 'water');
  // v56: sungai dari Padang Rumput Selatan masuk dari barat di baris 11,
  // turun kolom 18 ke teluk.
  terrain(harbor, rng(0, 18).map((gx) => [gx, 11]), 'water');
  terrain(harbor, rng(0, 14).map((gy) => [18, gy]), 'water');
  // Jembatan menyeberangi sungai ke dermaga dan kapal.
  terrain(harbor, [[7, 11], [8, 11]], 'bridge');
  // Dermaga menjorok ke laut.
  terrain(harbor, [[7, 17], [8, 17], [7, 18], [8, 18]], 'dock');
  // Pulau palem di teluk: 3 petak rumput, 2 palem, 1 petak mendarat (15,17).
  terrain(harbor, [[15, 16], [16, 16], [15, 17]], 'sandFloor');
  put(harbor, [[15, 16], [16, 16]], 'palm');
  put(harbor, [[10, 8]], 'lantern');
  // Desa gurun hiasan: dua rumah pasir + sumur, toko cuma di kapal.
  harbor[2][11].obj = 'desertHouse';
  harbor[3][14].obj = 'desertHouse2';
  harbor[4][12].obj = 'desertWell';
  return harbor;
}
