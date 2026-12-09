// =============================================
//   FACTORY ISLE — js/13-ui.js (Fixed & Full)
//   =============================================

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.btn-x').forEach((b) => { b.innerHTML = iconSvg('close', 24); });
  const _pc = $('btn-place-cancel'); if (_pc) _pc.innerHTML = iconSvg('close', 34);
  const _pr = $('btn-rotate'); if (_pr) _pr.innerHTML = iconSvg('rotate', 34);
  const _po = $('btn-place-ok'); if (_po) _po.innerHTML = iconSvg('check', 34);
  const btnBuild = $('btn-build');
  if (btnBuild) {
    btnBuild.addEventListener('click', () => {
      const menu = $('build-menu');
      if (menu && menu.classList.contains('hidden')) UI.openBuild();
      else UI.closePanel('build-menu');
    });
  }

  const btnTas = $('btn-tas');
  if (btnTas) btnTas.addEventListener('click', () => UI.openTas());

  const btnRotate = $('btn-rotate');
  if (btnRotate) btnRotate.addEventListener('click', () => { S.placeDir = (S.placeDir + 1) % 4; });

  const btnCancel = $('btn-place-cancel');
  if (btnCancel) btnCancel.addEventListener('click', () => UI.cancelPlacing());

  const btnOk = $('btn-place-ok');
  if (btnOk) btnOk.addEventListener('click', () => confirmPlace());

  const btnBurger = $('btn-burger');
  if (btnBurger) {
    btnBurger.addEventListener('click', (e) => {
      e.stopPropagation();
      const m = $('burger-menu');
      if (!m) return;
      if (m.classList.contains('hidden')) {
        UI.openPanel('burger-menu');
      } else {
        UI.closePanel('burger-menu');
      }
    });
  }

  const btnTutSkip = $('btn-tut-skip');
  if (btnTutSkip) {
    btnTutSkip.addEventListener('click', () => {
      S.tutDone = true;
      S.tutStarted = true;
      const tutPanel = $('tut-panel');
      if (tutPanel) tutPanel.classList.add('hidden');
      UI.toast('Tutorial dilewati');
      saveSoon();
    });
  }

  // v55: tombol X di panel tutorial = lewati (sama seperti Lewati).
  const btnTutX = $('btn-tut-x');
  if (btnTutX && btnTutSkip) btnTutX.addEventListener('click', () => btnTutSkip.click());

  const btnTutNext = $('btn-tut-next');
  if (btnTutNext) {
    btnTutNext.addEventListener('click', () => {
      S.tutStarted = true;
      btnTutNext.classList.add('hidden');
      saveSoon();
    });
  }

  document.querySelectorAll('[data-close]').forEach((b) => {
    b.addEventListener('click', () => {
      const target = b.dataset.close;
      if (target === 'inspect-panel') UI.closeMachine();
      else if (target === 'storage-panel') UI.closeAll();
      else {
        const el = $(target);
        if (el) el.classList.add('hidden');
      }
    });
  });

  document.querySelectorAll('#burger-menu [data-act]').forEach((b) => {
    b.addEventListener('click', () => {
      const m = $('burger-menu');
      if (m) m.classList.add('hidden');
      const act = b.dataset.act;
      if (act === 'Pengaturan') { UI.syncSettings(); UI.openPanel('settings-panel'); }
      else if (act === 'Bantuan') UI.openPanel('help-panel');
      else if (act === 'Admin') UI.openPanel('admin-panel');
      // v68: wagon tidak lagi dari burger, cuma dari bangunan wagon di Kota.
      else if (act === 'Simpan') UI.openSave();
      else if (act === 'Badge') UI.openBadges();
      else if (act === 'Book') UI.openBook();
      else if (act === 'Peta') {
        const mm = $('minimap');
        mm.innerHTML = '';
        const TILE_IMG = {
          1: 'assets/world-sprites/mountain.png', 2: 'assets/world-sprites/treePine.png',
          3: 'assets/world-sprites/flowers.png', 4: 'assets/world-sprites/cotton.png',
          5: 'assets/world-sprites/shop_saloon.png', 6: 'assets/world-sprites/plotpad.png',
          7: 'assets/world-sprites/grass2.png', 8: 'assets/world-sprites/treeOak.png',
          9: 'assets/world-sprites/ship.png',
        };
        for (let i = 1; i <= 9; i++) {
          const c = document.createElement('div');
          c.className = 'map-tile' + (currentBlock() === i ? ' here' : '');
          const img = document.createElement('img');
          img.src = TILE_IMG[i];
          img.alt = '';
          img.draggable = false;
          c.appendChild(img);
          const label = document.createElement('span');
          label.textContent = BLOCKS[i].name;
          c.appendChild(label);
          if (adminOn()) {
            c.style.cursor = 'pointer';
            c.title = 'Teleport ke ' + BLOCKS[i].name;
            c.addEventListener('click', () => {
              UI.closePanel('map-panel');
              switchMap(BLOCKS[i].map);
            });
          }
          mm.appendChild(c);
        }
        UI.openPanel('map-panel');
      }
    });
  });

  const syncSwitch = (btn, on) => {
    if (!btn) return;
    const sw = btn.querySelector('.switch');
    if (sw) {
      sw.classList.toggle('on', !!on);
      const txt = sw.querySelector('.switch-txt');
      if (txt) txt.textContent = on ? 'ON' : 'OFF';
    }
  };
  UI.syncSettings = () => {
    syncSwitch($('btn-sound'), S.settings.sound);
    syncSwitch($('btn-ruler'), S.settings.ruler);
    const vol = S.settings.volume === undefined ? 1 : S.settings.volume;
    const slider = $('set-volume');
    if (slider) slider.value = Math.round(vol * 100);
    const val = $('set-volume-val');
    if (val) val.textContent = Math.round(vol * 100) + '%';
  };
  const btnSound = $('btn-sound');
  if (btnSound) {
    btnSound.addEventListener('click', () => {
      S.settings.sound = !S.settings.sound;
      UI.syncSettings();
      saveSoon();
    });
  }
  const btnRuler = $('btn-ruler');
  if (btnRuler) {
    btnRuler.addEventListener('click', () => {
      S.settings.ruler = !S.settings.ruler;
      UI.syncSettings();
      saveSoon();
    });
  }
  const volSlider = $('set-volume');
  if (volSlider) {
    volSlider.addEventListener('input', () => {
      S.settings.volume = Number(volSlider.value) / 100;
      const val = $('set-volume-val');
      if (val) val.textContent = volSlider.value + '%';
      saveSoon();
    });
  }

  const btnCenter = $('btn-center');
  if (btnCenter) {
    btnCenter.addEventListener('click', () => {
      const p = S.player;
      const c = isoPoint(p.fx, p.fy, { x: 0, y: 0, zoom: S.cam.zoom });
      S.cam.x = VW / 2 - c.x;
      S.cam.y = VH / 2 - c.y;
      UI.closePanel('settings-panel');
    });
}

  const btnZoomReset = $('btn-zoom-reset');
  if (btnZoomReset) {
    btnZoomReset.addEventListener('click', () => {
      S.cam.zoom = clampZoom(Math.min(1, window.innerWidth / 760));
      centerCamera(window.innerWidth, window.innerHeight);
      UI.closePanel('settings-panel');
    });
  }

  // v68: tombol Mode Admin disambungkan (dulu tidak ada handler, mati total).
  const adminToggle = $('admin-toggle');
  if (adminToggle) {
    adminToggle.addEventListener('click', () => {
      setAdminMode(!adminOn());
      UI.refreshHUD();
    });
  }

  document.querySelectorAll('#admin-panel [data-admin]').forEach((b) => {
    b.addEventListener('click', () => {
      const act = b.dataset.admin;
      if (act === 'money') {
        S.money += 1000;
        UI.toast('ADMIN: +$1.000');
      } else if (act === 'materials') {
        ['Log', 'IronOre', 'CopperOre', 'TinOre', 'Sand', 'Clay', 'Cotton'].forEach((id) => invAdd(id, 50));
        ['Plank', 'Pillar', 'Firelog', 'Brick', 'Glass', 'IronIngot', 'CopperIngot', 'BronzeIngot',
         'Coil', 'Gear', 'IronBeam', 'IronFrame', 'Nails', 'WoodFrame'].forEach((id) => invAdd(id, 20));
        UI.toast('ADMIN: material ditambah');
      } else if (act === 'unlock') {
        // Admin sudah bypass riset selama nyala; jangan kunci permanen ke save.
        UI.toast('ADMIN: semua resep terbuka selama Mode Admin nyala');
      } else if (act === 'finish') {
        finishAllInstant();
        UI.toast('ADMIN: crafting diselesaikan instan');
      } else if (act === 'shop') {
        UI.openShop('adminshop');
        return;
      } else if (act === 'reset') {
        if (window.confirm('Hapus simpan dan mulai dari awal?')) {
          resetSave();
          window.location.reload();
        }
        return;
      }
      if (typeof SFX !== 'undefined' && SFX.play) SFX.play('success');
      UI.refreshHUD();
      saveSoon();
    });
  });
});
