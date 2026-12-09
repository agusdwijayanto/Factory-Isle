// Loop render utama + aturan taruh. Pelukis atlas ada di 05-paint-*.js,
// overlay di 05-render-overlay.js, kanvas di 05-render-core.js.
// Daftarkan semua pelukis ke Atlas sesudah semua file paint dimuat.
Object.assign(Atlas.painters, PAINTERS);

// Petak tanah -> sprite atlas. Tiap terrain wajib punya cabang di sini;
// yang tidak punya jatuh ke rumput diam-diam (pernah menelan railBend).
function groundSprite(t, gx, gy) {
  return t === 'sand' || t === 'sandFloor' ? 'sand' : t === 'clay' ? 'clay'
    : t === 'snow' ? 'snow' : t === 'ice' ? 'ice'
    : t === 'water' ? 'water' : t === 'bridge' ? 'bridge'
    : t === 'platform' ? 'platform' : t === 'dock' ? 'dock'
    : t === 'road' ? 'road' : t === 'railX' ? 'railX'
    : t === 'railY' ? 'railY' : t === 'railStop' ? 'railStop'
    : t === 'railBend' ? 'railBend' : t === 'railBendW' ? 'railBendW'
    : 'grass' + Math.floor(hash2(gx, gy) * 4);
}

// v48: langit mint + awan blob; pulau digambar punya tebal (slab diorama).
function paintSky() {
  const bg = ctx.createLinearGradient(0, 0, 0, VH);
  bg.addColorStop(0, '#DCF2E1'); bg.addColorStop(1, '#EDF8E9');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VW, VH);
  for (const c of CLOUDS) {
    const x = c.x * VW + Math.sin(S.time * 0.05 + c.x * 9) * 10, y = c.y * VH, s = c.s * 26;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(x, y, s * 0.62, 0, 6.29);
    ctx.arc(x + s * 0.55, y + s * 0.08, s * 0.44, 0, 6.29);
    ctx.arc(x - s * 0.52, y + s * 0.12, s * 0.4, 0, 6.29);
    ctx.fill();
  }
}

function paintSlab() {
  const z = S.cam.zoom;
  const gw = S.grid[0].length, gh = S.grid.length;
  const E = isoPoint(gw, 0, S.cam), Sg = isoPoint(gw, gh, S.cam), Wc = isoPoint(0, gh, S.cam);
  const T = 30 * z;
  ctx.fillStyle = 'rgba(94,116,66,0.13)';
  ctx.beginPath(); ctx.ellipse((E.x + Wc.x) / 2 + 10 * z, Sg.y + T + 8 * z, (E.x - Wc.x) * 0.42, 26 * z, 0, 0, 6.29); ctx.fill();
  // sisi kanan (gelap)
  ctx.beginPath();
  ctx.moveTo(E.x, E.y); ctx.lineTo(Sg.x, Sg.y); ctx.lineTo(Sg.x, Sg.y + T); ctx.lineTo(E.x, E.y + T);
  ctx.closePath(); ctx.fillStyle = '#8A6B4C'; ctx.fill();
  // sisi kiri-depan (terang)
  ctx.beginPath();
  ctx.moveTo(Sg.x, Sg.y); ctx.lineTo(Wc.x, Wc.y); ctx.lineTo(Wc.x, Wc.y + T); ctx.lineTo(Sg.x, Sg.y + T);
  ctx.closePath(); ctx.fillStyle = '#C99A6E'; ctx.fill();
  ctx.strokeStyle = 'rgba(90,68,46,0.30)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(Wc.x, Wc.y + T); ctx.lineTo(Sg.x, Sg.y + T); ctx.lineTo(E.x, E.y + T); ctx.stroke();
}

function render() {
  const z = S.cam.zoom;
  paintSky();
  paintSlab();

  const glows = [];
  const onPlot = S.map === 'plot';
  const playerS = Math.floor(S.player.fx + S.player.fy);
  let playerDrawn = false;
  const stationDraws = [];
  for (let s = 0; s <= GRID_W + GRID_H - 2; s++) {
    for (let gx = 0; gx < GRID_W; gx++) {
      const gy = s - gx;
      if (gy < 0 || gy >= GRID_H) continue;
      const t = S.grid[gy][gx];
      const { x, y } = tileCenter(gx, gy, S.cam);
      if (x < -90 || x > VW + 90 || y < -90 || y > VH + 90) continue;
      const ground = groundSprite(t.t, gx, gy);
      Atlas.drawTile(ctx, ground, x, y, z);
      // v81: outline hijau area Harvester yang tombol Area-nya nyala.
      if (onPlot && S.areaKey) {
        const hm = S.machines.get(S.areaKey);
        if (hm && hm.id === 'harvester') {
          const [hx, hy] = S.areaKey.split(',').map(Number);
          const back = DIRS[(hm.dir + 2) % 4], side = DIRS[(hm.dir + 1) % 4];
          const dx = gx - hx, dy = gy - hy;
          const depth = dx * back.dx + dy * back.dy;
          const lat = dx * side.dx + dy * side.dy;
          if (depth >= 1 && depth <= 3 && lat >= -1 && lat <= 1) {
            ctx.strokeStyle = '#2FBF4A'; ctx.lineWidth = 2.5 * z;
            ctx.beginPath();
            ctx.moveTo(x, y - 16 * z); ctx.lineTo(x + 32 * z, y); ctx.lineTo(x, y + 16 * z); ctx.lineTo(x - 32 * z, y);
            ctx.closePath(); ctx.stroke();
          }
        }
      }

      const conv = onPlot ? S.conveyors.get(key(gx, gy)) : null;
      if (conv) {
        // Belt itu rata dengan lantai: pakai drawTile (jangkar tengah petak).
        // draw() berjangkar alas sel, mengangkat belah ketupat belt 26px
        // ke atas sehingga item dan panah alir terlihat ngambang di rumput.
        // v64: Dual/Tri punya bentuk beda per arah (4 varian di atlas).
        Atlas.drawTileDir(ctx, conv.id, x, y, z, conv.dir);
        // v64: alir chevron digambar untuk SEMUA arah keluar (Dual/Tri).
        for (const d of convOutDirs(conv)) paintBeltFlow(x, y, z, d, conv.color);
        if (conv.item) {
          const [ax, ay] = BELT_AXIS[convNextOut(conv)];
          const len = Math.hypot(ax, ay);
          const ix = x + (ax / len) * (conv.t - 0.5) * 22 * z;
          const iy = y + (ay / len) * (conv.t - 0.5) * 22 * z - 4 * z;
          ctx.fillStyle = ITEMS[conv.item].color;
          ctx.fillRect(ix - 4 * z, iy - 4 * z, 8 * z, 8 * z);
          ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(ix - 4 * z, iy - 4 * z, 8 * z, 8 * z);
        }
      }

      const pulse = S.pulses.get(key(gx, gy));
      let scale = 1;
      if (pulse !== undefined) {
        const p = (S.time - pulse) / 0.3;
        if (p < 1) scale = 1 + 0.12 * Math.sin(p * Math.PI);
        else S.pulses.delete(key(gx, gy));
      }
      ctx.save();
      if (scale !== 1) { ctx.translate(x, y); ctx.scale(scale, scale); ctx.translate(-x, -y); }
      if (t.obj && !t.obj.startsWith('shop')) {
        // Node habis (hp 0) hilang sampai tumbuh lagi; pohon/kapas/dye
        // menyisakan tunggul (digali sekop jadi benih). Tanaman muda
        // (growIn > 0) digambar mengecil sesuai tahap tumbuhnya.
        const isYoung = PLANT_GROWTH[t.obj] && t.growIn > 0;
        const dead = NODES[t.obj] && t.hp <= 0 && !isYoung;
        if (!dead || DIGGABLE[t.obj]) {
          const sprite = isYoung ? t.obj : (dead ? 'stump' : t.obj);
          const gs = isYoung ? growthScale(t) : 1;
          if (sprite === 'plotpad') {
            Atlas.drawTile(ctx, 'plotpad', x, y, z);
          } else if (sprite === 'train' || sprite === 'trainCar') {
            // Gerbong dan lokomotif digambar di petak relnya masing-masing,
            // digeser mendekat ke pasangannya sampai nempel. Jadi gambar
            // mengikuti arah rel, tidak keluar ke rumput.
            const partner = sprite === 'train' ? 'trainCar' : 'train';
            let dx = 0, dy = 0, pox = 0, poy = 0;
            for (const [ox, oy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
              const tt = S.grid[gy + oy] && S.grid[gy + oy][gx + ox];
              if (tt && tt.obj === partner) { dx = (ox - oy) * 32; dy = (ox + oy) * 16; pox = ox; poy = oy; break; }
            }
            // Lokomotif dan gerbong digambar jadi satu rangkaian dari
            // petak lokomotif, miring ikut sumbu rel. Petak gerbong
            // tidak menggambar apa-apa.
            if (sprite === 'train') {
              const ti = worldImg('train'), ci = worldImg('trainCar');
              if (ti && ci) {
                // Rangkaian Gemini: gerbong ke arah petak pasangannya,
                // lokomotif di petak ini, dicerminkan kalau gerbong di barat.
                const w = 108 * z, flip = dx < 0 ? -1 : 1;
                ctx.save();
                ctx.translate(x + 224 * z + dx * 2.5 * z, y - 92 * z + dy * 2.5 * z);
                ctx.scale(flip, 1);
                ctx.drawImage(ci, -w / 2, -w, w, w);
                ctx.restore();
                ctx.save();
                ctx.translate(x + 224 * z, y - 92 * z);
                ctx.scale(flip, 1);
                ctx.drawImage(ti, -w / 2, -w, w, w);
                ctx.restore();
              } else {
                ctx.save();
                ctx.translate(x, y + 6 * z);
                ctx.transform(1, poy !== 0 ? -0.5 : 0.5, 0, 1, 0, 0);
                if (dx > 0) ctx.scale(-1, 1);
                P_trainSet(ctx, 0, 0, z * 0.68);
                ctx.restore();
              }
            }
          } else {
            // Stasiun menghadap rel: Kota peron ke barat laut, Gletser
            // peron ke timur laut, Pelabuhan gambar asli menghadap selatan.
            const st = sprite === 'station'
              ? (S.map === 'ice' ? 'stationNE' : 'stationSE')
              : sprite;
            // Stasiun digeser menjauhi rel dan sejajar gerbong supaya duduk di samping kereta,
            // bukan menimpa rel: Kota ke timur, Gletser ke selatan,
            // Pelabuhan ke utara.
            const co = sprite === 'conductor'
              ? (S.map === 'town' ? [52, -94] : S.map === 'ice' ? [30, -24] : [-30, -30])
              : [0, 0];
            const so = sprite === 'station'
              ? (S.map === 'town' ? [54, -53] : S.map === 'ice' ? [-54, -21] : [6, -3])
              : [0, 0];
            // Stasiun digambar belakangan supaya alasnya di atas grass,
            // tidak ketimpa petak rumput tetangga yang digambar sesudahnya.
            if (sprite === 'mayor') { /* Mayor cuma NPC, tanpa bangunan */ }
            else if (sprite === 'station' || sprite === 'conductor') stationDraws.push({ st, x: x + (so[0] + co[0]) * z, y: y + 6 * z + (so[1] + co[1]) * z, z: z * gs, depth: sprite === 'conductor' ? 1000 : s });
            else if (st === 'shop_textile') { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); Atlas.draw(ctx, st, -x, y + 6 * z, z * gs); ctx.restore(); }
            else Atlas.draw(ctx, st, x + (so[0] + co[0]) * z, y + 6 * z + (so[1] + co[1]) * z, z * gs);
            // v48: hanya Mayor yang masih pakai label mengambang — toko dan
            // stasiun sudah punya papan nama di sprite, label dobel dibuang.
            if (t.obj === 'mayor') stationDraws.push({ st: 'mayorNpc', x, y: y + 6 * z, z, depth: 1000 });
            if (false) {
              const lbl = t.obj === 'mayor' ? 'Mayor' : 'Conductor';
              const ly = y + co[1] * z - (t.obj === 'mayor' ? 72 : 52) * z;
              ctx.font = '700 ' + Math.max(11, Math.round(12 * z)) + 'px system-ui, sans-serif';
              ctx.textAlign = 'center';
              // pill gelap supaya terbaca di atas atap apapun
              const lw = ctx.measureText(lbl).width + 10 * z;
              const lh = 16 * z;
              ctx.fillStyle = 'rgba(0,0,0,0.52)';
              ctx.fillRect(x + co[0] * z - lw / 2, ly - lh * 0.78, lw, lh);
              ctx.fillStyle = '#FFF3C4'; ctx.fillText(lbl, x + co[0] * z, ly);
            }
          }
          if (GLOWS[t.obj]) { const [dx, dy, r, a] = GLOWS[t.obj]; glows.push({ x: x + dx * z, y: y + dy * z, r: r * z, a }); }
        }
      }
      if (t.obj && (t.obj.startsWith('shop') || t.obj.startsWith('desert'))) {
        // v41: gambar sprite toko itu sendiri (shop_carpenter, shop_blacksmith, ...),
        // bukan lagi 'shop' generik — v40 bikin gambarnya tapi render masih pakai yang lama.
        // v48: label teks mengambang dihapus; nama toko ada di papan sprite.
        // v87: posko, pedagang emas, Exchange digambar langsung, tidak
        // lewat atlas, jadi tidak ada kotak gambar yang bisa nabrak.
        if (t.obj === 'shop_exchange' || t.obj === 'shop_posko' || t.obj === 'shop_gold' || t.obj.startsWith('desert')) {
          ctx.save();
          ctx.translate(x, y + 6 * z);
          ctx.scale(z, z);
          if (t.obj.startsWith('desert')) { ctx.scale(0.55, 0.55); PAINTERS[t.obj](ctx, -64, -200); }
          else PAINTERS[t.obj](ctx, -64, -110);
          ctx.restore();
        } else {
          Atlas.draw(ctx, t.obj === 'shop_pirate' ? 'ship' : t.obj, x, y + 6 * z, t.obj === 'shop_pirate' ? z * 1.6 : z);
        }
      }
      const m = onPlot ? S.machines.get(key(gx, gy)) : null;
      if (m) {
        Atlas.draw(ctx, m.id, x, y + 6 * z, m.v2 ? z * 1.12 : z);
        if (m.v2) {
          ctx.fillStyle = '#d3a64b';
          ctx.beginPath(); ctx.arc(x, y - 24 * z, 9 * z, 0, 6.29); ctx.fill();
          ctx.fillStyle = '#2a1c08'; ctx.font = '800 ' + Math.round(9 * z) + 'px system-ui';
          ctx.textAlign = 'center'; ctx.fillText('V2', x, y - 21 * z);
        }
        paintDirArrow(x, y, z, m.dir);
        if (GLOWS[m.id]) { const [dx, dy, r, a] = GLOWS[m.id]; glows.push({ x: x + dx * z, y: y + dy * z, r: r * z, a }); }
        if (m.id === 'smelter') {
          for (let i = 0; i < 3; i++) {
            const rise = (S.time * 9 + i * 14) % 42;
            ctx.globalAlpha = 0.35 * (1 - rise / 42);
            ctx.fillStyle = '#9aa3ad';
            ctx.beginPath(); ctx.arc(x + 11 * z + rise * 0.3 * z, y - 54 * z - rise * z, (4 + rise * 0.14) * z, 0, 6.29); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
        if (m.id === 'treeGen' && (m.input.TreeSeed || 0) > 0 && t.obj !== 'tree') {
          // v81: bibit kelihatan di mesin = masih ada isi.
          ctx.fillStyle = '#6B4A2A';
          ctx.beginPath(); ctx.ellipse(x, y - 18 * z, 7 * z, 4 * z, 0, 0, 6.29); ctx.fill();
          ctx.strokeStyle = '#2F6B33'; ctx.lineWidth = 2 * z;
          ctx.beginPath(); ctx.moveTo(x, y - 20 * z); ctx.lineTo(x, y - 30 * z); ctx.stroke();
          ctx.fillStyle = '#4FAE6B';
          ctx.beginPath(); ctx.ellipse(x - 5 * z, y - 32 * z, 6 * z, 3.5 * z, -0.6, 0, 6.29); ctx.fill();
          ctx.beginPath(); ctx.ellipse(x + 5 * z, y - 32 * z, 6 * z, 3.5 * z, 0.6, 0, 6.29); ctx.fill();
        }
        if (m.id !== 'treeGen' && m.progress > 0 && !m.stopped) paintMiniBar(x, y - 52 * z, z, m.progress);
      }
      for (const d of S.drops) if (d.map === S.map && d.gx === gx && d.gy === gy) {
        Atlas.draw(ctx, 'item_' + d.id, x, y - 6 * z, z * 0.7);
        ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(12 * z) + 'px system-ui';
        ctx.textAlign = 'center'; ctx.fillText('x' + d.n, x, y + 8 * z);
      }
      const st = onPlot ? S.storages.get(key(gx, gy)) : null;
      if (st) Atlas.draw(ctx, st.id, x, y + 6 * z, z);
      const w = onPlot ? S.walls.get(key(gx, gy)) : null;
      if (w) Atlas.draw(ctx, w.id, x, y + 6 * z, z);
      const d = onPlot ? S.decor.get(key(gx, gy)) : null;
      if (d) {
        Atlas.draw(ctx, d.id, x, y + 6 * z, z);
        if (GLOWS[d.id]) { const [dx, dy, r, a] = GLOWS[d.id]; glows.push({ x: x + dx * z, y: y + dy * z, r: r * z, a }); }
      }
      // v71: wagon 2D datar digambar langsung, kuda ikut upgrade (0/1/2).
      if (S.wagon && S.wagon.map === S.map && S.wagon.gx === gx && S.wagon.gy === gy) {
        P_wagon(ctx, x, y + 6 * z, z, S.wagon.horses || 0, S.wagon.level || 1, S.wagon.face || 1);
      }
      ctx.restore();
    }
    for (let i = stationDraws.length - 1; i >= 0; i--) {
      if (s >= stationDraws[i].depth) { const d = stationDraws.splice(i, 1)[0]; Atlas.draw(ctx, d.st, d.x, d.y, d.z); }
    }
    if (!playerDrawn && s >= playerS) { paintPlayer(); playerDrawn = true; }
  }
  for (const d of stationDraws) Atlas.draw(ctx, d.st, d.x, d.y, d.z);
  if (!playerDrawn) paintPlayer();

  ctx.globalCompositeOperation = 'lighter';
  for (const g of glows) glow(g.x, g.y, g.r, g.a);
  ctx.globalCompositeOperation = 'source-over';

  for (const f of FLIES) {
    const bx = tileCenter(f.gx, f.gy, S.cam);
    const fx = bx.x + Math.sin(S.time * f.s + f.p) * 22 * z;
    const fy = bx.y - 14 * z + Math.cos(S.time * f.s * 0.8 + f.p) * 10 * z;
    ctx.globalAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(S.time * 2.2 + f.p * 3));
    ctx.fillStyle = '#ffe89a';
    ctx.beginPath(); ctx.arc(fx, fy, 1.8 * z, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (S.hover && inGrid(S.hover.gx, S.hover.gy)) {
    const { x, y } = tileCenter(S.hover.gx, S.hover.gy, S.cam);
    diamondPath(x, y, TILE_W * z, TILE_H * z);
    ctx.fillStyle = 'rgba(255,215,94,0.12)'; ctx.fill();
    ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 2; ctx.stroke();
  }
  if (S.selected) {
    const [gx, gy] = S.selected.split(',').map(Number);
    const { x, y } = tileCenter(gx, gy, S.cam);
    diamondPath(x, y, TILE_W * z, TILE_H * z);
    ctx.strokeStyle = '#7fb8ff'; ctx.lineWidth = 2.5; ctx.stroke();
  }

  // Bayangan di petak yang DIPILIH (placeSpot); kalau belum dipilih, ikut hover.
  // placeSpot menang supaya di HP yang tidak ada hover pun bayangan kelihatan.
  const gp = S.placing && (S.placeSpot || S.hover);
  if (gp && inGrid(gp.gx, gp.gy)) {
    const { x, y } = tileCenter(gp.gx, gp.gy, S.cam);
    const ok = canPlace(gp.gx, gp.gy, S.placing);
    diamondPath(x, y, TILE_W * z, TILE_H * z);
    ctx.fillStyle = ok ? 'rgba(94,255,138,0.25)' : 'rgba(255,80,80,0.25)'; ctx.fill();
    ctx.strokeStyle = ok ? '#5eff8a' : '#ff5050'; ctx.lineWidth = 2; ctx.stroke();
    if (ok) {
      if (S.placing.kind === 'conveyor') Atlas.drawTileDir(ctx, S.placing.id, x, y, z, S.placeDir, 0.55);
      // v36: hantu benih digambar sebagai kecambah (bukan ikon tas).
      else if (S.placing.kind === 'seed') Atlas.draw(ctx, 'sapling', x, y + 6 * z, z, 0, 0, 0.55);
      else Atlas.draw(ctx, S.placing.id, x, y + 6 * z, z, 0, 0, 0.55);
      if (S.placing.kind === 'machine' || S.placing.kind === 'conveyor') paintDirArrow(x, y, z, S.placeDir);
    }
  }

  const vg = ctx.createRadialGradient(VW / 2, VH * 0.45, Math.min(VW, VH) * 0.45, VW / 2, VH * 0.45, Math.max(VW, VH) * 0.8);
  vg.addColorStop(0, 'rgba(120,150,90,0)'); vg.addColorStop(1, 'rgba(86,116,66,0.10)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);

  ctx.textAlign = 'center';
  ctx.font = '700 ' + Math.max(13, Math.round(14 * z)) + 'px system-ui, sans-serif';
  for (const f of S.floaters) {
    if (f.map && f.map !== S.map) continue;
    const p = (S.time - f.born) / 0.9;
    if (p >= 1) continue;
    const { x, y } = tileCenter(f.gx, f.gy, S.cam);
    const fy = y - 26 * z - p * 36;
    ctx.globalAlpha = 1 - p;
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.strokeText(f.text, x, fy);
    ctx.fillStyle = f.color; ctx.fillText(f.text, x, fy);
  }
  ctx.globalAlpha = 1;

  paintRuler(); // penggaris x/z di luar map, di atas vignette supaya kebaca
}

// Aturan taruh: hanya di plot, rumput kosong; gerbang tidak boleh ditutup.
// v35: housing penuh juga menolak (pindah tidak menambah housing).
function canPlace(gx, gy, placing) {
  if (S.map !== 'plot') return false;
  const t = tileAt(gx, gy);
  if (!t || t.obj) return false;
  const g = gatePos();
  if (gx === g.gx && gy === g.gy) return false; // v67: pintu tanah selatan saja, utara sudah bukan pintu
  const k = key(gx, gy);
  if (S.machines.has(k) || S.storages.has(k) || S.walls.has(k) || S.decor.has(k) || S.conveyors.has(k)) return false;
  if (placing && !placing.fromKey && !adminOn() && housingUsed() + housingCostOf(placing) > housingMax()) return false;
  if (placing && placing.kind === 'conveyor') return t.t === 'grass';
  return t.t === 'grass';
}
