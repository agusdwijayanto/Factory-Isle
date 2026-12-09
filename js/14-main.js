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
    if (S.buffSpeed > 0) parts.push('<div class="buff-icon"><b>' + Math.ceil(S.buffSpeed) + '</b><span><svg viewBox="0 0 24 24" width="24" height="24"><path fill="#a9744f" stroke="#4a2a12" d="M3 17c4 0 7-1 9-4l2-3 3 3c2.4.6 4 1.6 4 4H3z"/><rect x="3" y="17" width="18" height="2.4" fill="#4a2a12"/></svg></span></div>');
    if (S.buffWork > 0) parts.push('<div class="buff-icon"><b>' + Math.ceil(S.buffWork) + '</b><span><svg viewBox="0 0 24 24" width="24" height="24"><path fill="#9a6238" stroke="#5b3a1e" d="M11 7l3 3-8 11H3l8-14z"/><path fill="#aeb9c2" stroke="#39424a" d="M13 2c4 1 7 4 8 8l-6 2-4-4z"/></svg></span></div>');
    if (S.vip || adminOn()) parts.push('<div class="buff-icon"><svg viewBox="0 0 24 24" width="22" height="22"><defs><linearGradient id="gcrown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset="1" stop-color="#d3a64b"/></linearGradient></defs><path fill="url(#gcrown)" stroke="#9a7422" d="M3 18h18l-2-9-5 4-2-7-2 7-5-4z"/><circle cx="7" cy="15" r="1.4" fill="#c0392b"/><circle cx="12" cy="15" r="1.4" fill="#3a6ea5"/><circle cx="17" cy="15" r="1.4" fill="#4fae6b"/></svg></div>');
    const GP_ICON = {
      gpMoney: '<svg viewBox="0 0 24 24" width="24" height="24"><defs><radialGradient id="gm" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffe98a"/><stop offset="1" stop-color="#d3a64b"/></radialGradient></defs><circle cx="12" cy="12" r="9" fill="url(#gm)" stroke="#9a7422"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#7a5510">$</text></svg>2x',
      gpSpeed: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="#a9744f" stroke="#4a2a12" d="M3 17c4 0 7-1 9-4l2-3 3 3c2.4.6 4 1.6 4 4H3z"/><rect x="3" y="17" width="18" height="2.4" fill="#4a2a12"/><path stroke="#f3e5c8" d="M12 11l2 2M14 9l2 2"/></svg>',
      gpWork: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="#9a6238" stroke="#5b3a1e" d="M11 7l3 3-8 11H3l8-14z"/><path fill="#aeb9c2" stroke="#39424a" d="M13 2c4 1 7 4 8 8l-6 2-4-4z"/></svg>2x',
      gpMachine: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="#8d99a4" stroke="#39424a" d="M10 2h4l.7 3.2 2.9-1.4 2.8 2.8-1.4 2.9L22 10.2v3.6l-3 1.5 1.4 2.9-2.8 2.8-2.9-1.4L14 22h-4l-.7-2.4L6.4 21 3.6 18.2 5 15.3 2 13.8v-3.6l3-1.5L3.6 5.8 6.4 3l2.9 1.4z"/><circle cx="12" cy="12" r="3.4" fill="#e8eef2" stroke="#39424a"/></svg>2x',
      gpWagon: '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="#f3e5c8" stroke="#7a4a21" d="M4 11c2-4 5-6 8-6s6 2 8 6l-2 4H6z"/><path stroke="#c9a35f" fill="none" d="M8 7c1 3 1 5 0 8M12 5v10M16 7c-1 3-1 5 0 8"/><rect x="4" y="14" width="16" height="3" fill="#9a6238"/><circle cx="8" cy="19" r="2.8" fill="#7a4a21"/><circle cx="16" cy="19" r="2.8" fill="#7a4a21"/></svg>2x',
    };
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
