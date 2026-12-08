// Data game: barang, toko, resep, mesin, node panen.
// Pecahan 03-data.js (v16); angka dan harga tidak diubah.
// Semua data game. Angka Research, harga jual, resep, dan waktu crafting
// mengikuti PRD; yang tidak disebut PRD mengikuti laporan riset wiki
// (Fandom lama / NamuWiki) dan ditandai asalnya di komentar.

// Item: id -> {name, color, price}. price null = tidak bisa dijual (PRD:
// Coil dan Gear hanya komponen). Harga jual = harga PAPAN jual dari
// screenshot Roblox Agus (keputusan Agus 22:25, bukan harga panel yang
// kemungkinan sudah dikali 2 gamepass). Yang tidak teramati di papan
// ditandai "turunan" dan nilainya dipertahankan dari versi lama.
const ITEMS = {
  Log:       { name: 'Log',        color: '#a8763e', price: 7 },   // papan
  Pillar:    { name: 'Pillar',     color: '#8a5a33', price: 12 },  // papan
  Plank:     { name: 'Plank',      color: '#c9a86a', price: 6 },   // papan
  Firelog:   { name: 'Firelog',    color: '#e07b39', price: 11 },  // papan
  TreeSeed:  { name: 'Bibit Pohon', color: '#4fae6b', price: 5 }, // v83: beli di SUPPLY $10
  Brick:     { name: 'Brick',      color: '#b06040', price: 30 },  // turunan
  Glass:     { name: 'Glass',      color: '#9fd4e8', price: 15 },  // turunan
  IronOre:   { name: 'Iron Ore',   color: '#e07b39', price: 8 },   // turunan
  CopperOre: { name: 'Copper Ore', color: '#4fae9d', price: 6 },   // turunan
  TinOre:    { name: 'Tin Ore',    color: '#b8c4cc', price: 10 },  // turunan
  Sand:      { name: 'Sand',       color: '#e8d9a0', price: 4 },   // turunan
  Clay:      { name: 'Clay',       color: '#a5613f', price: 5 },   // turunan
  Cotton:    { name: 'Cotton',     color: '#f2ede0', price: 25 },  // papan
  IronIngot:   { name: 'Iron Ingot',   color: '#8d99a8', price: 24 }, // papan
  CopperIngot: { name: 'Copper Ingot', color: '#e08a5a', price: 18 }, // turunan
  BronzeIngot: { name: 'Bronze Ingot', color: '#c98f2e', price: 50 }, // turunan
  Coil:      { name: 'Coil',       color: '#d97b4f', price: null },
  Gear:      { name: 'Gear',       color: '#c9a86a', price: null },
  IronBeam:  { name: 'Iron Beam',  color: '#7d8894', price: 92 },  // papan
  IronFrame: { name: 'Iron Frame', color: '#6e7683', price: 82 },  // turunan
  Nails:     { name: 'Nails',      color: '#b8b0a0', price: 25 },  // turunan
  Motor:     { name: 'Motor',      color: '#e8b64c', price: 225 }, // PRD: 200-250, turunan
  WoodFrame: { name: 'Wood Frame', color: '#d9b06a', price: 47 },  // papan
  Table:     { name: 'Table',      color: '#a8763e', price: 73 },  // papan (wood table)
  Bench:     { name: 'Bench',      color: '#8a5a33', price: 70 },  // papan (wood bench)
  Window:    { name: 'Window',     color: '#9fd4e8', price: 84 },  // papan
  // v29: rantai tekstil + meriam. Harga jual ikut riset 4.2 (toko Textile
  // beli / kapal bajak laut); Wheel/Mold/Barrel komponen saja (price null,
  // seperti Coil/Gear). Cannon 1.500 = riset 4.2 ("Cannon s.d. 1.500"),
  // tetap item jual termahal (berikutnya Motor 225).
  Textiles:     { name: 'Textiles',      color: '#f2ede0', price: 35 },  // riset 4.2
  DyedTextiles: { name: 'Dyed Textiles', color: '#e07b9d', price: 16 },  // v30: papan 16 (bukan 55 harga kapal bajak laut di riset) supaya beli 24 di toko Textile tidak bisa dijual untung di Exchange/pelabuhan
  DyeCan:       { name: 'Dye Can',       color: '#4fae9d', price: 16 },  // riset 4.2
  Wheel:        { name: 'Wheel',         color: '#8d99a8', price: null },
  CannonMold:   { name: 'Cannon Casting Mold', color: '#e8d9a0', price: null },
  CannonBarrel: { name: 'Cannon Barrel', color: '#3a3f47', price: null },
  BronzeCannon: { name: 'Bronze Cannon', color: '#c98f2e', price: 1500 }, // riset 4.2
  Bed:          { name: 'Bed',           color: '#a8763e', price: 109 }, // riset 4.2 (kapal bajak laut)
  Piano:        { name: 'Piano',         color: '#2c2833', price: 360 }, // riset 4.2 (kapal 360; NamuWiki 350-400)
  // v35: komponen Toko Perkakas (wiki Tools Shop): dijual toko ke pemain
  // 192/141, harga papan di bawahnya supaya tidak ada arbitrase (aturan v30).
  Engine:       { name: 'Engine',        color: '#7d8894', price: 150 }, // turunan, di bawah harga toko 186
  DrillHead:    { name: 'Drill Head',    color: '#c98f2e', price: 110 }, // turunan, di bawah harga toko 133
  // v36: rantai emas (GoldOre dari Gunung, olah di Smelter) — harga Ingot
  // $120 / Plate $300 TURUNAN (NamuWiki dicek 2026-11-19, tidak ada harga
  // emas); Stone untuk Drill Head + Grinding Wheel; rantai pewarna;
  // Rack/Barrel/RackAdv bahan Storage Rack Advanced (price null seperti
  // Coil/Gear, tidak bisa dijual — tidak bisa dijadiin lubang arbitrase).
  GoldOre:      { name: 'Gold Ore',   color: '#ffd75e', price: 40 },  // turunan
  GoldIngot:    { name: 'Gold Ingot', color: '#ffd75e', price: 120 }, // turunan
  GoldPlate:    { name: 'Gold Plate', color: '#ffd75e', price: 300 }, // turunan
  Stone:        { name: 'Stone',      color: '#9aa3ad', price: 5 },   // turunan
  DyeFlower:    { name: 'Dye Flower', color: '#e07b9d', price: 6 },   // turunan
  Dye:          { name: 'Dye',        color: '#4fae9d', price: 8 },   // turunan
  TinCan:       { name: 'Tin Can',    color: '#b8c4cc', price: 12 },  // turunan
  GrindingWheel:{ name: 'Grinding Wheel', color: '#9aa3ad', price: null },
  Rack:         { name: 'Storage Rack',    color: '#8d99a8', price: null },
  Barrel:       { name: 'Storage Barrel',  color: '#7a5230', price: null },
  RackAdv:      { name: 'Storage Rack Advanced', color: '#6e6a72', price: null },
  SeedOak:      { name: 'Seed Oak',        color: '#4fae6b', price: 2 },  // turunan
  SeedPine:     { name: 'Seed Pine',       color: '#2e6b3e', price: 2 },  // turunan
  SeedPalm:     { name: 'Seed Palm',       color: '#e8b64c', price: 2 },  // turunan
  SeedCotton:   { name: 'Seed Cotton',     color: '#f2ede0', price: 2 },  // turunan
  SeedDye:      { name: 'Seed Dye Flower', color: '#e07b9d', price: 2 },  // turunan
};

// Nama map untuk HUD.
// v49: dunia = 8 map satu rantai utara-selatan. v50: sebagian nama diganti.
const MAP_NAMES = {
  ice: 'Gunung Es', meadow_n: 'Padang Rumput', meadow_e: 'Lembah Hijau', forest: 'Hutan Lebat',
  forest2: 'Hutan Kapas', plot: 'Lahan', town: 'Kota',
  meadow_s: 'Padang Ilalang', meadow_se: 'Savana Selatan', harbor: 'Teluk Pasir',
};

// v56: Peta pulau 3x3 (9 blok, semua bisa dimasuki). Tiap blok punya nama
// unik; HUD tampilkan nama blok, bukan nama map game. map = map game yang
// memuat blok itu.
// v61: Lembah Hijau pisah jadi map sendiri (meadow_e); Blok 3 cuma map
// meadow_n. v62: Blok 7 dan Blok 8 pisah (meadow_s + meadow_se) —
// sekarang tiap blok punya map sendiri. station = stasiun kereta di blok
// itu (cuma 1, 5, 9); plot = akses petak putih ke Lahan.
const BLOCKS = {
  1: { name: 'Gletser Kembar', map: 'ice', access: 'playable', station: 'Gunung' },
  2: { name: 'Belantara Sunyi', map: 'forest', access: 'playable' },
  3: { name: 'Bukit Angin', map: 'meadow_n', access: 'playable' },
  4: { name: 'Kebun Kapas', map: 'forest2', access: 'playable' },
  5: { name: 'Kota Utama', map: 'town', access: 'playable', station: 'Kota' },
  6: { name: 'Lembah Hijau', map: 'meadow_e', access: 'playable', plot: true },
  7: { name: 'Padang Ilalang', map: 'meadow_s', access: 'playable' },
  8: { name: 'Savana Selatan', map: 'meadow_se', access: 'playable' },
  9: { name: 'Pelabuhan Utama', map: 'harbor', access: 'playable', station: 'Pelabuhan' },
};

// Toko v2. sell = harga toko membeli dari pemain; buy = harga toko menjual
// ke pemain. Harga ikut riset wiki 4.2; yang tidak ada di riset memakai
// harga papan (ITEMS.price). Exchange membeli semua barang lain dengan
// harga papan supaya loop jual v1 tetap utuh. Pelabuhan: harga premium =
// yang terbesar antara harga riset gurun/kapal dan harga papan x1,2.
// v30: harga toko menjual ke pemain (buy) selalu di atas harga tertinggi
// toko membeli (sell, termasuk premi pelabuhan) supaya tidak ada arbitrase
// beli di satu tempat lalu jual untung di tempat lain tanpa produksi.
const HARBOR_RESEARCH = { WoodFrame: 32, Log: 8, Firelog: 12 };
function harborSellTable() {
  const t = {};
  for (const [id, it] of Object.entries(ITEMS)) {
    if (it.price === null || it.price === undefined) continue;
    t[id] = Math.max(HARBOR_RESEARCH[id] || 0, Math.ceil(it.price * 1.2));
  }
  return t;
}
// v84: menu SALOON. Efek menit beneran, makan lagi nambah waktu.
const FOODS = [
  { id: 'kopi', name: 'Kopi Hitam', price: 20, desc: 'Jalan cepat 25% selama 1 menit.', speed: 1.25, secs: 60 },
  { id: 'roti', name: 'Roti Daging', price: 30, desc: 'Jalan cepat 50% selama 3 menit.', speed: 1.5, secs: 180 },
  { id: 'sup', name: 'Sup Panas', price: 50, desc: 'Nembang, nambang, gali 2x cepat selama 3 menit.', work: 2, secs: 180 },
  { id: 'steak', name: 'Steak Saloon', price: 120, desc: 'Jalan cepat 50% dan kerja 2x cepat selama 3 menit.', speed: 1.5, work: 2, secs: 180 },
];

const SHOPS = {
  // v88: tiap toko tema sendiri, isi beda. Jual ke toko khusus lebih
  // mahal dari papan, beli lebih murah dari Exchange.
  saloon:     { name: 'SALOON', sell: {}, buy: {} },
  posko:      { name: 'Posko Hutan', sell: { Log: 9, Firelog: 12, Cotton: 28 }, buy: { TreeSeed: 10, Log: 10, Firelog: 14, Cotton: 30 } },
  gold:       { name: 'Pedagang Emas', sell: { GoldOre: 44, GoldIngot: 132, GoldPlate: 330 }, buy: { GoldOre: 48, GoldIngot: 144, GoldPlate: 360 } },
  carpenter:  { name: 'Carpenter',  sell: { Plank: 8, Pillar: 14, WoodFrame: 52 }, buy: { Plank: 9, Pillar: 16, WoodFrame: 58 } },
  blacksmith: { name: 'Blacksmith', sell: { IronIngot: 27, CopperIngot: 20, BronzeIngot: 55 }, buy: { IronIngot: 30, CopperIngot: 23, BronzeIngot: 60, Nails: 31 } },
  toolshop:   { name: 'Tool Shop',  sell: { IronBeam: 95 }, buy: { IronBeam: 112, Engine: 186, DrillHead: 133 } },
  textile:    { name: 'Textile',    sell: { Textiles: 39, DyedTextiles: 18, Dye: 9, DyeCan: 18 }, buy: { Textiles: 42, DyedTextiles: 21, Dye: 11, DyeCan: 21 } },
  exchange:   { name: 'Exchange',   sell: 'ALL', buy: { Plank: 10, Pillar: 20, Brick: 37, WoodFrame: 58, IronFrame: 100, IronBeam: 125, Coil: 38, Rack: 150, Barrel: 40, SeedOak: 5, DrillHead: 140, Engine: 195 } },
  harbor:     { name: 'Pelabuhan',  sell: harborSellTable(), buy: {} },
  supply:     { name: 'SUPPLY',     sell: { Sand: 5, Clay: 6, Brick: 33, Stone: 6, IronOre: 9, CopperOre: 7, TinOre: 11 }, buy: { Sand: 6, Clay: 8, Brick: 37, Stone: 8, IronOre: 12, CopperOre: 10, TinOre: 14, Rack: 140, Barrel: 38 } },
  // v36: desa gurun + kapal bajak laut di Pelabuhan — lokasi jual premium
  // (hanya jual, tidak beli), harga ikut NamuWiki (dicek 2026-11-19).
  // PERINGATAN: Dyed 60 di kapal > beli Textile 24 = LUBANG ARBITRASE
  // (beli 24, jual 60, untung 36 tanpa produksi). Sengaja tidak diubah:
  // harga Textile 24 sudah ada (jangan ubah harga lama, perintah Agus).
  // Perbaikan: naikkan beli Dyed di Textile jadi 65, atau batasi stok.
  desert:     { name: 'Desert Village', sell: { WoodFrame: 60, Log: 9, Firelog: 14, Wheel: 293 }, buy: {} },
  pirate:     { name: 'Kapal Toko', sell: Object.assign(harborSellTable(), { DyedTextiles: 20, Bed: 140, Engine: 185, Piano: 450, WoodFrame: 57, Wheel: 293 }), buy: {} }, // v37: Dyed 60->20 tutup arbitrase (premium pelabuhan: papan 16 x 1,2 = 19,2 dibulatkan 20)
};
// Posisi toko: obj di grid = 'shop_' + id.
// v50: toko kota disebar ke empat arah (tidak lagi menumpuk di baris utara).
// v51: salon (exchange) pindah ke (7,11) = x9,z8, tepat di utara Mayor (7,13),
// jadi Mayor tetap kelihatan di selatan salon. Semua minimal 3 petak dari
// toko lain, tidak di kolom rel (9), kolom jalan (8), baris jalan (2)/(6),
// kolom sungai (18), atau petak jangkar simpan.
const SHOP_SPOTS = [
  { map: 'town', gx: 7, gy: 11, id: 'saloon' },  // v84: SALOON khusus makan (x9,z8), utara Mayor
  { map: 'meadow_e', gx: 3, gy: 6, id: 'exchange' }, // v84: pedagang keliling Lembah Hijau (14,4)
  { map: 'meadow_s', gx: 6, gy: 3, id: 'posko' }, // v86: posko hutan Padang Ilalang (17,7)
  { map: 'forest', gx: 6, gy: 6, id: 'gold' }, // v86: pedagang emas Belantara Sunyi (14,7)
  { map: 'town', gx: 16, gy: 4, id: 'toolshop' }, // v59: (14,4)->(16,4), jalan z=15
  { map: 'town', gx: 3, gy: 8, id: 'blacksmith' },
  { map: 'town', gx: 16, gy: 12, id: 'textile' },
  { map: 'town', gx: 4, gy: 15, id: 'carpenter' },
  { map: 'town', gx: 12, gy: 16, id: 'supply' },
  { map: 'harbor', gx: 9, gy: 18, id: 'pirate' }, // v52: kapal bajak laut di air dekat dermaga
];

// Pintu keluar antar map: injak petak (gx,gy) pindah ke map `to`, lahir di
// petak (sx,sy) map tujuan. Mekanisme TP yang sama seperti jalan
// masuk/keluar lahan v12.
// v56: pulau 3x3 — pintu mengikuti jalan antar blok (gambar tangan Agus):
// utara/selatan di kolom jalan (8), timur/barat di baris jalan map itu.
// Dua blok bisa berbagi satu map (meadow_n, meadow_s): pintu di tepi yang
// v57 (rombak total ikut gambar tangan Agus): koridor utama di kanan —
// jalan kolom 17 + rel kolom 18 turun 2-5-8; jalan mendatar di tengah map
// (baris 8 atas, baris 10 tengah, baris 17 bawah); pintu di tepi tempat
// jalan bertemu (bukan lagi kolom 8/9 lama).
// v59 (angka kunci Agus (x,z) semua blok): pintu ikut jalan baru. Jalan
// Hutan Lebat selatan (z=16) dan jalan Kota utara (z=15) geser 1 petak —
// lahir ikut jalan map tujuan. Pintu utara Savana (14,0) cuma satu jalan,
// ke Kota.
// v60: pintu barat (0,9) di wilayah Blok 3, ke Hutan Lebat (Blok 2) —
// bukan ke Kota. Plot (11,11) di Blok 6, bukan Blok 3.
// v62: Blok 7 dan Blok 8 pisah — pintu timur Blok 7 (19,5) ke Savana
// Selatan, pintu barat Savana Selatan (0,5) ke Padang Ilalang, pintu
// utara Savana Selatan (14,0) ke Kota, pintu selatan Kota ke Savana
// Selatan. Pintu utara Blok 7 (14,0) tetap ke Hutan Kapas (Blok 4).
const MAP_EXITS = {
  ice: [
    { gx: 19, gy: 14, to: 'forest', sx: 1, sy: 14 }, // timur ke Blok 2 (jalan x=6, v58)
    { gx: 5, gy: 19, to: 'forest2', sx: 5, sy: 1 }, // selatan ke Blok 4 (jalan kolom 5)
  ],
  forest: [
    { gx: 0, gy: 14, to: 'ice', sx: 18, sy: 14 }, // barat ke Blok 1 (jalan x=6)
    { gx: 19, gy: 9, to: 'meadow_n', sx: 1, sy: 9 }, // timur ke Blok 3 (jalan x=11)
    { gx: 15, gy: 19, to: 'town', sx: 14, sy: 1 }, // selatan ke Blok 5 (jalan z=16, lahir di jalan z=15 kota)
  ],
  forest2: [
    { gx: 5, gy: 0, to: 'ice', sx: 5, sy: 18 }, // utara ke Blok 1
    { gx: 19, gy: 9, to: 'town', sx: 1, sy: 9 }, // timur ke Blok 5 (jalan x=11)
    { gx: 14, gy: 19, to: 'meadow_s', sx: 14, sy: 1 }, // selatan ke Blok 7 (jalan z=15)
  ],
  meadow_n: [
    { gx: 0, gy: 9, to: 'forest', sx: 18, sy: 9 }, // barat ke Blok 2 (jalan x=11, pintu di wilayah Blok 3)
    // v66: pintu timur ke Lembah Hijau dihapus, jalan cuma (11,1-5).
  ],
  meadow_e: [
    { gx: 0, gy: 9, to: 'town', sx: 18, sy: 9 }, // barat ke Blok 5 (jalan x=11, pulang dari Plot ke Kota langsung)
  ],
  plot: [
    // v67: pintu utara dihapus, keluar lahan cuma lewat tanah selatan
    // (checkMapTrigger + gatePos).
  ],
  town: [
    { gx: 14, gy: 0, to: 'forest', sx: 15, sy: 18 }, // utara ke Blok 2 (jalan z=15, lahir di jalan z=16 hutan)
    { gx: 0, gy: 9, to: 'forest2', sx: 18, sy: 9 }, // barat ke Blok 4 (jalan x=11)
    { gx: 19, gy: 9, to: 'meadow_e', sx: 1, sy: 9 }, // timur ke Blok 6 (jalan x=11)
    { gx: 14, gy: 19, to: 'meadow_se', sx: 14, sy: 1 }, // selatan ke Blok 8 (jalan z=15)
  ],
  meadow_s: [
    { gx: 14, gy: 0, to: 'forest2', sx: 14, sy: 18 }, // utara ke Blok 4 (jalan z=15)
    { gx: 19, gy: 5, to: 'meadow_se', sx: 1, sy: 5 }, // timur ke Blok 8 (jalan x=15)
  ],
  meadow_se: [
    { gx: 0, gy: 5, to: 'meadow_s', sx: 18, sy: 5 }, // barat ke Blok 7 (jalan x=15)
    { gx: 14, gy: 0, to: 'town', sx: 14, sy: 18 }, // utara ke Blok 5 (jalan z=15; Savana ke Kota langsung, tidak lagi lewat Blok 4)
    { gx: 19, gy: 5, to: 'harbor', sx: 1, sy: 5 }, // timur ke Blok 9 (jalan x=15)
  ],
  harbor: [
    { gx: 0, gy: 5, to: 'meadow_se', sx: 18, sy: 5 }, // barat ke Blok 8 (jalan x=15)
  ],
};
// Stasiun kereta 3 map (v59: Blok 5+9 ikut angka kunci Agus):
// [gx, gy] petak lahir saat naik kereta (petak jalan di sebelah bangunan
// stasiun): ice (6,18) -> lahir (5,18); town (19,10) -> lahir (17,9);
// harbor (9,8) -> lahir (9,5).
const TRAIN_SPAWN = { ice: [5, 18], town: [17, 9], harbor: [9, 5] };

// v49: Kota jadi KOTAK 20x20 seperti map lain. Plot mulai 16x12 lalu
// membesar tiap ekspansi sampai 24x16 (ukuran dasar sama dengan grid v1
// supaya simpan lama termigrasi utuh).
const TOWN_W = 20, TOWN_H = 20;
const PLOT_BASE_W = 16, PLOT_BASE_H = 12;
// Rantai ekspansi Mayor: struktur dan harga ikut game asli.
const EXPANSIONS = [
  { name: 'Size',   cost: 200,  w: 18, h: 13 },
  { name: 'Size+',  cost: 400,  w: 20, h: 14 },
  { name: 'Size++', cost: 800,  w: 22, h: 15 },
  { name: 'Size+++', cost: 2000, w: 24, h: 16 },
];
// Harga asli Auto Seller 175.000 terlalu jauh dari ekonomi harga papan;
// 5.000 = keputusan turunan (target akhir yang terjangkau sesudah pabrik jalan).
const AUTO_SELLER_COST = 5000;
const AUTO_SELLER_EVERY = 5; // detik antar penjualan otomatis

// Resep per mesin. in/out jumlah item, secs waktu crafting (Fandom lama).
// Sawhorse: 1 kayu = 3 plank (NamuWiki, Advanced Saw); Pillar 2 turunan.
const RECIPES = {
  sawhorse: [
    { id: 'plank',  out: 'Plank',  n: 3, in: { Log: 1 }, secs: 6 },
    { id: 'pillar', out: 'Pillar', n: 2, in: { Log: 1 }, secs: 6 },
  ],
  splitter: [
    { id: 'firelog', out: 'Firelog', n: 6, in: { Log: 1 }, secs: 7 },
  ],
  carpenter: [
    { id: 'woodframe', out: 'WoodFrame', n: 1, in: { Plank: 4, Nails: 4 }, secs: 20 },
    { id: 'table', out: 'Table', n: 1, in: { WoodFrame: 1, Pillar: 1 }, secs: 25 },
    { id: 'bench', out: 'Bench', n: 1, in: { WoodFrame: 1, Pillar: 1 }, secs: 20 },
    { id: 'window', out: 'Window', n: 1, in: { WoodFrame: 1, Glass: 1 }, secs: 25 },
    // v29: bahannya kini sudah ada semua (Textiles dari Textiles Machine).
    { id: 'bed', out: 'Bed', n: 1, in: { Textiles: 2, Pillar: 2, WoodFrame: 2, Nails: 2, Plank: 4 }, secs: 60 },
    { id: 'piano', out: 'Piano', n: 1, in: { IronFrame: 1, Bench: 1, Coil: 4, Table: 1 }, secs: 60 },
  ],
  oven: [
    { id: 'brick', out: 'Brick', n: 10, in: { Firelog: 3, Clay: 2 }, secs: 15 },
    { id: 'glass', out: 'Glass', n: 1, in: { Firelog: 3, Sand: 2 }, secs: 15 },
  ],
  smelter: [
    { id: 'iron',   out: 'IronIngot',   n: 1, in: { Firelog: 3, IronOre: 2 }, secs: 35 },
    { id: 'copper', out: 'CopperIngot', n: 1, in: { Firelog: 2, CopperOre: 1 }, secs: 15 },
    { id: 'bronze', out: 'BronzeIngot', n: 1, in: { Firelog: 2, CopperOre: 4, TinOre: 1 }, secs: 20 },
    { id: 'glass',  out: 'Glass', n: 1, in: { Firelog: 2, Sand: 2 }, secs: 15 },
    { id: 'brick',  out: 'Brick', n: 10, in: { Firelog: 2, Clay: 2 }, secs: 15 },
    // v36: rantai emas (keputusan Agus, tanpa mesin baru) — harga jual turunan.
    { id: 'goldingot', out: 'GoldIngot', n: 1, in: { Firelog: 3, GoldOre: 2 }, secs: 35 },
    { id: 'goldplate', out: 'GoldPlate', n: 1, in: { GoldIngot: 2 }, secs: 20 },
  ],
  blacksmith: [
    { id: 'coil',  out: 'Coil',  n: 1, in: { CopperIngot: 1 }, secs: 20 },
    { id: 'beam',  out: 'IronBeam',  n: 1, in: { IronIngot: 1 }, secs: 20 },
    { id: 'frame', out: 'IronFrame', n: 1, in: { IronIngot: 2 }, secs: 30 },
    { id: 'gear',  out: 'Gear',  n: 1, in: { BronzeIngot: 1 }, secs: 25 },
    { id: 'nails', out: 'Nails', n: 10, in: { IronIngot: 1 }, secs: 20 }, // 10: NamuWiki
    { id: 'motor', out: 'Motor', n: 1, in: { Coil: 1, IronFrame: 1, Gear: 1 }, secs: 50 },
    // v36: Grinding Wheel dibeli Blacksmith $50 (NamuWiki, tanpa resep) —
    // resep TURUNAN: 1 Iron Ingot + 1 Stone. Tin Can dari TinOre (rantai
    // pewarna). Drill Head: 5 Stone + Iron Beam, 50 dtk (riset wiki).
    { id: 'grindwheel', out: 'GrindingWheel', n: 1, in: { IronIngot: 1, Stone: 1 }, secs: 15 },
    { id: 'tincan', out: 'TinCan', n: 1, in: { TinOre: 1 }, secs: 10 },
    { id: 'drillhead', out: 'DrillHead', n: 1, in: { Stone: 5, IronBeam: 1 }, secs: 50 },
  ],
  // v29: mesin baru. Electric Saw = resep Sawhorse 2x lebih cepat (3 dtk).
  // Advanced Saw: 2 Log jadi 7 Plank 10 dtk (riset); Pillar 4 turunan simetris.
  elecSaw: [
    { id: 'plank',  out: 'Plank',  n: 3, in: { Log: 1 }, secs: 3 },
    { id: 'pillar', out: 'Pillar', n: 2, in: { Log: 1 }, secs: 3 },
  ],
  advSaw: [
    { id: 'plank',  out: 'Plank',  n: 7, in: { Log: 2 }, secs: 10 },
    { id: 'pillar', out: 'Pillar', n: 4, in: { Log: 2 }, secs: 10 },
  ],
  textiles: [
    { id: 'textiles', out: 'Textiles', n: 5, in: { Cotton: 50 }, secs: 7 },
    { id: 'dyed', out: 'DyedTextiles', n: 5, in: { Textiles: 5, DyeCan: 1 }, secs: 10 },
  ],
  // Mining Drill: disederhanakan dari riset (tanpa Drill Head dan tanpa
  // Steam Engine, keduanya belum ada) — angka pertama riset (Drill Head)
  // dibuang, Firelog dipertahankan; waktu ikut riset.
  drill: [
    { id: 'iron',   out: 'IronOre',   n: 10, in: { Firelog: 3, DrillHead: 1 }, secs: 30 },
    { id: 'copper', out: 'CopperOre', n: 10, in: { Firelog: 2, DrillHead: 1 }, secs: 20 },
    { id: 'tin',    out: 'TinOre',    n: 10, in: { Firelog: 2, DrillHead: 1 }, secs: 20 },
    { id: 'clay',   out: 'Clay',      n: 10, in: { Firelog: 2, DrillHead: 1 }, secs: 10 },
    { id: 'sand',   out: 'Sand',      n: 10, in: { Firelog: 1, DrillHead: 1 }, secs: 10 },
  ],
  // Construction Crafter: rantai meriam ikut riset 3.3; waktu dipilih
  // sendiri (riset diam) — Barrel dan Cannon paling lama.
  crafter: [
    { id: 'wheel',  out: 'Wheel',        n: 1, in: { Coil: 1, WoodFrame: 1, Gear: 2, Log: 2 }, secs: 20 },
    { id: 'mold',   out: 'CannonMold',   n: 1, in: { Sand: 5, IronFrame: 1 }, secs: 30 },
    { id: 'barrel', out: 'CannonBarrel', n: 1, in: { BronzeIngot: 5, CannonMold: 2 }, secs: 90 },
    { id: 'cannon', out: 'BronzeCannon', n: 1, in: { CannonBarrel: 1, Wheel: 4, WoodFrame: 1 }, secs: 120 },
    // v36: Storage Rack Advanced — 1 Engine + 1 Rack + 4 Barrel, 120 dtk,
    // 5 housing (wiki Storage Rack Advanced). Rack/Barrel di sini ITEM
    // (bukan bangunan): dibeli di Exchange, tidak bisa dijual.
    { id: 'rackadv', out: 'RackAdv', n: 1, in: { Engine: 1, Rack: 1, Barrel: 4 }, secs: 120 },
  ],
  // v36: Mixing Machine — rantai pewarna: Dye Flower (dari benih) jadi Dye,
  // lalu Dye + Tin Can jadi Dye Can. Riset $300 (turunan).
  mixer: [
    { id: 'dye',    out: 'Dye',    n: 1, in: { DyeFlower: 5 }, secs: 10 },
    { id: 'dyecan', out: 'DyeCan', n: 1, in: { Dye: 1, TinCan: 1 }, secs: 10 },
  ],
  // Tree Generator dan Harvester tidak punya resep: perilakunya di
  // 09-mesin.js (tanam/tebang otomatis), bukan crafting.
};

const MACHINES = {
  sawhorse:   { name: 'Sawhorse',     desc: 'Potong kayu jadi Plank dan Pillar. Manual: hanya jalan kalau kamu berdiri di sebelahnya.', color: '#a8763e', research: { money: 25 } },
  splitter:   { name: 'Log Splitter', desc: 'Membelah log menjadi bahan bakar peleburan.', color: '#7a5230', research: { money: 25 } },
  carpenter:  { name: 'Carpenter',    desc: 'Crafting otomatis produk kayu dan furnitur.', color: '#c9a86a', research: { money: 50 } },
  oven:       { name: 'Oven',         desc: 'Tungku awal untuk bata dan kaca.', color: '#b06040', research: { money: 100 } },
  smelter:    { name: 'Smelter',      desc: 'Peleburan semua ingot dengan bahan bakar Firelog.', color: '#96553c', research: { money: 500 } },
  blacksmith: { name: 'Blacksmith',   desc: 'Crafting otomatis komponen logam.', color: '#8d99a8', research: { money: 1000 } },
  // v29: biaya riset mengikuti laporan wiki; yang tidak bisa dipanggul
  // sebagai material (Advanced Saw di biaya Textiles Machine) diadaptasi
  // jadi uang (lihat ROADMAP v29).
  elecSaw:   { name: 'Electric Saw',   desc: 'Gergaji otomatis: Log jadi Plank dan Pillar 2x lebih cepat.', color: '#d8c25a', research: { money: 100 } },
  advSaw:    { name: 'Advanced Saw',   desc: 'Gergaji lanjutan: 2 Log jadi 7 Plank.', color: '#e8b64c', research: { money: 500 } },
  textiles:  { name: 'Textiles Machine', desc: 'Kapas jadi kain, kain + Dye Can jadi kain celup.', color: '#f2ede0', research: { money: 500 } },
  drill:     { name: 'Mining Drill',   desc: 'Menggali 10 bijih per siklus, bahan Firelog dan Drill Head.', color: '#7d8894', research: { money: 500 } },
  harvester: { name: 'Harvester',      desc: 'Menebang pohon di belakang mesin, radius 3 petak, jadi 3 Log.', color: '#4fae6b', research: { money: 1000 } },
  treeGen:   { name: 'Tree Generator', desc: 'Pohon tumbuh di mesin dari Bibit Pohon, isi maks 10.', color: '#2f6b33', research: { money: 500 } },
  crafter:   { name: 'Construction Crafter', desc: 'Membuat roda, cetakan meriam, dan Bronze Cannon.', color: '#8d99a8', research: { money: 2000 } },
  // v36: Mixing Machine (rantai pewarna, riset $300 turunan), Ore Generator
  // ($5.000, hasilkan bijih otomatis seperti Tree Generator hasilkan pohon),
  // Storage Crane (ambil barang dari storage sebelah, riset $300 turunan).
  mixer:     { name: 'Mixing Machine', desc: 'Dye Flower jadi Dye, lalu Dye + Tin Can jadi Dye Can.', color: '#4fae9d', research: { money: 300 } },
  crane:     { name: 'Storage Crane', desc: 'Mengambil 1 barang dari storage di sebelah ke output.', color: '#e8b64c', research: { money: 300 } },
};

// Biaya taruh bangunan. Mesin gratis sesudah riset; conveyor $100 (NamuWiki).
// Sisanya keputusan game, ditulis di sini supaya satu tempat.
// v36: Sorter $150 (turunan), Storage Barrel $40 (turunan); rackAdv $0
// karena ditempatkan dari item RackAdv di tas (dibuat di Crafter), bukan
// dibeli dengan uang.
const BUILD_COST = {
  // v79: bangun mesin bayar uang per bangunan (riset uang saja, tanpa bahan).
  sawhorse: 25, splitter: 25, carpenter: 50, oven: 100, smelter: 250,
  blacksmith: 500, elecSaw: 100, advSaw: 500, textiles: 500, drill: 500,
  harvester: 1000, treeGen: 500, crafter: 1000, mixer: 300, crane: 300,
  conveyor: 100, conveyorTilt: 100, sorter: 150,
  // v64: bangunan conveyor baru (bukan upgrade) — Dual $150, Tri $200.
  conveyorDual: 150, conveyorTri: 200,
  box: 20, container: 60, rack: 150, barrel: 40, rackAdv: 0, autoSeller: 0,
  wallWood: 10, wallIron: 30, lantern: 15, flowers: 5,
  statueLion: 500, statueMiner: 1000, statueLumber: 1000, statueSmith: 2000, statueLiberty: 5000,
};
const STORAGE_CAP = { box: 50, container: 200, rack: 500, barrel: 100, rackAdv: 1000, autoSeller: 1000 };

const CATEGORIES = [
  { id: 'conveyors', name: 'Conveyors', items: [
    { id: 'conveyor', kind: 'conveyor', name: 'Conveyor', sub: '$100', color: '#e8b64c' },
    { id: 'sorter', kind: 'conveyor', name: 'Sorter', sub: '$150', color: '#9a6a9a' },
    // v64: dua bangunan baru (bukan upgrade conveyor) — masuk belakang,
    // keluar ke beberapa arah bergantian. Lihat convOutDirs (09-mesin.js).
    { id: 'conveyorDual', kind: 'conveyor', name: 'Dual Conveyor', sub: '$150', color: '#e8b64c' },
    { id: 'conveyorTri', kind: 'conveyor', name: 'Tri Conveyor', sub: '$200', color: '#e8b64c' },
  ] },
  { id: 'machines', name: 'Machines', items: [
    { id: 'sawhorse', kind: 'machine', name: 'Sawhorse', sub: 'Bangun $25', color: '#a8763e' },
    { id: 'splitter', kind: 'machine', name: 'Log Splitter', sub: 'Bangun $25', color: '#7a5230' },
    { id: 'carpenter', kind: 'machine', name: 'Carpenter', sub: 'Bangun $50', color: '#c9a86a' },
    { id: 'oven', kind: 'machine', name: 'Oven', sub: 'Bangun $100', color: '#b06040' },
    { id: 'smelter', kind: 'machine', name: 'Smelter', sub: 'Bangun $250', color: '#96553c' },
    { id: 'blacksmith', kind: 'machine', name: 'Blacksmith', sub: 'Bangun $500', color: '#8d99a8' },
    { id: 'elecSaw', kind: 'machine', name: 'Electric Saw', sub: 'Bangun $100', color: '#d8c25a' },
    { id: 'advSaw', kind: 'machine', name: 'Advanced Saw', sub: 'Bangun $500', color: '#e8b64c' },
    { id: 'textiles', kind: 'machine', name: 'Textiles Machine', sub: 'Bangun $500', color: '#f2ede0' },
    { id: 'drill', kind: 'machine', name: 'Mining Drill', sub: 'Bangun $500', color: '#7d8894' },
    { id: 'harvester', kind: 'machine', name: 'Harvester', sub: 'Bangun $1.000', color: '#4fae6b' },
    { id: 'treeGen', kind: 'machine', name: 'Tree Generator', sub: 'Bangun $500', color: '#2f6b33' },
    { id: 'crafter', kind: 'machine', name: 'Construction Crafter', sub: 'Bangun $1.000', color: '#8d99a8' },
    { id: 'mixer', kind: 'machine', name: 'Mixing Machine', sub: 'Bangun $300', color: '#4fae9d' },
    { id: 'crane', kind: 'machine', name: 'Storage Crane', sub: 'Bangun $300', color: '#e8b64c' },
  ] },
  { id: 'storages', name: 'Storages', items: [
    { id: 'box', kind: 'storage', name: 'Wooden Box', sub: '$20, 50 slot', color: '#8a5a33' },
    { id: 'container', kind: 'storage', name: 'Container', sub: '$60, 200 slot', color: '#4f7a94' },
    { id: 'rack', kind: 'storage', name: 'Storage Rack', sub: '$150, 500 slot', color: '#6e6a72' },
    { id: 'barrel', kind: 'storage', name: 'Storage Barrel', sub: '$40, 100 slot', color: '#7a5230' },
    { id: 'rackAdv', kind: 'storage', name: 'Storage Rack Advanced', sub: 'Crafter: Engine + Rack + 4 Barrel, 1.000 slot', color: '#6e6a72' },
    // v75: Auto Seller jadi bangunan; terbuka sesudah beli di Mayor.
    { id: 'autoSeller', kind: 'storage', name: 'Auto Seller', sub: 'Barang masuk langsung terjual', color: '#d3a64b' },
  ] },
  { id: 'decorations', name: 'Decorations', items: [
    { id: 'lantern', kind: 'decor', name: 'Lantern', sub: '$15', color: '#ffd75e' },
    { id: 'flowers', kind: 'decor', name: 'Flowers', sub: '$5', color: '#d97ba8' },
  ] },
  { id: 'structures', name: 'Structures', items: [
    { id: 'wallWood', kind: 'wall', name: 'Wood Wall', sub: '$10', color: '#7a5230' },
    { id: 'wallIron', kind: 'wall', name: 'Iron Wall', sub: '$30', color: '#5d6773' },
  ] },
  { id: 'statues', name: 'Statues', items: [
    { id: 'statueLion', kind: 'statue', name: 'Lion', sub: '+50 Housing, $500', color: '#c98f2e' },
    { id: 'statueMiner', kind: 'statue', name: 'Miner', sub: '+100 Housing, $1.000', color: '#8d99a8' },
    { id: 'statueLumber', kind: 'statue', name: 'Lumberjack', sub: '+100 Housing, $1.000', color: '#2f6b33' },
    { id: 'statueSmith', kind: 'statue', name: 'Blacksmiths', sub: '+150 Housing, $2.000', color: '#6e7683' },
    { id: 'statueLiberty', kind: 'statue', name: 'Liberty', sub: '+200 Housing, $5.000', color: '#4fae9d' },
  ] },
];

// Perkakas: node apa ditebang dengan apa, berapa ayunan, hasil per ayunan.
const TOOLS = {
  axe: { name: 'Kapak', sprite: 'axe' },
  pickaxe: { name: 'Pickaxe', sprite: 'pickaxe' },
  shovel: { name: 'Sekop', sprite: 'shovel' },
};
const NODES = {
  tree:      { tool: 'axe',     swings: 3, item: 'Log',       regrow: 45, hp: 3 },
  oreIron:   { tool: 'pickaxe', swings: 3, item: 'IronOre',   regrow: 60, hp: 3 },
  oreCopper: { tool: 'pickaxe', swings: 3, item: 'CopperOre', regrow: 60, hp: 3 },
  oreTin:    { tool: 'pickaxe', swings: 3, item: 'TinOre',    regrow: 60, hp: 3 },
  cotton:    { tool: 'axe',     swings: 2, item: 'Cotton',    regrow: 45, hp: 2 },
  sand:      { tool: 'shovel',  swings: 1, item: 'Sand',      regrow: 0,  hp: 0 },
  clay:      { tool: 'shovel',  swings: 1, item: 'Clay',      regrow: 0,  hp: 0 },
  // v36: batu + Gold Ore di Gunung; Oak/Pine/Palm/Dye dari benih (lihat
  // SEED_PLANTS) — jenis pohon yang sama, hasil Log (kecuali Dye Flower).
  stone:     { tool: 'pickaxe', swings: 3, item: 'Stone',     regrow: 60, hp: 3 },
  goldOre:   { tool: 'pickaxe', swings: 3, item: 'GoldOre',   regrow: 60, hp: 3 },
  treeOak:   { tool: 'axe',     swings: 3, item: 'Log',       regrow: 45, hp: 3 },
  treePine:  { tool: 'axe',     swings: 3, item: 'Log',       regrow: 45, hp: 3 },
  palm:      { tool: 'axe',     swings: 3, item: 'Log',       regrow: 45, hp: 3 },
  dyeplant:  { tool: 'axe',     swings: 2, item: 'DyeFlower', regrow: 45, hp: 2 },
};
const HARVEST_TEXT = { // teks melayang panen, kunci = obj atau terrain
  tree: '+1 Log', oreIron: '+1 Iron Ore', oreCopper: '+1 Copper Ore',
  oreTin: '+1 Tin Ore', sand: '+1 Sand', clay: '+1 Clay', cotton: '+1 Cotton',
  stone: '+1 Stone', goldOre: '+1 Gold Ore', treeOak: '+1 Log',
  treePine: '+1 Log', palm: '+1 Log', dyeplant: '+1 Dye Flower',
};

// ---- v36: benih + tumbuh bertahap ----
// Benih didapat dari menggali tunggul dengan sekop (lihat digStump di
// 07-pemain.js). Tanam di rumput lahan: pohon tumbuh bertahap, tiap tahap
// `secs` detik; stage 0..stages-1 muda (tidak bisa ditebang), stage =
// stages dewasa (hp penuh). Tanaman pewarna untuk rantai Dye Can.
const SEED_PLANTS = {
  SeedOak:    { obj: 'treeOak',  stages: 4, secs: 15 },
  SeedPine:   { obj: 'treePine', stages: 4, secs: 15 },
  SeedPalm:   { obj: 'palm',     stages: 3, secs: 15 },
  SeedCotton: { obj: 'cotton',   stages: 2, secs: 10 },
  SeedDye:    { obj: 'dyeplant', stages: 2, secs: 10 },
};
const PLANT_GROWTH = {
  treeOak: { stages: 4, secs: 15 }, treePine: { stages: 4, secs: 15 },
  palm:    { stages: 3, secs: 15 }, cotton:   { stages: 2, secs: 10 },
  dyeplant:{ stages: 2, secs: 10 },
};
// Tunggul yang bisa digali sekop (tunggul hilang, jadi benih).
const DIGGABLE = { tree: 1, treeOak: 1, treePine: 1, palm: 1, cotton: 1, dyeplant: 1 };
// Benih dari tunggul apa (pohon biasa selalu Oak supaya deterministik).
const STUMP_SEED = { tree: 'SeedOak', treeOak: 'SeedOak', treePine: 'SeedPine', palm: 'SeedPalm', cotton: 'SeedCotton', dyeplant: 'SeedDye' };

// ---- v35: perkakas, wagon, patung + housing, badge ----
// Perkakas: tingkat 0 = belum punya, 1 = dasar, 2 = bronze, 3 = iron.
// Harga ikut wiki (bronze $250, iron $1.000); dasar sekop/pickaxe $100
// turunan (kapak dasar gratis sejak awal). Naik tingkat mengurangi ayunan.
// v36: kapak Steel $2.500 tingkat 4 (NamuWiki) — hanya kapak yang bisa
// sampai Steel, sekop/pickaxe maks Iron (tingkat 3).
const TOOL_LEVEL_NAMES = ['Belum punya', 'Dasar', 'Bronze', 'Iron', 'Steel'];
const TOOL_UPGRADE_COST = { 0: 100, 1: 250, 2: 1000, 3: 2500 }; // biaya 0->1, 1->2, 2->3, 3->4
// Ayunan panen = ayunan node dikurangi bonus tingkat (minimal 1).
function swingsFor(node, toolLevel) {
  return Math.max(1, node.swings - Math.max(0, toolLevel - 1));
}

// Wagon: tingkat kapasitas (biaya turunan) + kuda (kecepatan, ikut wiki:
// speed+ $100, 2 kuda speed++ $500). Kecepatan jalan kaki lv1 = 1x,
// wagon lv2 = pengali di bawah, kereta lv3 = perjalanan instan.
const WAGON_BUY_COST = 100;
const WAGON_RESPAWN_COST = 5;
const WAGON_LEVELS = [
  { cap: 5, cost: 100 },
  { cap: 10, cost: 500 },
  { cap: 20, cost: 1500 },
  { cap: 40, cost: 4000 },
];
const WAGON_HORSE_COST = { 0: 100, 1: 500 }; // 0->1 kuda, 1->2 kuda
const WAGON_SPEED_MULT = [1.6, 2.0, 2.5]; // kuda 0, 1, 2

// Housing: batas dasar 600 (wiki Plots), tiap bangunan menambah pemakaian;
// patung menambah batas. Angka pemakaian turunan (mesin paling berat).
const HOUSING_BASE = 300; // diturunkan supaya lahan tidak kebanyakan bangunan dan lag
const HOUSING_COST = { machine: 10, conveyor: 2, storage: 5, wall: 1, decor: 1, statue: 0 };
const STATUES = {
  statueLion:    { name: 'Lion',       bonus: 50,  cost: 500 },
  statueMiner:   { name: 'Miner',      bonus: 100, cost: 1000 },
  statueLumber:  { name: 'Lumberjack', bonus: 100, cost: 1000 },
  statueSmith:   { name: 'Blacksmiths', bonus: 150, cost: 2000 },
  statueLiberty: { name: 'Liberty',    bonus: 200, cost: 5000 },
};

// Badge: diberikan saat resep dibuka (research). Research tetap jadi cara
// membuka; badge hanya penanda pencapaian (bukan kunci baru).
const BADGES = {
  carpenter:  { name: 'Carpenter',  desc: 'Membuka resep Carpenter' },
  blacksmith: { name: 'Blacksmith', desc: 'Membuka resep Blacksmith' },
  harvester:  { name: 'Harvester',  desc: 'Membuka resep Harvester' },
  drill:      { name: 'Mining Drill', desc: 'Membuka resep Mining Drill' },
  cannon:     { name: 'Bronze Cannon', desc: 'Membuka resep Bronze Cannon' }, // v36
};
// Mesin apa memberi badge apa (crafter memberi badge Cannon, bukan 'crafter').
const RESEARCH_BADGE = { carpenter: 'carpenter', blacksmith: 'blacksmith', harvester: 'harvester', drill: 'drill', crafter: 'cannon' };

// ---- v36: batas item aktif, biaya slot, ekspansi per save, warna conveyor ----
// Batas item aktif global (wiki: mesin berhenti kalau barang di dunia
// sudah 150, tidak termasuk yang di dalam chest). Yang dihitung: output
// mesin + barang di conveyor (bukan storage, bukan peti wagon, bukan tas).
const ACTIVE_ITEM_LIMIT = 150;
// Buka save slot 2/3/4 bayar (wiki Plots): slot dengan data dihitung sudah
// terbuka; biaya dipotong saat membuka slot kosong yang masih terkunci.
const SLOT_UNLOCK_COST = { 2: 25000, 3: 50000, 4: 100000 };
// Biaya ekspansi per save (wiki Plots): pengali terhadap harga dasar
// (200/400/800/2000) — total per save $1.700/$3.400/$8.500/$17.000.
const SLOT_EXP_MULT = { 1: 0.5, 2: 1, 3: 2.5, 4: 5 };
// Warna conveyor (visual saja, tersimpan di entri conveyor). Emas = default.
const CONVEYOR_COLORS = { purple: '#9a6a9a', red: '#c0392b', green: '#4fae6b', orange: '#e07b39', blue: '#4f7ab8' };
const CONVEYOR_COLOR_NAMES = { gold: 'Emas', purple: 'Ungu', red: 'Merah', green: 'Hijau', orange: 'Oranye', blue: 'Biru' };
const CONVEYOR_COLOR_HEX = { gold: '#e8b64c', purple: '#9a6a9a', red: '#c0392b', green: '#4fae6b', orange: '#e07b39', blue: '#4f7ab8' };

// Riwayat versi untuk tombol Book di dalam game (ringkasan ROADMAP.md).
const CHANGELOG = [
  ['v1', 'Factory Isle: dunia peta 3x3, lahan, kereta Trading Co., wagon, toko beda isi, SALOON makan, Posko Hutan, Pedagang Emas, Exchange keliling, riset dan bangun mesin bayar uang, conveyor Dual Tri Sorter, Tree Generator, Harvester, Auto Seller, panel Admin, peta mini.'],
];

