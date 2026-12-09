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
    g.gain.setValueAtTime(0.12, c.currentTime + delay);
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

function iconEl(itemId) {
  try {
    if (Atlas.canvas) return Atlas.iconCanvas('item_' + itemId, 28);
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
    if (moneyEl) moneyEl.textContent = adminOn() ? '∞' : '$' + fmt(S.money);
    
    const at = $('admin-toggle');
    if (at) { 
      at.textContent = adminOn() ? 'Mode Admin: ON' : 'Mode Admin: OFF'; 
      at.classList.toggle('on', adminOn()); 
    }
    
    const mapNameEl = $('mapname');
    if (mapNameEl) mapNameEl.textContent = currentBlockName();
    
    const dockEl = $('dock');
    if (dockEl) {
      const DOCK = [[S.dock === 'wrench' ? 'wrench' : 'punch', ''],['axe',''],['pickaxe',''],['shovel','']];
      dockEl.innerHTML = '';
      for (const [id, icon] of DOCK) {
        const b = el('button', '');
        if (id === 'axe' || id === 'pickaxe' || id === 'shovel') { try { const c = Atlas.iconCanvas(id, 34); if (c) b.appendChild(c); } catch (_) {} }
        else b.innerHTML = id === 'wrench'
          ? '<svg viewBox="0 0 24 24" width="32" height="32"><defs><linearGradient id="gw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d7dee5"/><stop offset="1" stop-color="#6e7a84"/></linearGradient></defs><path fill="url(#gw)" stroke="#39424a" d="M21 6.5a5 5 0 0 1-6.6 4.7L7 18.6a2.1 2.1 0 0 1-3-3l7.4-7.4A5 5 0 0 1 16 1.6l-2.8 2.8 2.3 2.3 2.8-2.8c1.6.7 2.7 1.4 2.7 2.6z"/><path stroke="#39424a" fill="none" d="M6 15l3 3"/></svg>'
          : '<svg viewBox="0 0 24 24" width="32" height="32"><defs><linearGradient id="gh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2c79b"/><stop offset="1" stop-color="#d99a63"/></linearGradient></defs><path fill="url(#gh)" stroke="#9a6238" d="M8 21v-7H5a1 1 0 0 1-1-1V8a1 1 0 0 1 2 0V5a1 1 0 0 1 2 0V4a1 1 0 0 1 2 0v1a1 1 0 0 1 2 0v1a1 1 0 0 1 2 0v3l2.6-2.6a1.4 1.4 0 0 1 2 2L15 12v9z"/><path stroke="#9a6238" fill="none" d="M6 10v3M8 8v5M10 8v5M12 9v4"/></svg>';
        if (id !== 'punch' && !adminOn() && (S.tools[id] || 0) <= 0) b.classList.add('dim');
        else b.classList.add('on');
        b.title = id === 'punch' ? 'Tangan' : TOOLS[id].name;
        if (id === 'punch' || id === 'wrench') b.addEventListener('click', () => { S.dock = S.dock === 'wrench' ? 'punch' : 'wrench'; saveSoon(); this.refreshHUD(); });
        dockEl.appendChild(b);
      }
    }
    const carryEl = $('dock-carry');
    if (carryEl) {
      carryEl.innerHTML = '';
      const held = Object.entries(S.inv)[0];
      const b = el('button', held ? '' : '\u{00B7}');
      if (held) b.classList.add('on');
      if (held) { const ic = iconEl(held[0]); if (ic) b.appendChild(ic); b.title = ITEMS[held[0]].name; }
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
    if (target) target.classList.remove('hidden');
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
