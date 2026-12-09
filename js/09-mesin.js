// Mesin dan conveyor. Semua mesin mengolah sendiri kalau bahannya ada,
// kecuali Sawhorse (v80 kata Agus): manual, hanya jalan kalau pemain
// berdiri di sebelahnya di lahan.
// Tree Generator dan Harvester tidak punya resep (bukan crafting): siklus
// mereka di bawah, memakai m.progress sebagai pewaktu siklus.
const TREEGEN_SECS = 20;   // sekali tumbuh 1 pohon (dipilih sendiri)
const HARVESTER_SECS = 12; // sekali tebang 1 pohon jadi 3 Log (dipilih sendiri)
const OREGEN_SECS = 20;    // sekali hasilkan 1 bijih (dipilih sendiri)
const CRANE_SECS = 5;      // sekali ambil 1 barang dari storage (dipilih sendiri)
const HARVEST_LOGS = 3;    // hasil 1 pohon penuh, sama seperti ditebang pemain
const ORE_CYCLE = ['IronOre', 'CopperOre', 'TinOre']; // giliran Ore Generator

function newMachine(id, dir) {
  return { id, dir, recipe: 0, input: {}, output: {}, progress: 0, stopped: false };
}

function updateMachines(dt) {
  if (gpOn('gpMachine')) dt *= 2;
  for (const [k, m] of S.machines) {
    if (m.stopped) continue;
    const [gx, gy] = k.split(',').map(Number);
    if (m.id === 'sawhorse') {
      const p = playerTile();
      const dekat = S.map === 'plot' && Math.abs(p.gx - gx) <= 1 && Math.abs(p.gy - gy) <= 1;
      if (!dekat) continue;
    }
    if (m.id === 'treeGen' || m.id === 'harvester' || m.id === 'crane') { updateAutoMachine(m, gx, gy, dt); continue; }
    if (m.progress <= 0) {
      if (canStart(m)) { consumeInputs(m); m.progress = adminOn() ? 1 : 0.001; } // Mode Admin: crafting instan
      else continue;
    }
    const r = getRecipe(m);
    m.progress += dt * (m.v2 ? 2 : 1) / r.secs;
    if (m.progress >= 1) {
      m.progress = 0;
      finishCraft(m, gx, gy);
      SFX.play('craft');
      if (typeof Sound !== 'undefined') Sound.play('craft');
    }
  }
}

// Siklus mesin tanpa resep: pewaktu jalan terus; gagal (tidak ada petak /
// tidak ada pohon) berarti coba lagi siklus berikut, bukan macet.
function updateAutoMachine(m, gx, gy, dt) {
  // v81 Tree Generator: pohon tumbuh DI mesin. Tanpa bibit diam total,
  // pohon masih berdiri mesin berhenti. Keadaan dibaca dari gambar
  // bibit/pohon di mesin, tanpa bar.
  if (m.id === 'treeGen') {
    const t = S.maps.plot.grid[gy][gx];
    if (t.obj === 'tree' && t.hp > 0) { m.progress = 0; return; }
    if (!((m.input.TreeSeed || 0) > 0)) { m.progress = 0; return; }
    m.progress += dt / TREEGEN_SECS;
    if (m.progress < 1) return;
    m.progress = 0;
    m.input.TreeSeed--;
    if (m.input.TreeSeed <= 0) delete m.input.TreeSeed;
    t.obj = 'tree'; t.hp = NODES.tree.hp; t.regrowIn = 0;
    S.pulses.set(key(gx, gy), S.time);
    saveSoon();
    return;
  }
  // v82: Harvester diam kalau tidak ada pohon di areanya, bar tidak jalan.
  if (m.id === 'harvester' && !harvesterTarget(m, gx, gy)) { m.progress = 0; return; }
  const secs = m.id === 'harvester' ? HARVESTER_SECS : CRANE_SECS;
  m.progress += dt / secs;
  if (m.progress < 1) return;
  m.progress = 0;
  // v36: mesin yang menghasilkan barang berhenti kalau item aktif sudah 150
  // (pohon Tree Generator bukan barang, tidak kena batas). Admin bebas.
  if (m.id !== 'treeGen' && !adminOn() && activeItemCount() >= ACTIVE_ITEM_LIMIT) return;
  if (m.id === 'harvester') harvestNearestTree(m, gx, gy);
  else cranePull(m, gx, gy);
  SFX.play('craft');
}

// Ore Generator: hasilkan 1 bijih ke output, bergiliran Iron/Copper/Tin.
function genOre(m) {
  const id = ORE_CYCLE[(m.oreIdx || 0) % ORE_CYCLE.length];
  m.oreIdx = ((m.oreIdx || 0) + 1) % ORE_CYCLE.length;
  m.output[id] = (m.output[id] || 0) + 1;
  saveSoon();
  return true;
}

// Storage Crane: ambil 1 barang dari storage di sebelah (belakang, kiri,
// kanan) ke output. Output dibatasi cap 30 seperti mesin lain.
function cranePull(m, gx, gy) {
  if (bufferTotal(m.output) >= OUTPUT_CAP) return false;
  const pullDirs = [(m.dir + 2) % 4, (m.dir + 3) % 4, (m.dir + 1) % 4];
  for (const d of pullDirs) {
    const st = S.storages.get(key(gx + DIRS[d].dx, gy + DIRS[d].dy));
    if (!st) continue;
    const id = Object.keys(st.items).find((x) => st.items[x] > 0);
    if (!id) continue;
    st.items[id]--;
    if (st.items[id] <= 0) delete st.items[id];
    m.output[id] = (m.output[id] || 0) + 1;
    saveSoon();
    return true;
  }
  return false;
}

// Tree Generator: tanam 1 pohon di petak rumput kosong pertama yang
// bersebelahan (urutan +x, +y, -x, -y). Petak pemain dan petak berisi
// bangunan dilewati; pohonnya node biasa (bisa ditebang pemain juga).
function growTree(gx, gy) {
  const plot = S.maps.plot;
  const grid = plot.grid;
  const pt = S.map === 'plot' ? playerTile() : null;
  for (const d of DIRS) {
    const nx = gx + d.dx, ny = gy + d.dy;
    if (nx < 0 || ny < 0 || nx >= plot.w || ny >= plot.h) continue;
    if (pt && nx === pt.gx && ny === pt.gy) continue;
    const t = grid[ny] && grid[ny][nx];
    if (!t || t.t !== 'grass' || t.obj) continue;
    const k = key(nx, ny);
    if (S.machines.has(k) || S.conveyors.has(k) || S.storages.has(k) || S.walls.has(k) || S.decor.has(k)) continue;
    t.obj = 'tree'; t.hp = NODES.tree.hp; t.regrowIn = 0;
    S.pulses.set(k, S.time);
    saveSoon();
    return true;
  }
  return false;
}

// Harvester: tebang pohon hidup terdekat di lahan (jarak Manhattan),
// cabut sampai akar supaya Tree Generator bisa menanam lagi di situ.
function harvesterTarget(m, gx, gy) {
  const grid = S.maps.plot.grid;
  // v80 kata Agus: cuma pohon di belakang mesin, radius 3 petak
  // (3 petak ke belakang, 3 petak lebar). Depan itu arah keluar.
  const back = DIRS[(m.dir + 2) % 4];
  const side = DIRS[(m.dir + 1) % 4];
  let best = null, bestD = Infinity;
  for (let depth = 1; depth <= 3; depth++) {
    for (let lat = -1; lat <= 1; lat++) {
      const x = gx + back.dx * depth + side.dx * lat;
      const y = gy + back.dy * depth + side.dy * lat;
      const t = grid[y] && grid[y][x];
      if (!t || t.obj !== 'tree' || t.hp <= 0) continue;
      const d = Math.abs(x - gx) + Math.abs(y - gy);
      if (d < bestD) { bestD = d; best = { x, y, t }; }
    }
  }
  return best;
}

function harvestNearestTree(m, gx, gy) {
  const best = harvesterTarget(m, gx, gy);
  if (!best) return false;
  best.t.obj = null; best.t.hp = 0; best.t.regrowIn = 0;
  m.output.Log = (m.output.Log || 0) + HARVEST_LOGS;
  S.stats.harvested.Log = (S.stats.harvested.Log || 0) + HARVEST_LOGS;
  addFloater(best.x, best.y, '+' + HARVEST_LOGS + ' Log', '#5eff8a', 'plot');
  S.pulses.set(key(best.x, best.y), S.time);
  saveSoon();
  return true;
}

function frontCell(gx, gy, dir) {
  return { gx: gx + DIRS[dir].dx, gy: gy + DIRS[dir].dy };
}
// v64: arah KELUAR satu conveyor. Conveyor biasa cuma satu (dir). Dual:
// masuk dari belakang, keluar KIRI + KANAN. Tri: masuk dari belakang,
// keluar KIRI + TENGAH (depan) + KANAN. Urutan array = urutan giliran;
// giliran mulai dari elemen pertama (kiri) — lihat convNextOut.
function convOutDirs(c) {
  if (c.id === 'conveyorDual') return [(c.dir + 3) % 4, (c.dir + 1) % 4];
  if (c.id === 'conveyorTri') return [(c.dir + 3) % 4, c.dir, (c.dir + 1) % 4];
  // v78 Sorter: barang pilihan belok kiri/kanan, sisanya lurus.
  if (c.id === 'sorter' && c.item && c.filter && c.item === c.filter) {
    return [(c.dir + (c.side === 'left' ? 3 : 1)) % 4];
  }
  return [c.dir];
}
// Arah keluar berikutnya menurut giliran (c.alt). Dipakai memilih tujuan
// dorong dan arah animasi barang di render.
function convNextOut(c) {
  const outs = convOutDirs(c);
  return outs[(c.alt || 0) % outs.length];
}
// Arah tarik barang dari mesin. Dual/Tri cuma menarik dari BELAKANG: kiri,
// kanan, dan depan adalah mulut keluar, tidak boleh sekaligus jadi mulut
// masuk. Conveyor lama tetap menarik dari belakang, kiri, lalu kanan.
function convPullDirs(c) {
  if (c.id === 'conveyorDual' || c.id === 'conveyorTri' || c.id === 'sorter') return [(c.dir + 2) % 4];
  return [(c.dir + 2) % 4, (c.dir + 3) % 4, (c.dir + 1) % 4];
}
// Depan bisa menerima barang ini? Syaratnya sama dengan cabang dorong:
// conveyor kosong, mesin yang menerima barangnya, atau storage yang muat.
function frontAccepts(gx, gy, dir, itemId) {
  const f = frontCell(gx, gy, dir);
  const fk = key(f.gx, f.gy);
  const nextConv = S.conveyors.get(fk);
  // v36: Sorter di depan hanya menerima barang sesuai filternya.
  if (nextConv && !nextConv.item) return true;
  const m = S.machines.get(fk);
  if (m && machineAccepts(m, itemId)) return true;
  const st = S.storages.get(fk);
  if (st && bufferTotal(st.items) < STORAGE_CAP[st.id]) return true;
  return false;
}
// Dorong barang ke SATU arah keluar. Satu tempat untuk aturan tujuan
// (conveyor kosong / mesin yang menerima / storage yang muat).
function tryDeliver(c, gx, gy, dir, itemId) {
  const f = frontCell(gx, gy, dir);
  const fk = key(f.gx, f.gy);
  const nextConv = S.conveyors.get(fk);
  // v36: dorong ke Sorter hanya kalau barangnya cocok dengan filter.
  if (nextConv && !nextConv.item) { nextConv.item = itemId; c.item = null; return true; }
  const m = S.machines.get(fk);
  if (m && machineAccepts(m, itemId)) {
    m.input[itemId] = (m.input[itemId] || 0) + 1;
    c.item = null; return true;
  }
  const st = S.storages.get(fk);
  if (st && bufferTotal(st.items) < STORAGE_CAP[st.id]) {
    st.items[itemId] = (st.items[itemId] || 0) + 1;
    c.item = null; return true;
  }
  return false;
}
function updateConveyors(dt) {
  for (const [k, c] of S.conveyors) {
    const [gx, gy] = k.split(',').map(Number);
    c.t += dt / 0.7;
    if (c.t < 1) continue;
    c.t = 0;
    if (c.item) {
      // v64: giliran keluar. Dual/Tri punya beberapa arah keluar; coba dari
      // arah giliran sekarang, lanjut ke arah berikutnya kalau tujuan itu
      // belum bisa menerima (jangan macet gara-gara satu cabang penuh).
      // Giliran (c.alt) baru maju kalau barang BENAR-BENAR pindah.
      const outs = convOutDirs(c);
      for (let i = 0; i < outs.length; i++) {
        if (!tryDeliver(c, gx, gy, outs[((c.alt || 0) + i) % outs.length], c.item)) continue;
        if (outs.length > 1) c.alt = ((c.alt || 0) + 1) % outs.length;
        break;
      }
    } else {
      // Tarik dari mesin di belakang, kiri, lalu kanan. Depan tidak:
      // depan itu arah keluar. Hanya tarik barang yang bisa diantar ke
      // depan: conveyor yang sudah bawa barang tidak bisa narik lagi,
      // jadi sekali nyangkut dengan barang yang ditolak depannya,
      // rantainya mati selamanya. Barang yang belum bisa diantar
      // dibiarkan di output mesin sampai depan kosong (backpressure).
      // v64: Dual/Tri cuma menarik dari belakang, dan "bisa diantar" dicek
      // ke SEMUA arah keluarnya.
      const pullDirs = convPullDirs(c);
      const outs = convOutDirs(c);
      const outsFor = (id) => c.id === 'sorter' ? convOutDirs({ ...c, item: id }) : outs;
      for (const d of pullDirs) {
        const m = S.machines.get(key(gx + DIRS[d].dx, gy + DIRS[d].dy));
        if (!m) continue;
        const outId = Object.keys(m.output).find((id) => m.output[id] > 0
          && outsFor(id).some((od) => frontAccepts(gx, gy, od, id)));
        if (!outId) continue;
        m.output[outId]--;
        if (m.output[outId] <= 0) delete m.output[outId];
        c.item = outId;
        break;
      }
    }
  }
}

// Eject: keluarkan isi buffer (selain yang sedang dibuat) ke tas karakter.
function ejectMachine(m) {
  for (const [id, n] of Object.entries(m.input)) gainMany(id, n);
  for (const [id, n] of Object.entries(m.output)) gainMany(id, n);
  m.input = {}; m.output = {};
}

// ADMIN: selesaikan semua crafting yang sedang berjalan saat ini juga.
function finishAllInstant() {
  for (const [k, m] of S.machines) {
    if (m.progress > 0) {
      const [gx, gy] = k.split(',').map(Number);
      m.progress = 0;
      // Mesin tanpa resep tidak bisa finishCraft (getRecipe null): jalankan
      // satu siklusnya langsung.
      if (m.id === 'treeGen') { const t = S.maps.plot.grid[gy][gx]; t.obj = 'tree'; t.hp = NODES.tree.hp; t.regrowIn = 0; continue; }
      if (m.id === 'harvester') { harvestNearestTree(m, gx, gy); continue; }
      if (m.id === 'crane') { cranePull(m, gx, gy); continue; }
      if (!getRecipe(m)) continue; // resep kosong/rusak: lewati, jangan crash
      finishCraft(m, gx, gy);
    }
  }
}
