// Inti UI: pembantu DOM, suara, ikon, dan panel dasar (toast, HUD,
// buka/tutup panel). Pecahan 13-ui.js (v16).
// Panel, HUD, tutorial, dan suara. Semua aksi di sini nyata.
const $ = (id) => document.getElementById(id);
const HINT_HOME = 'Ketuk petak untuk berjalan. Ketuk pohon, bijih, atau mesin untuk bekerja.';
let toastTimer = 0;
let buildTab = 'machines';
let inspectKey = null; // petak yang sedang diperiksa
let lastTutText = '';

// Suara WebAudio tanpa aset: nada pendek per kejadian.
const SFXImpl = {
  ctx: null,
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { /* tanpa suara */ }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur, type, delay = 0) {
    if (!S.settings.sound) return;
    const c = this.ensure();
    if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12 * (S.settings.volume === undefined ? 1 : S.settings.volume), c.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + delay); o.stop(c.currentTime + delay + dur);
  },
  play(name) {
    if (name === 'chop') this.tone(180, 0.06, 'square');
    else if (name === 'coin') { this.tone(1320, 0.07, 'sine'); this.tone(1760, 0.09, 'sine', 0.06); }
    else if (name === 'success') { this.tone(660, 0.09, 'sine'); this.tone(880, 0.12, 'sine', 0.08); }
    else if (name === 'error') this.tone(140, 0.15, 'sawtooth');
    else if (name === 'place') this.tone(220, 0.08, 'triangle');
    else if (name === 'craft') { this.tone(520, 0.08, 'sine'); this.tone(780, 0.1, 'sine', 0.07); }
    else if (name === 'train') { this.tone(392, 0.25, 'triangle'); this.tone(523, 0.35, 'triangle', 0.18); }
    else if (name === 'eat') { this.tone(300, 0.08, 'sine'); this.tone(240, 0.1, 'sine', 0.1); }
    else if (name === 'buy') { this.tone(880, 0.07, 'sine'); this.tone(660, 0.09, 'sine', 0.06); }
  },
};
SFX = SFXImpl;
document.addEventListener('pointerdown', () => SFXImpl.ensure(), { once: true });

function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function bufText(buf) {
  const parts = Object.entries(buf).map(([id, n]) => n + ' ' + ITEMS[id].name);
  return parts.length ? parts.join(', ') : 'kosong';
}

function iconEl(itemId, size = 34) {
  if (typeof ITEM_ICONS !== 'undefined' && ITEM_ICONS[itemId]) {
    const s = document.createElement('span');
    s.className = 'svg-icon';
    s.innerHTML = `<img src="assets/item-icons/${itemId}.png?v=116" width="${size}" height="${size}" alt="" draggable="false">`;
    return s;
  }
  try {
    if (Atlas.canvas) return Atlas.iconCanvas('item_' + itemId, size);
  } catch (_) { /* abaikan */ }
  return null;
}
function chipWithIcon(itemId, n) {
  const span = document.createElement('span');
  span.className = 'chip icon-chip';
  const icon = iconEl(itemId);
  if (icon) span.appendChild(icon);
  span.appendChild(document.createTextNode(ITEMS[itemId].name + ' ' + n));
  return span;
}
let lastBufSig = '';

const UI = {
  toast(msg) {
    const t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), 1800);
  },
  setHint(text) { 
    const h = $('hint');
    if (h) h.textContent = text; 
  },

  refreshHUD() {
    const moneyEl = $('money');
    if (moneyEl) { if (adminOn()) moneyEl.innerHTML = iconSvg('infinity', 30); else moneyEl.textContent = '$' + fmt(S.money); }
    
    const at = $('admin-toggle');
    if (at) {
      at.classList.toggle('on', adminOn());
      const sw = at.querySelector('.switch');
      if (sw) {
        sw.classList.toggle('on', adminOn());
        const txt = sw.querySelector('.switch-txt');
        if (txt) txt.textContent = adminOn() ? 'ON' : 'OFF';
      }
    }
    
    const mapNameEl = $('mapname');
    if (mapNameEl) mapNameEl.textContent = currentBlockName();
    
    const dockEl = $('dock');
    if (dockEl) {
      const DOCK = [[S.dock === 'wrench' ? 'wrench' : 'punch', ''],['axe',''],['pickaxe',''],['shovel','']];
      dockEl.innerHTML = '';
      for (const [id, icon] of DOCK) {
        const b = el('button', '');
        b.appendChild(iconNode(id === 'punch' ? 'hand' : id, 42));
        // Outline kuning hanya alat terpilih (tangan/kunci inggris).
        if (id === 'punch' || id === 'wrench') b.classList.add('on');
        else if (!adminOn() && (S.tools[id] || 0) <= 0) b.classList.add('dim');
        b.title = id === 'punch' ? 'Tangan' : TOOLS[id].name;
        if (id === 'punch' || id === 'wrench') b.addEventListener('click', () => { S.dock = S.dock === 'wrench' ? 'punch' : 'wrench'; saveSoon(); this.refreshHUD(); });
        dockEl.appendChild(b);
      }
    }
    const carryEl = $('dock-carry');
    if (carryEl) {
      carryEl.innerHTML = '';
      const held = Object.entries(S.inv)[0];
      const b = el('button', ''); if (!held) b.appendChild(iconNode('empty', 32));
      if (held) { const ic = iconEl(held[0], 36); if (ic) b.appendChild(ic); b.title = ITEMS[held[0]].name; }
      carryEl.appendChild(b);
    }
    const btnTas = $('btn-tas');
    if (btnTas) btnTas.textContent = 'TAS (' + carriedTotal() + ')';
    
    const btnBuild = $('btn-build');
if (btnBuild) btnBuild.classList.toggle('hidden', S.map !== 'plot');
    
    if (S.map !== 'plot') {
      this.closePanel('build-menu');
      if (S.placing) this.cancelPlacing();
    }
  },

  openPanel(id) {
    const panels = [
      'build-menu', 'inspect-panel', 'storage-panel', 'shop-panel', 'tas-panel',
      'burger-menu', 'admin-panel', 'settings-panel', 'help-panel', 
      'mayor-panel', 'train-panel', 'plot-panel', 'badge-panel', 'book-panel', 'map-panel', 'save-panel'
    ];
    panels.forEach((p) => {
      const el = $(p);
      if (el && p !== id) el.classList.add('hidden');
    });
    if (id !== 'inspect-panel' && id !== 'storage-panel') { 
      inspectKey = null; 
      S.selected = null; 
    }
    const target = $(id);
    if (target) {
      target.classList.remove('hidden');
      // Panel selalu dibuka dari atas: isi tidak mulai
      // dalam keadaan tergeser/kepotong di bawah judul.
      target.scrollTop = 0;
      target.querySelectorAll('[id$="-body"], #build-items').forEach((b) => { b.scrollTop = 0; });
    }
  },

  closePanel(id) { 
    const el = $(id);
    if (el) el.classList.add('hidden'); 
  },

  closeAll() {
    const panels = [
      'build-menu', 'inspect-panel', 'storage-panel', 'shop-panel', 'tas-panel',
      'burger-menu', 'admin-panel', 'settings-panel', 'help-panel', 
      'mayor-panel', 'train-panel', 'plot-panel', 'badge-panel', 'book-panel', 'map-panel', 'save-panel'
    ];
    panels.forEach((id) => this.closePanel(id));
    S.selected = null; 
    inspectKey = null;
    if (S.placing) this.cancelPlacing();
  },

  closeMachine() { 
    this.closePanel('inspect-panel'); 
    S.selected = null; 
    inspectKey = null; 
  },
};
