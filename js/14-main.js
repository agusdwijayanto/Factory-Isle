// Boot: peta + muat simpan, lalu atlas, lalu loop game.
buildMap();
loadGame();

let centered = false;
function onResize() {
  fitCanvas();
  if (!centered) {
    S.cam.zoom = clampZoom(Math.min(1, window.innerWidth / 760));
    centerCamera(window.innerWidth, window.innerHeight);
    centered = true;
  }
}
window.addEventListener('resize', onResize);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  S.time += dt;
  S.beltT += dt;
  updatePlayer(dt);
  updateMachines(dt);
  updateConveyors(dt);
  updateRegrow(dt);
  autoSellerTick(dt);
  if (S.buffSpeed > 0) S.buffSpeed = Math.max(0, S.buffSpeed - dt);
  if (S.buffWork > 0) S.buffWork = Math.max(0, S.buffWork - dt);
  const buffEl = document.getElementById('buff');
  if (buffEl) {
    const parts = [];
    if (S.buffSpeed > 0) parts.push('<div class="buff-icon"><b>' + Math.ceil(S.buffSpeed) + '</b><span>\u{1F45F}</span></div>');
    if (S.buffWork > 0) parts.push('<div class="buff-icon"><b>' + Math.ceil(S.buffWork) + '</b><span>\u{1FA93}</span></div>');
    if (S.vip || adminOn()) parts.push('<div class="buff-icon"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="#ffd23f" d="M3 18h18l-2-9-5 4-2-7-2 7-5-4z"/></svg></div>');
    const GP_ICON = { gpMoney: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="9" fill="#ffd23f"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="800">$</text></svg>2x', gpSpeed: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="#7a4a21" d="M3 16c5 0 8-2 11-6l2 2c3 1 5 2 5 4H3z"/></svg>', gpWork: '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="#5b6670" d="M14 3l7 7-3 3-7-7zM11 8l5 5-8 8H3v-5z"/></svg>2x', gpMachine: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="4" fill="#5b6670"/><path stroke="#5b6670" stroke-width="3" d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/></svg>2x', gpWagon: '<svg viewBox="0 0 24 24" width="22" height="22"><rect x="3" y="7" width="15" height="8" fill="#a9744f"/><circle cx="7" cy="18" r="3" fill="#5b3a1e"/><circle cx="16" cy="18" r="3" fill="#5b3a1e"/></svg>2x' };
    for (const gp of GAMEPASSES) if (gpOn(gp.id)) parts.push('<div class="buff-icon"><span>' + GP_ICON[gp.id] + '</span></div>');
    const html = parts.join('');
    if (buffEl.innerHTML !== html) buffEl.innerHTML = html;
    buffEl.style.display = parts.length ? 'flex' : 'none';
  }
  S.floaters = S.floaters.filter((f) => S.time - f.born < 0.9);
  UI.tick(dt);
  render();
  requestAnimationFrame(frame);
}

Atlas.init().then(() => {
  onResize();
  UI.refreshHUD();
  UI.setHint(HINT_HOME);
  $('btn-sound').textContent = 'Suara: ' + (S.settings.sound ? 'Hidup' : 'Mati');
  $('btn-ruler').textContent = 'Koordinat: ' + (S.settings.ruler !== false ? 'Hidup' : 'Mati');
  requestAnimationFrame(frame);
  window.__ready = true;
});

window.addEventListener('pagehide', () => saveGame());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveGame();
});

// Kaitan untuk tes otomatis dan debug dari konsol.
window.GAME = S;
window.ATLAS = Atlas;
