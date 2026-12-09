// Uang, jual beli, research. Tanpa DOM: kembalikan hasil, UI yang bicara.
function fmt(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function sellPrice(id) {
  const it = ITEMS[id];
  return it ? it.price : null;
}

// Harga toko membeli dari pemain. Exchange ('ALL') memakai harga papan
// untuk semua barang yang bisa dijual.
// v88: timer jual Exchange dan Pelabuhan. Lima pertama per barang harga
// normal, lewat itu setengah harga, timer 3 menit lalu normal lagi.
// Timer jual semua toko, kuota beda-beda ikut foto AllSellPanel.
const SELL_QUOTA = { Log:30, Pillar:15, Plank:15, Firelog:120, Brick:50, Cotton:150,
  IronIngot:10, IronBeam:5, IronFrame:15, Nails:50, WoodFrame:20, Table:5, Bench:5,
  Window:5, Bed:20, Piano:5, Textiles:10, DyedTextiles:10, DyeCan:12, Wheel:10,
  BronzeCannon:6, Engine:20, DrillHead:300, GoldIngot:8, GoldPlate:4 };
const VIP_COST = 500000;
function sellQuota(id) { return SELL_QUOTA[id] || 5; }
function sellTaxRate() { return adminOn() ? 0 : (S.vip ? 0.15 : 0.30); }
function afterTax(gain) { return Math.floor(gain * (1 - sellTaxRate())); }
// Gamepass beli di Mayor pakai uang game. Admin OP: semua bonus nyala.
const GAMEPASSES = [
  { id: 'gpMoney', name: 'Uang Jual 2x', cost: 250000 },
  { id: 'gpSpeed', name: 'Jalan Cepat +50%', cost: 100000 },
  { id: 'gpWork', name: 'Kerja 2x Cepat', cost: 250000 },
  { id: 'gpMachine', name: 'Mesin 2x Cepat', cost: 250000 },
  { id: 'gpWagon', name: 'Wagon 2x Lebih Besar', cost: 100000 },
];
function gpOn(id) { return adminOn() || !!(S.gamepass && S.gamepass[id]); }
function sellMult() { return gpOn('gpMoney') ? 2 : 1; }
// Waktu kuota penuh lagi beda-beda: barang susah dibuat lebih lama.
// Ikut harga papan, 1 sampai 10 menit. Contoh Piano maks 5 penuh 5 menit.
function sellRefillSecs(id) {
  const p = (ITEMS[id] && ITEMS[id].price) || 60;
  return Math.max(60, Math.min(600, Math.round(p / 60) * 60));
}
function sellTimerState(shopId, id) {
  if (adminOn()) return null; // Admin tidak kena kuota
  S.sellTimer = S.sellTimer || {};
  const k = shopId + ':' + id;
  const st = S.sellTimer[k];
  const max = sellQuota(id), refill = sellRefillSecs(id) / max;
  if (!st) return { count: 0, left: max, remain: 0, frac: 1 };
  // Save lama bentuk {count, until}: ubah jadi jadwal nambah satu-satu.
  if (st.next === undefined) { st.next = st.until - sellRefillSecs(id) + refill; delete st.until; }
  st.count = Math.min(st.count, max);
  while (st.count > 0 && S.time >= st.next) { st.count--; st.next += refill; }
  if (st.count <= 0) { delete S.sellTimer[k]; return { count: 0, left: max, remain: 0, frac: 1 }; }
  const left = max - st.count;
  const progress = 1 - Math.max(0, st.next - S.time) / refill;
  return { count: st.count, left, remain: Math.ceil(st.next - S.time), frac: (left + progress) / max };
}
function shopSellPrice(shopId, id) {
  const shop = SHOPS[shopId];
  if (!shop) return null;
  let p;
  if (shop.sell === 'ALL') p = sellPrice(id);
  else p = shop.sell[id] === undefined ? null : shop.sell[id];
  if (p === null || p === undefined) return null;
  const st = sellTimerState(shopId, id);
  if (st && st.left <= 0) return Math.floor(p / 2);
  return p;
}

// Jual qty item ke satu toko. Kembalikan uang yang didapat (0 kalau gagal).
function sellItemAt(shopId, id, qty) {
  const shop = SHOPS[shopId];
  if (!shop) return 0;
  const base = shop.sell === 'ALL' ? sellPrice(id) : shop.sell[id];
  if (base === null || base === undefined) return 0;
  const have = invCount(id);
  const n = Math.min(qty, have);
  if (n <= 0) return 0;
  invAdd(id, -n);
  let gain;
  const st = sellTimerState(shopId, id);
  if (st) {
    const normal = Math.min(n, st.left);
    gain = normal * base + (n - normal) * Math.floor(base / 2);
    const prev = S.sellTimer[shopId + ':' + id];
    S.sellTimer[shopId + ':' + id] = { count: Math.min(sellQuota(id), st.count + n), next: prev && prev.next ? prev.next : S.time + sellRefillSecs(id) / sellQuota(id) };
  } else {
    gain = base * n;
  }
  gain = afterTax(gain) * sellMult();
  S.money += gain;
  S.stats.sold[id] = (S.stats.sold[id] || 0) + n;
  if (gain > 0 && typeof Sound !== 'undefined') Sound.play('sell');
  saveSoon();
  return gain;
}

// Beli qty item dari satu toko. Kembalikan jumlah yang terbeli (0 kalau gagal).
function buyItem(shopId, id, qty) {
  const shop = SHOPS[shopId];
  const price = shop && shop.buy ? shop.buy[id] : undefined;
  if (price === undefined) return 0;
  // Mode Admin: duit infinite — beli berapa pun tanpa potong uang.
  const n = adminOn() ? qty : Math.max(0, Math.min(qty, Math.floor(S.money / price)));
  if (n <= 0) return 0;
  if (!adminOn()) S.money -= price * n;
  invAdd(id, n);
  saveSoon();
  return n;
}

// Jual qty item. Kembalikan uang yang didapat (0 kalau gagal).
function sellItem(id, qty) {
  const price = sellPrice(id);
  if (price === null || price === undefined) return 0;
  const have = invCount(id);
  const n = Math.min(qty, have);
  if (n <= 0) return 0;
  invAdd(id, -n);
  const gain = price * n;
  gain = afterTax(gain) * sellMult();
  S.money += gain;
  S.stats.sold[id] = (S.stats.sold[id] || 0) + n;
  if (gain > 0 && typeof Sound !== 'undefined') Sound.play('sell');
  saveSoon();
  return gain;
}

function researchCostText(id) {
  const r = MACHINES[id].research;
  if (!r) return 'Gratis';
  // Bagian uang dilewati kalau 0 (mis. Electric Saw yang cuma butuh Nails).
  return r.money ? '$' + fmt(r.money) : 'Gratis'; // v79: riset uang saja
}

function canResearch(id) {
  if (S.unlocked[id]) return false;
  const r = MACHINES[id].research;
  if (adminOn()) return true; // bahan + duit infinite
  if (!r) return true;
  if (S.money < r.money) return false;
  return true;
}

function doResearch(id) {
  if (!canResearch(id)) return false;
  const r = MACHINES[id].research;
  if (r && !adminOn()) {
    S.money -= r.money;
  }
  S.unlocked[id] = true;
  awardBadge(RESEARCH_BADGE[id] || id); // v35: badge diberikan saat resep dibuka (crafter -> badge Cannon)
  saveSoon();
  return true;
}

// ---- v35: badge, perkakas, wagon ----
// Badge hanya penanda pencapaian; tidak membuka apa-apa.
function awardBadge(id) {
  if (BADGES[id] && !S.badges[id]) {
    S.badges[id] = true;
    TOAST('Badge didapat: ' + BADGES[id].name + '!');
    saveSoon();
  }
}

// Beli/upgrade perkakas di Tool Shop. Tingkat 0->1 (dasar), 1->2 (bronze),
// 2->3 (iron), 3->4 (steel, hanya kapak — NamuWiki $2.500). Kapak dasar
// sudah dimiliki sejak awal (tingkat 1).
function toolNextCost(toolId) {
  const lvl = S.tools[toolId] || 0;
  const max = toolId === 'axe' ? 4 : 3;
  if (lvl >= max) return null;
  return TOOL_UPGRADE_COST[lvl];
}
function buyTool(toolId) {
  const cost = toolNextCost(toolId);
  if (cost === null) return false;
  if (!adminOn() && S.money < cost) return false;
  if (!adminOn()) S.money -= cost;
  S.tools[toolId] = (S.tools[toolId] || 0) + 1;
  saveSoon();
  return true;
}

// Beli wagon $100: muncul di Kota, di samping bangunan beli wagon.
// v68: semua urusan wagon cuma di bangunannya (kata Agus), tidak lagi
// dari menu burger, dan wagon tidak lagi lahir di lahan.
function buyWagon() {
  if (S.wagon) return false;
  if (!adminOn() && S.money < WAGON_BUY_COST) return false;
  if (!adminOn()) S.money -= WAGON_BUY_COST;
  const spot = wagonSpawnSpot();
  S.wagon = { map: 'town', gx: spot.gx, gy: spot.gy, level: 1, horses: 0, items: {}, riding: false };
  saveSoon();
  return true;
}
// Petak lahir wagon: rumput kosong terdekat di selatan/timur bangunan
// beli wagon Kota (5,4); 3 petak iso-belakang bangunan terblokir.
function wagonSpawnSpot() {
  const grid = S.maps.town.grid;
  const free = (gx, gy) => {
    const t = grid[gy] && grid[gy][gx];
    return t && t.t === 'grass' && !t.obj && !t.blocked;
  };
  for (const p of [{ gx: 5, gy: 5 }, { gx: 6, gy: 5 }, { gx: 6, gy: 4 }, { gx: 5, gy: 6 }, { gx: 6, gy: 6 }, { gx: 4, gy: 5 }, { gx: 4, gy: 6 }]) {
    if (free(p.gx, p.gy)) return p;
  }
  for (let gy = 0; gy < grid.length; gy++)
    for (let gx = 0; gx < grid[0].length; gx++)
      if (free(gx, gy)) return { gx, gy };
  return { gx: 5, gy: 5 };
}
// Naik tingkat wagon (kapasitas naik). Kembalikan false kalau sudah maks.
function upgradeWagon() {
  if (!S.wagon || S.wagon.level >= WAGON_LEVELS.length) return false;
  const cost = WAGON_LEVELS[S.wagon.level].cost;
  if (!adminOn() && S.money < cost) return false;
  if (!adminOn()) S.money -= cost;
  S.wagon.level++;
  saveSoon();
  return true;
}
// Beli kuda (kecepatan wagon naik): 0->1 kuda $100, 1->2 kuda $500.
function buyHorse() {
  if (!S.wagon || S.wagon.horses >= 2) return false;
  const cost = WAGON_HORSE_COST[S.wagon.horses];
  if (!adminOn() && S.money < cost) return false;
  if (!adminOn()) S.money -= cost;
  S.wagon.horses++;
  saveSoon();
  return true;
}
// Respawn wagon $5: pindah ke samping bangunan beli wagon di Kota
// (dipakai kalau wagon parkir jauh atau nyangkut di ujung map).
function respawnWagon() {
  if (!S.wagon) return false;
  if (!adminOn() && S.money < WAGON_RESPAWN_COST) return false;
  if (!adminOn()) S.money -= WAGON_RESPAWN_COST;
  const spot = wagonSpawnSpot();
  S.wagon.map = 'town'; S.wagon.gx = spot.gx; S.wagon.gy = spot.gy; S.wagon.riding = false;
  saveSoon();
  return true;
}
// Muat barang tas ke peti wagon (dibatasi kapasitas), dan sebaliknya.
function wagonLoad(id, n) {
  if (!S.wagon) return 0;
  const take = Math.min(n, invCount(id), wagonCap() - wagonItemsTotal());
  if (take <= 0) return 0;
  invAdd(id, -take);
  S.wagon.items[id] = (S.wagon.items[id] || 0) + take;
  saveSoon();
  return take;
}
function wagonUnload(id, n) {
  if (!S.wagon) return 0;
  const take = Math.min(n, S.wagon.items[id] || 0);
  if (take <= 0) return 0;
  S.wagon.items[id] -= take;
  if (S.wagon.items[id] <= 0) delete S.wagon.items[id];
  invAdd(id, take);
  saveSoon();
  return take;
}

// ---- Mayor: ekspansi plot berurutan, lalu Auto Seller ----
// v36: biaya ekspansi naik per save (wiki Plots) — pengali SLOT_EXP_MULT
// terhadap harga dasar; slot 1 total $1.700, slot 2 $3.400, slot 3 $8.500,
// slot 4 $17.000.
function expCost(slot, idx) {
  return Math.round(EXPANSIONS[idx].cost * (SLOT_EXP_MULT[slot] || 1));
}

function nextExpansion() {
  return S.expansion < EXPANSIONS.length ? EXPANSIONS[S.expansion] : null;
}

function buyExpansion() {
  const e = nextExpansion();
  if (!e) return false;
  const cost = expCost(S.saveSlot, S.expansion);
  if (!adminOn() && S.money < cost) return false;
  if (!adminOn()) S.money -= cost;
  S.expansion++;
  expandPlotGrid(e.w, e.h);
  saveSoon();
  return true;
}

function canBuyAutoSeller() {
  return !S.autoSeller && S.expansion >= EXPANSIONS.length && (adminOn() || S.money >= AUTO_SELLER_COST);
}

function buyAutoSeller() {
  if (!canBuyAutoSeller()) return false;
  if (!adminOn()) S.money -= AUTO_SELLER_COST;
  S.autoSeller = true;
  saveSoon();
  return true;
}

// Mode Admin: saklar on/off. ON: buka semua mesin + lahan maks.
// Duit/bahan infinite dan crafting instan ditegakkan di titik pakainya
// (buyItem/doResearch/confirmPlace/consumeInputs/updateMachines),
// bukan di sini, supaya tiap titik tetap terbaca sendiri.
// OFF: aturan normal kembali; yang sudah didapat saat on TETAP
// (uang di angka aslinya, mesin tetap terbuka, lahan tetap maks).
let adminSnapshot = null;
function setAdminMode(on) {
  if (on && !S.admin) {
    // Foto keadaan normal dulu; Admin mati = balik persis ke foto ini.
    adminSnapshot = buildSaveData();
    S.admin = true;
    Object.keys(MACHINES).forEach((id) => { S.unlocked[id] = true; });
    Object.keys(BADGES).forEach((id) => { S.badges[id] = true; });
    applyMaxExpansion();
    TOAST('Mode Admin ON: OP, mati nanti balik normal');
  } else if (!on && S.admin) {
    S.admin = false;
    if (adminSnapshot) {
      localStorage.setItem(slotKey(S.saveSlot), JSON.stringify(adminSnapshot));
      adminSnapshot = null;
      loadGame();
      S.admin = false;
    }
    TOAST('Mode Admin OFF: balik normal sebelum Admin nyala');
  }
  saveSoon();
}

// Ekspansi lahan sampai maks tanpa bayar (dipakai Mode Admin ON).
function applyMaxExpansion() {
  let e;
  while ((e = nextExpansion())) {
    S.expansion++;
    expandPlotGrid(e.w, e.h);
  }
  saveSoon();
}

// Auto Seller v75: bangunan peti emas corong di lahan. Tiap beberapa
// detik menjual isi bangunan Auto Seller saja dengan harga papan;
// output mesin, storage lain, dan tas tidak disentuh.
function autoSellerTick(dt) {
  if (!S.autoSeller) return;
  S.autoSellerT += dt;
  if (S.autoSellerT < AUTO_SELLER_EVERY) return;
  S.autoSellerT = 0;
  let gain = 0, count = 0;
  const drain = (buf) => {
    for (const [id, n] of Object.entries(buf)) {
      const price = sellPrice(id);
      if (price === null || price === undefined) continue;
      gain += price * n; count += n;
      S.stats.sold[id] = (S.stats.sold[id] || 0) + n;
      delete buf[id];
    }
  };
  for (const st of S.storages.values()) if (st.id === 'autoSeller') drain(st.items);
  if (gain > 0) {
    gain = afterTax(gain) * sellMult();
    S.money += gain;
    const p = playerTile();
    addFloater(p.gx, p.gy, 'Auto Seller +$' + fmt(gain), '#ffd75e');
    SFX.play('coin');
    if (typeof UI !== 'undefined') UI.refreshHUD(); // v82: angka uang langsung nambah di layar
    saveSoon();
  }
  return count;
}
