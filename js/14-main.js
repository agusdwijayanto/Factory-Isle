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
    if (S.buffSpeed > 0) parts.push('<div class="buff-icon"><b>' + Math.ceil(S.buffSpeed) + '</b><span>' + iconSvg('buffSpeed', 42) + '</span></div>');
    if (S.buffWork > 0) parts.push('<div class="buff-icon"><b>' + Math.ceil(S.buffWork) + '</b><span>' + iconSvg('buffWork', 42) + '</span></div>');
    if (S.vip || adminOn()) parts.push('<div class="buff-icon"><span>' + iconSvg('vip', 42) + '</span></div>');
    const GP_ICON = { gpMoney: iconSvg('gpMoney', 42), gpSpeed: iconSvg('gpSpeed', 42), gpWork: iconSvg('gpWork', 42), gpMachine: iconSvg('gpMachine', 42), gpWagon: iconSvg('gpWagon', 42) };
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
