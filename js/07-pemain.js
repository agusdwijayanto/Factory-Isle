// Karakter: jalan mengikuti jalur, bekerja di tempat, memanen dengan
// perkakas yang benar. Kecepatan 3,2 petak per detik.
const WALK_SPEED = 3.2;
const SWING_TIME = 0.55;

function playerTile() {
  return { gx: Math.floor(S.player.fx), gy: Math.floor(S.player.fy) };
}

function goTo(gx, gy, onArrive) {
  const p = S.player;
  p.working = null;
  const from = playerTile();
  p.path = findPath(from.gx, from.gy, gx, gy);
  // Tujuan dikelilingi bangunan atau pintu map (stasiun Kota): jalan ke
  // petak bebas terdekat radius 2, panel tetap kebuka sesudah sampai.
  if (!p.path.length && onArrive && Math.abs(from.gx - gx) + Math.abs(from.gy - gy) > 1) {
    let best = null;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const tx = gx + dx, ty = gy + dy;
      if (!inGrid(tx, ty) || blockedForWalk(tx, ty) || isExitTile(tx, ty)) continue;
      const path = findPath(from.gx, from.gy, tx, ty);
      if (path.length && (!best || path.length < best.length)) best = path;
    }
    if (best) p.path = best;
  }
  p.onArrive = onArrive || null;
  if (!p.path.length && p.onArrive) {
    // Panel cuma kebuka kalau memang sudah dekat. Jalan buntu atau
    // tujuan tidak terjangkau tidak boleh membuka panel dari jauh.
    const near = Math.abs(from.gx - gx) + Math.abs(from.gy - gy) <= 1;
    const cb = p.onArrive; p.onArrive = null;
    if (near) cb();
    else UI.toast('Tidak bisa sampai ke sana.');
  }
}

function cancelWork() {
  const p = S.player;
  if (p.working) p.working = null;
  p.path = [];
  p.onArrive = null;
}

function faceTile(gx, gy) {
  S.player.dir = dirToward(S.player.fx, S.player.fy, gx + 0.5, gy + 0.5);
}

function startHarvest(gx, gy) {
  const t = tileAt(gx, gy);
  const nodeKey = t.obj || t.t;
  const node = NODES[nodeKey];
  if (!node) return;
  // v35: panen butuh perkakas yang benar; tanpa perkakas, tidak mulai.
  const lvl = adminOn() ? 1 : (S.tools[node.tool] || 0);
  if (lvl <= 0) {
    TOAST('Beli ' + TOOLS[node.tool].name + ' dulu di Tool Shop.');
    return;
  }
  const p = S.player;
  p.tool = node.tool;
  faceTile(gx, gy);
  p.working = {
    kind: 'harvest', gx, gy, nodeKey,
    swingsLeft: swingsFor(node, lvl), swingT: 0,
  };
}

// v36: gali tunggul dengan sekop — tunggul hilang, jadi benih. Tanaman
// muda (growIn > 0) tidak bisa digali, tunggu dewasa dulu.
function digStump(gx, gy) {
  const t = tileAt(gx, gy);
  if (!t.obj || !DIGGABLE[t.obj] || t.hp > 0 || t.growIn > 0) return;
  if (!adminOn() && (S.tools.shovel || 0) <= 0) {
    TOAST('Beli Sekop dulu di Tool Shop.');
    return;
  }
  const seed = STUMP_SEED[t.obj];
  t.obj = null; t.hp = 0; t.regrowIn = 0; t.stage = 0; t.growIn = 0;
  if (seed) {
    gainItem(seed, gx, gy);
    addFloater(gx, gy, '+1 ' + ITEMS[seed].name, ITEMS[seed].color);
  }
  SFX.play('chop');
  saveSoon();
}

// v36: tanam benih di rumput lahan — pohon tumbuh bertahap (stage/growIn).
function plantSeed(gx, gy, seedId) {
  const t = tileAt(gx, gy);
  const sp = SEED_PLANTS[seedId];
  if (!sp || !t || t.t !== 'grass' || t.obj) return false;
  if (invCount(seedId) <= 0) return false;
  invAdd(seedId, -1);
  t.obj = sp.obj; t.hp = 0; t.stage = 0; t.growIn = sp.secs; t.regrowIn = 0;
  addFloater(gx, gy, 'Ditanam: ' + ITEMS[seedId].name, '#4fae6b');
  SFX.play('place');
  saveSoon();
  return true;
}

// v36: skala gambar tanaman muda (0.45..1) dari tahap tumbuhnya.
function growthScale(t) {
  const g = PLANT_GROWTH[t.obj];
  if (!g || t.growIn <= 0) return 1;
  return 0.45 + 0.55 * Math.min(1, (t.stage + 1) / g.stages);
}

// Naik/turun wagon: ketuk wagon menaikkan kalau belum naik, menurunkan
// kalau sedang naik. Wagon parkir di petak saat turun.
function toggleWagon() {
  if (!S.wagon) return;
  S.wagon.riding = !S.wagon.riding;
  if (S.wagon.riding) {
    const cur = playerTile();
    S.wagon.map = S.map; S.wagon.gx = cur.gx; S.wagon.gy = cur.gy;
    TOAST('Naik wagon — jalan lebih cepat.');
  } else {
    // v70: turun = orang muncul di samping wagon (petak tetangga kosong
    // pertama), bukan di petak wagonnya.
    const w = S.wagon;
    for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const gx = w.gx + dx, gy = w.gy + dy;
      if (!inGrid(gx, gy)) continue;
      const t = S.grid[gy][gx];
      if (t.t === 'water' || blockedForWalk(gx, gy) || isExitTile(gx, gy)) continue;
      S.player.fx = gx + 0.5; S.player.fy = gy + 0.5; S.player.path = [];
      break;
    }
    TOAST('Turun dari wagon.');
  }
  saveSoon();
}

function gainItem(id, gx, gy) {
  if (invAdd(id, 1) > 0) return 'tas';
  const p = playerTile();
  if (S.wagon && S.wagon.map === S.map && Math.abs(S.wagon.gx - p.gx) + Math.abs(S.wagon.gy - p.gy) <= 2 && wagonItemsTotal() < wagonCap()) {
    S.wagon.items[id] = (S.wagon.items[id] || 0) + 1;
    return 'wagon';
  }
  const d = S.drops.find(d => d.map === S.map && d.gx === gx && d.gy === gy && d.id === id);
  if (d) d.n++; else S.drops.push({ map: S.map, gx, gy, id, n: 1 });
  return 'tanah';
}
function gainMany(id, n) {
  const p = playerTile();
  for (let i = 0; i < n; i++) gainItem(id, p.gx, p.gy);
}
function harvestTick(w) {
  const node = NODES[w.nodeKey];
  const t = tileAt(w.gx, w.gy);
  gainItem(node.item, w.gx, w.gy);
  S.stats.harvested[node.item] = (S.stats.harvested[node.item] || 0) + 1;
  S.pulses.set(key(w.gx, w.gy), S.time);
  addFloater(w.gx, w.gy, HARVEST_TEXT[w.nodeKey], ITEMS[node.item].color);
  SFX.play('chop');
  if (t.obj && node.hp > 0) {
    t.hp--;
    if (t.hp <= 0) t.regrowIn = node.regrow;
  }
  saveSoon();
}

function updatePlayer(dt) {
  const p = S.player;
  if (p.swing > 0) p.swing -= dt;
  // v36: berenang — wagon tidak bisa masuk air, pemain turun otomatis
  // (wagon tinggal di petak darat terakhir).
  if (isRiding()) {
    const cur = playerTile();
    if (inGrid(cur.gx, cur.gy) && S.grid[cur.gy][cur.gx].t === 'water') {
      S.wagon.riding = false;
      UI.toast('Turun dari wagon untuk berenang.');
    }
  }
  // v35: naik wagon, wagon ikut petak pemain tiap tick (di awal supaya
  // tetap ikut walau cabang jalan di bawah return duluan).
  if (isRiding()) {
    const cur = playerTile();
    S.wagon.map = S.map; S.wagon.gx = cur.gx; S.wagon.gy = cur.gy;
  }

  // Bekerja: ayunan berkala sampai selesai.
  if (p.working) {
    p.working.swingT += dt * ((S.buffWork > 0 || gpOn('gpWork')) ? 2 : 1); // v84: efek Sup/Steak
    if (p.working.swingT >= SWING_TIME) {
      p.working.swingT = 0;
      p.swing = 0.4;
      harvestTick(p.working);
      p.working.swingsLeft--;
      if (p.working.swingsLeft <= 0) p.working = null;
    }
    return;
  }

  // Tombol arah menimpa jalur ketuk.
  const hd = typeof heldDir === 'function' ? heldDir() : -1;
  if (hd >= 0 && !p.path.length) {
    const cur = playerTile();
    const nx = cur.gx + DIRS[hd].dx, ny = cur.gy + DIRS[hd].dy;
    if (!blockedForWalk(nx, ny)) {
      p.path = [{ gx: nx, gy: ny }];
      p.onArrive = null;
    } else {
      p.dir = hd;
    }
  }

  if (p.path.length) {
    const next = p.path[0];
    const tx = next.gx + 0.5, ty = next.gy + 0.5;
    const dx = tx - p.fx, dy = ty - p.fy;
    const dist = Math.hypot(dx, dy);
    // v35: naik wagon = jalan lebih cepat (lv2; jalan kaki lv1, kereta lv3 instan).
    // v36: berenang setengah kecepatan (air = petak tempat pemain berdiri).
    const cur = playerTile();
    const onWater = inGrid(cur.gx, cur.gy) && S.grid[cur.gy][cur.gx].t === 'water';
    const speed = (isRiding() ? WALK_SPEED * wagonSpeedMult() : (onWater ? WALK_SPEED * 0.5 : WALK_SPEED)) * (S.buffSpeed > 0 ? (S.buffSpeedMult || 1.5) : 1) * (gpOn('gpSpeed') ? 1.5 : 1);
    const step = speed * dt;
    p.dir = dirToward(p.fx, p.fy, tx, ty);
    // v77: wagon menghadap ikut arah jalan (kanan/atas = kanan, kiri/bawah = kiri).
    if (isRiding()) S.wagon.face = (p.dir === 0 || p.dir === 3) ? 1 : -1;
    p.walkT += dt;
    p.frame = Math.floor(p.walkT * 6) % 3;
    if (dist <= step) {
      p.fx = tx; p.fy = ty;
      p.path.shift();
      // Injak jalan masuk/keluar lahan: pindah map saat itu juga, jalur batal.
      if (checkMapTrigger()) return;
      if (!p.path.length) {
        p.frame = 0;
        if (p.onArrive) { const cb = p.onArrive; p.onArrive = null; cb(); }
      }
    } else {
      p.fx += (dx / dist) * step;
      p.fy += (dy / dist) * step;
    }
    return;
  }

  // Diam di samping sawhorse yang berjalan: ikut menebas (visual).
  p.frame = 0;
  if (S.map !== 'plot') return;
  const cur = playerTile();
  for (const d of DIRS) {
    const m = S.machines.get(key(cur.gx + d.dx, cur.gy + d.dy));
    if (m && m.id === 'sawhorse' && m.progress > 0 && !m.stopped) {
      p.dir = dirToward(p.fx, p.fy, cur.gx + d.dx + 0.5, cur.gy + d.dy + 0.5);
      p.tool = 'axe';
      if (p.swing <= 0) p.swing = 0.4;
      break;
    }
  }
}

// Injak pemicu pindah map: jalan masuk di kota, jalan keluar di plot, dan pintu
// keluar di ujung tiap map zona.
function checkMapTrigger() {
  const cur = playerTile();
  // v55: utara kota = Padang Rumput (meadow_n) lewat MAP_EXITS; jembatan
  // kota (8,0) TIDAK lagi ke lahan. Lahan map samping, masuk lewat petak
  // putih di Padang Rumput (Blok 6) dan keluar kembali ke sana.
  // v61: petak putih plot di Lembah Hijau (meadow_e, 10,9) — diinjak
  // langsung masuk lahan.
  if (S.map === 'meadow_e' && cur.gx === 10 && cur.gy === 9) {
    if (!S.plotOwned && !adminOn()) { TOAST('Belum punya lahan. Beli Plot di Wali Kota (Mayor) di Kota.'); S.player.fy += 1; return true; }
    switchMap('plot');
    return true;
  }
  if (S.map === 'plot') {
    const g = gatePos();
    if (cur.gx === g.gx && cur.gy === g.gy) {
      // v61: gerbang lahan kembali ke Lembah Hijau (satu petak di selatan
      // petak putih), bukan ke kota.
      switchMap('meadow_e', { fx: 10.5, fy: 10.5, dir: 3 });
      return true;
    }
  }
  for (const e of MAP_EXITS[S.map] || []) {
    if (cur.gx === e.gx && cur.gy === e.gy) {
      switchMap(e.to, { fx: e.sx + 0.5, fy: e.sy + 0.5 });
      return true;
    }
  }
  return false;
}

// Tumbuh kembali simpul yang habis dipanen, di semua map (simulasi jalan
// terus walau pemain sedang di map lain).
function updateRegrow(dt) {
  for (const name of Object.keys(S.maps)) {
    const m = S.maps[name];
    if (!m) continue;
    for (let gy = 0; gy < m.h; gy++) {
      for (let gx = 0; gx < m.w; gx++) {
        const t = m.grid[gy][gx];
        if (t.regrowIn > 0) {
          t.regrowIn -= dt;
          if (t.regrowIn <= 0 && t.obj && NODES[t.obj]) t.hp = NODES[t.obj].hp;
        }
        // v36: tanaman dari benih tumbuh bertahap; dewasa = hp penuh.
        if (t.growIn > 0 && t.obj && PLANT_GROWTH[t.obj]) {
          t.growIn -= dt;
          if (t.growIn <= 0) {
            const g = PLANT_GROWTH[t.obj];
            t.stage++;
            if (t.stage >= g.stages) {
              t.hp = NODES[t.obj].hp;
              t.growIn = 0;
            } else {
              t.growIn = g.secs;
            }
          }
        }
      }
    }
  }
}

// Keputusan ketuk: jalan, panen, atau buka panel sesudah sampai.
// Bangunan hanya di plot; toko, Mayor, peron kereta, dan sumber daya ada di
// mapnya masing-masing.
function interactAt(gx, gy) {
  const t = tileAt(gx, gy);
  const k = key(gx, gy);

  // v35: ketuk wagon = naik/turun (di map mana pun wagon berada).
  if (S.wagon && S.wagon.map === S.map && S.wagon.gx === gx && S.wagon.gy === gy) {
    // Wagon parkir di petak perbatasan: jangan injak petaknya, nanti
    // ke-teleport pindah map. Naik dari petak sebelahnya saja.
    if (!S.wagon.riding && isExitTile(gx, gy)) {
      const from = playerTile();
      if (Math.abs(from.gx - gx) + Math.abs(from.gy - gy) <= 2) { toggleWagon(); return; }
      for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const tx = gx + dx, ty = gy + dy;
        if (inGrid(tx, ty) && !blockedForWalk(tx, ty) && !isExitTile(tx, ty)) { goTo(tx, ty, () => toggleWagon()); return; }
      }
      toggleWagon();
      return;
    }
    goTo(gx, gy, () => toggleWagon());
    return;
  }
  // BANGUNAN BELI WAGON di Kota — ketuk = buka panel wagon (beli/naik
  // tingkat/kuda/respawn). v68: satu-satunya jalan ke panel wagon.
  if (t.obj === 'wagonShop') {
    goTo(gx, gy, () => UI.openPlot());
    return;
  }
  // v50: petak putih plot sudah pindah ke Padang Rumput (v51); klik petak
  // itu cukup, diinjak langsung pindah ke lahan (checkMapTrigger). Menu plot
  // tetap bisa dibuka dari menu burger.

  if (S.map === 'plot') {
    if (S.machines.has(k)) {
      goTo(gx, gy, () => UI.openInspect(gx, gy));
      return;
    }
    if (S.storages.has(k)) {
      goTo(gx, gy, () => UI.openStorage(gx, gy));
      return;
    }
    if (S.conveyors.has(k) || S.walls.has(k) || S.decor.has(k)) {
      UI.openInspect(gx, gy);
      return;
    }
    goTo(gx, gy, null);
    return;
  }

  if (t.obj && t.obj.startsWith('shop')) {
    const id = t.obj.slice(5);
    goTo(gx, gy, () => UI.openShop(id));
    return;
  }
  if (S.map === 'town' && gx === S.mayor.gx && gy === S.mayor.gy) {
    goTo(gx, gy, () => UI.openMayor());
    return;
  }
  // v48: panel naik kereta dibuka dari STASIUN (peron dihapus, kereta tetap
  // jalan dan bisa diklik cuma untuk mendekat).
  // Area gambar stasiun dan Conductor lebih lebar dari petaknya: klik
  // di sekitar bangunan stasiun tetap membuka panel naik kereta.
  if (S.map === 'town' && gx >= 16 && gy >= 8 && gy <= 12) {
    UI.openTrain();
    return;
  }
  if (t.obj === 'conductor') {
    goTo(gx, gy, () => {
      UI.toast("Conductor: 'Halo! Kereta Trading Co. siap berangkat antar zona.'");
      UI.openTrain();
    });
    return;
  }
  if (t.obj === 'station') {
    goTo(gx, gy, () => UI.openTrain());
    return;
  }
  const drop = S.drops.find(d => d.map === S.map && d.gx === gx && d.gy === gy);
  if (drop) {
    goTo(gx, gy, () => {
      if (invAdd(drop.id, 1) > 0) { drop.n--; if (drop.n <= 0) S.drops = S.drops.filter(d => d !== drop); UI.toast('Ambil ' + ITEMS[drop.id].name + '.'); }
      else UI.toast('Tangan penuh, cuma bisa bawa 1 barang.');
      UI.refreshHUD(); saveSoon();
    });
    return;
  }
  if (t.obj && NODES[t.obj] && t.hp > 0) {
    goTo(gx, gy, () => startHarvest(gx, gy));
    return;
  }
  // v36: tunggul (hp 0, bukan tanaman muda) digali sekop jadi benih.
  if (t.obj && DIGGABLE[t.obj] && t.hp <= 0 && t.growIn <= 0) {
    goTo(gx, gy, () => digStump(gx, gy));
    return;
  }
  if (!t.obj && NODES[t.t]) {
    goTo(gx, gy, () => startHarvest(gx, gy));
    return;
  }
  goTo(gx, gy, null);
}
