// Atlas: render membaca manifest, bukan posisi hardcode. Selama manifest
// bilang source=procedural, atlas dibuat saat boot dari pelukis prosedural
// (didaftarkan 05-render.js) mengikuti sel manifest. Nanti atlas.png Gemini
// dengan tata letak sel yang sama tinggal menggantikan canvas ini.
// Sprite dunia Gemini pilihan Agus di assets/world-sprites/, menggantikan
// pelukis prosedural untuk nama yang ada di sini. Jangkar tengah bawah,
// lebar mengikuti lebar sel manifest (bangunan kota 2 petak).
const WORLD_SPRITES = { advSaw: 1, autoSeller: 1, barrel: 1, bench: 1, blacksmith: 1, box: 1, bridge: 1, campTipi: 1, campfire: 1, carpenter: 1, clay: 1, conductor: 1, container: 1, cotton: 1, crafter: 1, crane: 1, crate: 1, dock: 1, drill: 1, dyeplant: 1, elecSaw: 1, flowers: 1, gate: 1, grass0: 1, grass1: 1, grass2: 1, grass3: 1, harvester: 1, ice: 1, lamppost: 1, lantern: 1, mailbox: 1, mayor: 1, mayorNpc: 1, mixer: 1, mountain: 1, oreCopper: 1, oreGen: 1, oreIron: 1, oreTin: 1, oven: 1, palm: 1, planter: 1, platform: 1, player0: 1, player1: 1, player2: 1, playerFront: 1, plotpad: 1, plotsign: 1, rack: 1, rackAdv: 1, railBend: 1, railBendW: 1, railStop: 1, railX: 1, railY: 1, road: 1, sand: 1, sapling: 1, sawhorse: 1, ship: 1, shop: 1, shop_blacksmith: 1, shop_carpenter: 1, shop_desert: 1, shop_harbor: 1, shop_saloon: 1, shop_supply: 1, shop_textile: 1, shop_toolshop: 1, sign: 1, signClosed: 1, smelter: 1, snow: 1, splitter: 1, stationNE: 1, stationNW: 1, stationSE: 1, statueLiberty: 1, statueLion: 1, statueLumber: 1, statueMiner: 1, statueSmith: 1, stone: 1, stump: 1, textiles: 1, train: 1, trainCar: 1, tree: 1, treeGen: 1, treeOak: 1, treePine: 1, wagon: 1, wagonShop: 1, wallIron: 1, wallWood: 1, water: 1 };
const WORLD_SCALE = { mayor: 1.4, shop: 0.9, shop_carpenter: 1.2, shop_blacksmith: 1.2, shop_toolshop: 1.2, shop_textile: 1.2, shop_saloon: 1.5, shop_supply: 1.2, shop_desert: 0.9, shop_harbor: 0.9, wagonShop: 1.2, stationSE: 2.8, stationNW: 2.0, stationNE: 2.0, gate: 1.25, lantern: 0.5, lamppost: 0.5, flowers: 0.5, bench: 0.5, mailbox: 0.5, planter: 0.5, campTipi: 1.15, tree: 1.3, treeOak: 1.3, treePine: 1.3, palm: 1.3, mountain: 1.35, ship: 1.2, wagon: 1.5, conductor: 0.5, playerFront: 0.5, mayorNpc: 0.5, train: 1.9, trainCar: 1.9 };
const _worldImgs = {};
function worldImg(name) {
  if (!WORLD_SPRITES[name]) return null;
  if (!_worldImgs[name]) {
    const im = new Image();
    im.src = 'assets/world-sprites/' + name + '.png?v=120';
    _worldImgs[name] = im;
  }
  const im = _worldImgs[name];
  return im.complete && im.naturalWidth ? im : null;
}

const Atlas = {
  manifest: null,
  canvas: null,
  painters: {}, // nama sprite -> (g, ox, oy, cell, variant) => void
  _ready: null,
  // Pelukis prosedural menggambar sampai ~10px di bawah alas sel (sudut depan
  // kotak isometrik + bayangan). Tanpa ruang luapan, piksel itu merembes ke
  // sel baris bawah dan muncul sebagai mangkuk di ubin tanah. Tiap baris
  // atlas prosedural diberi bantalan 24px di bawah sel. Sprite atlas.png
  // nanti harus muat di dalam selnya sendiri.
  pad: 24,

  // Salinan darurat kalau fetch manifest gagal (mis. dibuka via file://).
  fallback: null, // diisi dari MANIFEST_EMBEDDED di bawah saat init

  init() {
    if (this._ready) return this._ready;
    this._ready = (async () => {
      let m = null;
      try {
        const r = await fetch('assets/atlas-manifest.json?v=66');
        if (r.ok) m = await r.json();
      } catch (_) { /* file:// atau offline: pakai salinan darurat */ }
      this.manifest = m || MANIFEST_EMBEDDED;
      this.build();
      return this.manifest;
    })();
    return this._ready;
  },

  build() {
    const m = this.manifest, cell = m.cell;
    const stride = cell + this.pad;
    const cv = document.createElement('canvas');
    cv.width = m.cols * cell; cv.height = m.rows * stride;
    const g = cv.getContext('2d');
    for (const [name, s] of Object.entries(m.sprites)) {
      const paint = this.painters[name];
      if (!paint) continue;
      if (s.frames && s.dirs) {
        for (let d = 0; d < s.dirs; d++)
          for (let f = 0; f < s.frames; f++)
            paint(g, (s.col + f) * cell, (s.row + d) * stride, cell, { dir: d, frame: f });
      } else {
        paint(g, s.col * cell, s.row * stride, cell, {});
      }
    }
    this.canvas = cv;
  },

  // Rect sel sprite di atlas, termasuk ruang luapan di bawah sel.
  // frame/dir hanya untuk sprite animasi.
  rect(name, frame = 0, dir = 0) {
    const s = this.manifest.sprites[name];
    if (!s) return null;
    const cell = this.manifest.cell;
    const col = s.col + (s.frames ? frame : 0);
    const row = s.row + (s.dirs ? dir : 0);
    return { sx: col * cell, sy: row * (cell + this.pad), sw: s.w * cell, sh: s.h * cell + this.pad, cellH: s.h * cell };
  },

  // Gambar sprite dengan alas sel di titik tanah (x, y) layar; luapan di
  // bawah alas ikut tergambar, seperti sudut depan kotak isometrik.
  draw(ctx, name, x, y, scale, frame = 0, dir = 0, alpha = 1) {
    if (name === 'player') {
      const pi = worldImg('player' + dir) || worldImg('player2');
      if (pi) {
        const w = this.manifest.cell * scale * 0.5;
        ctx.save();
        ctx.translate(x, y);
        if (dir === 3) ctx.scale(-1, 1);
        ctx.drawImage(pi, -w / 2, -w, w, w);
        ctx.restore();
        return;
      }
    }
    const wi = worldImg(name);
    if (wi) {
      const s = this.manifest.sprites[name];
      const w = (s ? s.w : 1) * this.manifest.cell * scale * (WORLD_SCALE[name] || 1);
      if (alpha !== 1) ctx.globalAlpha = alpha;
      ctx.drawImage(wi, x - w / 2, y - w, w, w);
      if (alpha !== 1) ctx.globalAlpha = 1;
      return;
    }
    const r = this.rect(name, frame, dir);
    if (!r) return;
    const w = r.sw * scale, h = r.sh * scale;
    if (alpha !== 1) ctx.globalAlpha = alpha;
    ctx.drawImage(this.canvas, r.sx, r.sy, r.sw, r.sh, x - w / 2, y - r.cellH * scale, w, h);
    if (alpha !== 1) ctx.globalAlpha = 1;
  },

  // Gambar ubin tanah: sel berisi belah ketupat, jangkar di tengah petak.
  drawTile(ctx, name, x, y, scale, alpha = 1) {
    if (name.startsWith('rail')) {
      // Rel digambar prosedural menyambung antar petak: alas kerikil,
      // bantalan kayu, dua garis baja dari tepi ke tepi petak.
      const z = scale, hw = 32 * z, hh = 16 * z;
      if (alpha !== 1) ctx.globalAlpha = alpha;
      ctx.fillStyle = '#8d9094';
      const bw = hw * 1.22, bh = hh * 1.22;
      ctx.beginPath();
      ctx.moveTo(x, y - bh); ctx.lineTo(x + bw, y); ctx.lineTo(x, y + bh); ctx.lineTo(x - bw, y);
      ctx.closePath(); ctx.fill();
      // Bintik batu kerikil abu-abu di alas rel.
      ctx.fillStyle = '#6f7276';
      for (let i = 0; i < 26; i++) {
        const rx = x + ((i * 37) % 53 - 26) * z, ry = y + ((i * 23) % 25 - 12) * z;
        ctx.beginPath(); ctx.arc(rx, ry, 1.6 * z, 0, 6.29); ctx.fill();
      }
      ctx.fillStyle = '#a8abb0';
      for (let i = 0; i < 18; i++) {
        const rx = x + ((i * 41) % 49 - 24) * z, ry = y + ((i * 19) % 21 - 10) * z;
        ctx.beginPath(); ctx.arc(rx, ry, 1.3 * z, 0, 6.29); ctx.fill();
      }
      const P = { NE: [x + hw / 2, y - hh / 2], SE: [x + hw / 2, y + hh / 2], SW: [x - hw / 2, y + hh / 2], NW: [x - hw / 2, y - hh / 2] };
      const legs = { railX: ['NW', 'SE'], railY: ['SW', 'NE'], railStop: ['SW', 'NE'], railBend: ['SE', 'NE'], railBendW: ['NW', 'SW'] }[name];
      if (legs) {
        // Ujung rel diperpanjang melewati tepi petak, karena petak tanah
        // tetangga yang digambar sesudahnya menimpa ujung rel persis di tepi.
        const ext = (q) => [x + (q[0] - x) * 1.9, y + (q[1] - y) * 1.9];
        const [a, b] = [ext(P[legs[0]]), ext(P[legs[1]])];
        const bend = name.includes('Bend');
        const pt = (t) => bend
          ? [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * x + t * t * b[0],
             (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * y + t * t * b[1]]
          : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        ctx.strokeStyle = '#6e4f2e'; ctx.lineWidth = 4.6 * z; ctx.lineCap = 'round';
        for (const t of [0.3, 0.4, 0.5, 0.6, 0.7]) {
          const [cx, cy] = pt(t), [nx, ny] = pt(Math.min(1, t + 0.05));
          const dx = nx - cx, dy = ny - cy, len = Math.hypot(dx, dy) || 1;
          // Bantalan miring ikut sumbu isometrik satunya, bukan tegak lurus rel.
          const px = dx / len * 8 * z, py = -dy / len * 8 * z;
          ctx.beginPath(); ctx.moveTo(cx - px, cy - py); ctx.lineTo(cx + px, cy + py); ctx.stroke();
        }
        for (const off of [-5 * z, 5 * z]) {
          const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
          const px = -dy / len * off, py = dx / len * off;
          ctx.strokeStyle = '#4a4238'; ctx.lineWidth = 2.4 * z;
          ctx.beginPath(); ctx.moveTo(a[0] + px, a[1] + py);
          if (bend) ctx.quadraticCurveTo(x + px, y + py, b[0] + px, b[1] + py);
          else ctx.lineTo(b[0] + px, b[1] + py);
          ctx.stroke();
          ctx.strokeStyle = '#d7dde2'; ctx.lineWidth = 1.1 * z;
          ctx.beginPath(); ctx.moveTo(a[0] + px, a[1] + py - z);
          if (bend) ctx.quadraticCurveTo(x + px, y + py - z, b[0] + px, b[1] + py - z);
          else ctx.lineTo(b[0] + px, b[1] + py - z);
          ctx.stroke();
        }
        if (name === 'railStop') {
          ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4 * z;
          ctx.beginPath(); ctx.moveTo(P.NE[0] - 4 * z, P.NE[1] - 8 * z); ctx.lineTo(P.NE[0] + 8 * z, P.NE[1] + 2 * z); ctx.stroke();
        }
      }
      if (alpha !== 1) ctx.globalAlpha = 1;
      return;
    }
    const wi = worldImg(name);
    if (wi && wi.naturalWidth !== wi.naturalHeight) {
      const w = this.manifest.cell * scale * 1.02;
      if (alpha !== 1) ctx.globalAlpha = alpha;
      ctx.drawImage(wi, x - w / 2, y - w / 4, w, w / 2);
      if (alpha !== 1) ctx.globalAlpha = 1;
      return;
    }
    const r = this.rect(name);
    if (!r) return;
    const w = r.sw * scale, h = r.sh * scale;
    if (alpha !== 1) ctx.globalAlpha = alpha;
    ctx.drawImage(this.canvas, r.sx, r.sy, r.sw, r.sh, x - w / 2, y - (r.cellH * scale) / 2, w, h);
    if (alpha !== 1) ctx.globalAlpha = 1;
  },

  // v64: ubin berarah (conveyor Dual/Tri, v65 conveyor biasa juga — selnya
  // 4 baris, dir 0..3). Dipakai render untuk belt yang beda per arah.
  drawTileDir(ctx, name, x, y, scale, dir, alpha = 1) {
    const r = this.rect(name, 0, dir || 0);
    if (!r) return;
    const w = r.sw * scale, h = r.sh * scale;
    if (alpha !== 1) ctx.globalAlpha = alpha;
    ctx.drawImage(this.canvas, r.sx, r.sy, r.sw, r.sh, x - w / 2, y - (r.cellH * scale) / 2, w, h);
    if (alpha !== 1) ctx.globalAlpha = 1;
  },

  // Ikon untuk panel DOM: potong SEL SAJA (tanpa bantalan luapan) dari
  // atlas ke canvas kecil. Pelukis ikon wajib muat di dalam selnya.
  iconCanvas(name, size = 28) {
    const r = this.rect(name);
    const cv = document.createElement('canvas');
    cv.width = size; cv.height = size;
    cv.className = 'item-icon';
    if (!r) return cv;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(this.canvas, r.sx, r.sy, r.cellH, r.cellH, 0, 0, size, size);
    return cv;
  },
};

// Salinan darurat manifest, sama isinya dengan assets/atlas-manifest.json.
const MANIFEST_EMBEDDED = {
  name: 'indotopia-tycoon-atlas-v1', atlasFile: 'atlas.png', source: 'procedural',
  cell: 64, cols: 8, rows: 30, anchor: 'bottom-center',
  sprites: {
    tree: { col: 0, row: 0, w: 1, h: 1 }, oreIron: { col: 1, row: 0, w: 1, h: 1 },
    oreCopper: { col: 2, row: 0, w: 1, h: 1 }, oreTin: { col: 3, row: 0, w: 1, h: 1 },
    cotton: { col: 4, row: 0, w: 1, h: 1 }, lantern: { col: 5, row: 0, w: 1, h: 1 },
    flowers: { col: 6, row: 0, w: 1, h: 1 }, stump: { col: 7, row: 0, w: 1, h: 1 },
    sawhorse: { col: 0, row: 1, w: 1, h: 1 }, carpenter: { col: 1, row: 1, w: 1, h: 1 },
    oven: { col: 2, row: 1, w: 1, h: 1 }, smelter: { col: 3, row: 1, w: 1, h: 1 },
    blacksmith: { col: 4, row: 1, w: 1, h: 1 }, splitter: { col: 5, row: 1, w: 1, h: 1 },
    conveyorTilt: { col: 7, row: 1, w: 1, h: 1 },
    wallWood: { col: 0, row: 2, w: 1, h: 1 }, wallIron: { col: 1, row: 2, w: 1, h: 1 },
    box: { col: 2, row: 2, w: 1, h: 1 }, container: { col: 3, row: 2, w: 1, h: 1 },
    rack: { col: 4, row: 2, w: 1, h: 1 }, crate: { col: 5, row: 2, w: 1, h: 1 },
    axe: { col: 6, row: 2, w: 1, h: 1 }, pickaxe: { col: 7, row: 2, w: 1, h: 1 },
    shovel: { col: 0, row: 3, w: 1, h: 1 },
    grass0: { col: 1, row: 3, w: 1, h: 1 }, grass1: { col: 2, row: 3, w: 1, h: 1 },
    grass2: { col: 3, row: 3, w: 1, h: 1 }, grass3: { col: 4, row: 3, w: 1, h: 1 },
    sand: { col: 5, row: 3, w: 1, h: 1 }, clay: { col: 6, row: 3, w: 1, h: 1 },
    crafter: { col: 7, row: 3, w: 1, h: 1 },
    elecSaw: { col: 2, row: 4, w: 1, h: 1 }, advSaw: { col: 3, row: 4, w: 1, h: 1 },
    textiles: { col: 4, row: 4, w: 1, h: 1 }, drill: { col: 5, row: 4, w: 1, h: 1 },
    harvester: { col: 6, row: 4, w: 1, h: 1 }, treeGen: { col: 7, row: 4, w: 1, h: 1 },
    shop: { col: 0, row: 4, w: 2, h: 2 },
    player: { col: 0, row: 6, w: 1, h: 1, frames: 3, dirs: 4 },
    item_Log: { col: 2, row: 5, w: 1, h: 1 }, item_Pillar: { col: 3, row: 5, w: 1, h: 1 },
    item_Plank: { col: 4, row: 5, w: 1, h: 1 }, item_Firelog: { col: 5, row: 5, w: 1, h: 1 },
    item_Brick: { col: 6, row: 5, w: 1, h: 1 }, item_Glass: { col: 7, row: 5, w: 1, h: 1 },
    item_IronOre: { col: 0, row: 10, w: 1, h: 1 }, item_CopperOre: { col: 1, row: 10, w: 1, h: 1 },
    item_TinOre: { col: 2, row: 10, w: 1, h: 1 }, item_Sand: { col: 3, row: 10, w: 1, h: 1 },
    item_Clay: { col: 4, row: 10, w: 1, h: 1 }, item_Cotton: { col: 5, row: 10, w: 1, h: 1 },
    item_IronIngot: { col: 6, row: 10, w: 1, h: 1 }, item_CopperIngot: { col: 7, row: 10, w: 1, h: 1 },
    item_Textiles: { col: 3, row: 6, w: 1, h: 1 }, item_DyedTextiles: { col: 4, row: 6, w: 1, h: 1 },
    item_DyeCan: { col: 5, row: 6, w: 1, h: 1 }, item_Wheel: { col: 6, row: 6, w: 1, h: 1 },
    item_CannonMold: { col: 7, row: 6, w: 1, h: 1 },
    item_CannonBarrel: { col: 5, row: 7, w: 1, h: 1 }, item_BronzeCannon: { col: 6, row: 7, w: 1, h: 1 },
    item_Bed: { col: 7, row: 7, w: 1, h: 1 }, item_Piano: { col: 3, row: 8, w: 1, h: 1 },
    item_Engine: { col: 6, row: 1, w: 1, h: 1 }, item_DrillHead: { col: 1, row: 4, w: 1, h: 1 },
    item_BronzeIngot: { col: 0, row: 11, w: 1, h: 1 }, item_Coil: { col: 1, row: 11, w: 1, h: 1 },
    item_Gear: { col: 2, row: 11, w: 1, h: 1 }, item_IronBeam: { col: 3, row: 11, w: 1, h: 1 },
    item_IronFrame: { col: 4, row: 11, w: 1, h: 1 }, item_Nails: { col: 5, row: 11, w: 1, h: 1 },
    item_Motor: { col: 6, row: 11, w: 1, h: 1 }, item_WoodFrame: { col: 7, row: 11, w: 1, h: 1 },
    item_Table: { col: 0, row: 12, w: 1, h: 1 }, item_Bench: { col: 1, row: 12, w: 1, h: 1 },
    item_Window: { col: 2, row: 12, w: 1, h: 1 },
    mayor: { col: 3, row: 12, w: 1, h: 1 }, gate: { col: 4, row: 12, w: 1, h: 1 },
    plotpad: { col: 5, row: 12, w: 1, h: 1 },
    water: { col: 6, row: 12, w: 1, h: 1 }, bridge: { col: 7, row: 12, w: 1, h: 1 },
    platform: { col: 0, row: 13, w: 1, h: 1 }, dock: { col: 1, row: 13, w: 1, h: 1 },
    mountain: { col: 2, row: 13, w: 1, h: 1 }, station: { col: 3, row: 13, w: 1, h: 1 },
    train: { col: 4, row: 13, w: 1, h: 1 },
    road: { col: 5, row: 13, w: 1, h: 1 }, railX: { col: 6, row: 13, w: 1, h: 1 },
    railY: { col: 7, row: 13, w: 1, h: 1 }, railStop: { col: 3, row: 7, w: 1, h: 1 },
    railBend: { col: 4, row: 7, w: 1, h: 1 },
    railBendW: { col: 2, row: 25, w: 1, h: 1 }, // v66: tikungan rel barat-selatan (Belantara Sunyi)
    autoSeller: { col: 3, row: 25, w: 1, h: 1 }, // v75: bangunan Auto Seller peti emas corong
    // v35: sel kosong baris 8-9 (baris 8: Piano di kolom 3; baris 9: bekas
    // baris player habis di baris 9, kolom 3-7 kosong).
    wagon: { col: 4, row: 8, w: 1, h: 1 },
    statueLion: { col: 5, row: 8, w: 1, h: 1 }, statueMiner: { col: 6, row: 8, w: 1, h: 1 },
    statueLumber: { col: 7, row: 8, w: 1, h: 1 },
    statueSmith: { col: 3, row: 9, w: 1, h: 1 }, statueLiberty: { col: 4, row: 9, w: 1, h: 1 },
    badge: { col: 5, row: 9, w: 1, h: 1 }, plotsign: { col: 6, row: 9, w: 1, h: 1 },
    // v36: baris 14-17 baru (Conductor, mesin/storage, pohon benih, kapal, papan, ikon barang baru).
    conductor: { col: 0, row: 14, w: 1, h: 1 }, sorter: { col: 4, row: 26, w: 1, h: 1, frames: 1, dirs: 4 }, item_TreeSeed: { col: 1, row: 14, w: 1, h: 1 }, barrel: { col: 2, row: 14, w: 1, h: 1 }, crane: { col: 3, row: 14, w: 1, h: 1 }, rackAdv: { col: 4, row: 14, w: 1, h: 1 }, oreGen: { col: 5, row: 14, w: 1, h: 1 }, mixer: { col: 6, row: 14, w: 1, h: 1 }, stone: { col: 7, row: 14, w: 1, h: 1 },
    treeOak: { col: 0, row: 15, w: 1, h: 1 }, treePine: { col: 1, row: 15, w: 1, h: 1 }, palm: { col: 2, row: 15, w: 1, h: 1 }, dyeplant: { col: 3, row: 15, w: 1, h: 1 }, sapling: { col: 4, row: 15, w: 1, h: 1 }, ship: { col: 5, row: 15, w: 1, h: 1 }, sign: { col: 6, row: 15, w: 1, h: 1 },
    item_GoldOre: { col: 0, row: 16, w: 1, h: 1 }, item_GoldIngot: { col: 1, row: 16, w: 1, h: 1 }, item_GoldPlate: { col: 2, row: 16, w: 1, h: 1 }, item_Stone: { col: 3, row: 16, w: 1, h: 1 }, item_Dye: { col: 4, row: 16, w: 1, h: 1 }, item_DyeFlower: { col: 5, row: 16, w: 1, h: 1 }, item_TinCan: { col: 6, row: 16, w: 1, h: 1 }, item_GrindingWheel: { col: 7, row: 16, w: 1, h: 1 },
    item_SeedOak: { col: 0, row: 17, w: 1, h: 1 }, item_SeedPine: { col: 1, row: 17, w: 1, h: 1 }, item_SeedPalm: { col: 2, row: 17, w: 1, h: 1 }, item_SeedCotton: { col: 3, row: 17, w: 1, h: 1 }, item_SeedDye: { col: 4, row: 17, w: 1, h: 1 }, item_Rack: { col: 5, row: 17, w: 1, h: 1 }, item_Barrel: { col: 6, row: 17, w: 1, h: 1 }, item_RackAdv: { col: 7, row: 17, w: 1, h: 1 },
    shop_carpenter: { col: 0, row: 18, w: 2, h: 2 },
    shop_blacksmith: { col: 2, row: 18, w: 2, h: 2 },
    shop_toolshop: { col: 4, row: 18, w: 2, h: 2 },
    shop_textile: { col: 6, row: 18, w: 2, h: 2 },
    shop_saloon: { col: 0, row: 20, w: 2, h: 2 },
    shop_supply: { col: 2, row: 20, w: 2, h: 2 },
    shop_desert: { col: 4, row: 20, w: 2, h: 2 },
    shop_harbor: { col: 6, row: 20, w: 2, h: 2 },
    campTipi: { col: 0, row: 22, w: 1, h: 1 },
    campfire: { col: 1, row: 22, w: 1, h: 1 },
    // v48: prop kota kecil (dekorasi, tidak memblokir jalan)
    planter: { col: 0, row: 23, w: 1, h: 1 },
    lamppost: { col: 1, row: 23, w: 1, h: 1 },
    bench: { col: 2, row: 23, w: 1, h: 1 },
    mailbox: { col: 3, row: 23, w: 1, h: 1 },
    // v49: tanah salju + es beku (Gunung Es), papan jalan buntu.
    snow: { col: 4, row: 23, w: 1, h: 1 },
    ice: { col: 5, row: 23, w: 1, h: 1 },
    signClosed: { col: 6, row: 23, w: 1, h: 1 },
    // v51: bangunan beli wagon (tanpa NPC). v54: diperbesar 2×2 (pindah ke col:0,row:7 — blok 2×2 kosong).
    wagonShop: { col: 0, row: 24, w: 2, h: 2 },
    // v52: gerbong penumpang lepas (lokomotif dan gerbong dipisah).
    trainCar: { col: 7, row: 22, w: 1, h: 1 },
    // v64: conveyor Dual + Tri — 4 varian arah (frames: 1, dirs: 4 = 4 baris
    // per sprite: baris 26..29). v65: conveyor biasa ikut pindah ke sini
    // (col 2) jadi 4 varian arah juga, buat garis hijau masuk + merah keluar.
    conveyorDual: { col: 0, row: 26, w: 1, h: 1, frames: 1, dirs: 4 },
    conveyorTri: { col: 1, row: 26, w: 1, h: 1, frames: 1, dirs: 4 },
    conveyor: { col: 2, row: 26, w: 1, h: 1, frames: 1, dirs: 4 },
  },
};
