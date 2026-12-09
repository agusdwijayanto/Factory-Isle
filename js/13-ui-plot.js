// Menu plot: Wagon Shop. Save dipisah ke save-panel. v54.
// v140: panel Wagon Shop ikut gambar Gemini Agus — gambar wagon besar,
// kartu wagon mendatar (gambar kecil, nama, harga asli game, tombol
// BELI hijau), teks guna wagon di bawahnya. Kalau wagon sudah punya,
// kapasitas, slot muatan, naik tingkat, kuda, dan respawn tetap ada.
let plotResetSlot = 0;

Object.assign(UI, {
  openPlot() {
    this.renderPlot();
    this.openPanel('plot-panel');
  },

  renderPlot() {
    const body = $('plot-body');
    body.innerHTML = '';

    // Gambar wagon besar di atas, seperti gambar referensi.
    const art = document.createElement('img');
    art.src = 'assets/world-sprites/wagon.png';
    art.alt = '';
    art.draggable = false;
    art.className = 'wagon-hero';
    body.appendChild(art);
    if (S.wagon) {
      body.appendChild(el('div',
        'Kapasitas Muatan: ' + wagonItemsTotal() + ' / ' + wagonCap(), 'cap-line'));
      // Slot muatan kotak-kotak: isi peti wagon, sisanya kotak putus-putus.
      const slots = el('div', null, 'slot-grid wagon-slots');
      const wEntries = Object.entries(S.wagon.items);
      wEntries.forEach(([id, n]) => {
        const card = el('div', null, 'slot-card');
        const ic = el('div', null, 'slot-icon');
        const icon = iconEl(id, 52);
        if (icon) ic.appendChild(icon);
        card.appendChild(ic);
        card.appendChild(el('div', 'x' + n, 'slot-count'));
        card.appendChild(el('div', ITEMS[id].name, 'slot-label'));
        slots.appendChild(card);
      });
      for (let i = wEntries.length; i < 6; i++) slots.appendChild(el('div', null, 'slot-card slot-dashed'));
      body.appendChild(slots);
    }

    if (!S.wagon) {
      // Kartu wagon mendatar: gambar kecil, nama, harga asli game
      // (WAGON_BUY_COST, bukan harga karangan gambar), tombol BELI hijau.
      const row = el('div', null, 'wagon-card');
      const thumb = document.createElement('img');
      thumb.src = 'assets/world-sprites/wagon.png';
      thumb.alt = '';
      thumb.draggable = false;
      thumb.className = 'wagon-thumb';
      row.appendChild(thumb);
      const info = el('div', null, 'wagon-info');
      info.appendChild(el('div', 'Wagon Pengangkut', 'wagon-name'));
      const price = el('div', null, 'wagon-price');
      price.appendChild(el('span', null, 'coin-dot'));
      price.appendChild(document.createTextNode('$' + fmt(WAGON_BUY_COST)));
      info.appendChild(price);
      info.appendChild(el('div', 'Peti ' + WAGON_LEVELS[0].cap + ' barang', 'wagon-sub'));
      row.appendChild(info);
      const b = el('button', 'Beli', 'btn-big btn-green wagon-buy');
      b.disabled = !adminOn() && S.money < WAGON_BUY_COST;
      b.addEventListener('click', () => {
        if (buyWagon()) { SFX.play('success'); this.toast('Wagon dibeli! Ketuk untuk naik.'); }
        else { SFX.play('error'); this.toast('Uang tidak cukup.'); }
        this.renderPlot(); this.refreshHUD();
      });
      row.appendChild(b);
      body.appendChild(row);
      body.appendChild(el('p',
        'Gunakan Wagon untuk mengangkut barang di petinya dan berjalan lebih cepat.',
        'wagon-desc'));
    } else {
      const w = S.wagon;
      body.appendChild(el('div',
        'Wagon lv' + w.level + ' — peti ' + wagonItemsTotal() + '/' + wagonCap() +
        ', kuda: ' + w.horses + (w.riding ? ' (ditunggangi)' : ''),
        'wagon-desc'
      ));

      // Naik tingkat
      const nextCap = w.level < WAGON_LEVELS.length ? WAGON_LEVELS[w.level] : null;
      const r1 = el('div', null, 'wagon-card wagon-card--row');
      r1.appendChild(el('span', nextCap ? 'Naik tingkat — peti ' + nextCap.cap + ' ($' + fmt(nextCap.cost) + ')' : 'Tingkat wagon maks.', 'wagon-name'));
      const bUp = el('button', 'Naik Tingkat');
      bUp.className = 'btn-big btn-green wagon-buy';
      bUp.disabled = !nextCap || (!adminOn() && S.money < nextCap.cost);
      bUp.addEventListener('click', () => {
        if (upgradeWagon()) { SFX.play('success'); this.toast('Wagon naik tingkat! Peti ' + wagonCap() + '.'); }
        else { SFX.play('error'); this.toast('Uang tidak cukup.'); }
        this.renderPlot(); this.refreshHUD();
      });
      r1.appendChild(bUp);
      body.appendChild(r1);

      // Kuda
      const horseCost = w.horses < 2 ? WAGON_HORSE_COST[w.horses] : null;
      const r2 = el('div', null, 'wagon-card wagon-card--row');
      r2.appendChild(el('span',
        horseCost ? (w.horses === 0 ? 'Speed+ 1 kuda' : 'Speed++ 2 kuda') + ' ($' + fmt(horseCost) + ')' : 'Kuda maks (2).',
        'wagon-name'
      ));
      const bHorse = el('button', 'Beli Kuda');
      bHorse.className = 'btn-big btn-orange wagon-buy';
      bHorse.disabled = !horseCost || (!adminOn() && S.money < horseCost);
      bHorse.addEventListener('click', () => {
        if (buyHorse()) { SFX.play('success'); this.toast('Kuda ditambah!'); }
        else { SFX.play('error'); this.toast('Uang tidak cukup.'); }
        this.renderPlot(); this.refreshHUD();
      });
      r2.appendChild(bHorse);
      body.appendChild(r2);

      // Respawn
      const r3 = el('div', null, 'wagon-card wagon-card--row');
      r3.appendChild(el('span', 'Respawn wagon ($' + fmt(WAGON_RESPAWN_COST) + ')', 'wagon-name'));
      const bRe = el('button', 'Respawn');
      bRe.className = 'btn-big btn-gray wagon-buy';
      bRe.disabled = !adminOn() && S.money < WAGON_RESPAWN_COST;
      bRe.addEventListener('click', () => {
        if (respawnWagon()) { SFX.play('success'); this.toast('Wagon kembali ke samping bangunan wagon.'); }
        else { SFX.play('error'); this.toast('Uang tidak cukup.'); }
        this.renderPlot(); this.refreshHUD();
      });
      r3.appendChild(bRe);
      body.appendChild(r3);
    }
  },

  openSave() {
    plotResetSlot = 0;
    this.renderSave();
    this.openPanel('save-panel');
  },

  renderSave() {
    const body = $('save-body');
    body.innerHTML = '';

    body.appendChild(el('div',
      'Pilih slot save. Muat = pindah ke slot itu. Lepas = simpan lalu keluar. Reset = hapus sebagian isi.',
      'mp-desc'
    ));
    if (S.saveSlot) {
      const _sa = el('div', null, 'mp-desc mp-desc--active'); _sa.innerHTML = iconSvg('play', 18) + ' Slot aktif: ' + S.saveSlot; body.appendChild(_sa);
    }

    // Ikon disket slot save (gambar sendiri, gaya panel referensi).
    const FLOPPY = '<svg viewBox="0 0 24 24" width="40" height="40"><path fill="#5b7a99" stroke="#33475c" stroke-width="1.2" d="M4 3h13l3 3v15H4z"/><rect x="7" y="3" width="9" height="7" fill="#dfe9f2" stroke="#33475c"/><rect x="13" y="4" width="2" height="5" fill="#5b7a99"/><rect x="7" y="13" width="10" height="8" fill="#f3e5c8" stroke="#33475c"/><rect x="9" y="15" width="6" height="1.6" fill="#8a6d3b"/><rect x="9" y="18" width="6" height="1.6" fill="#8a6d3b"/></svg>';
    for (let n = 1; n <= 4; n++) {
      const info    = slotInfo(n);
      const locked  = !info && n > 1 && !slotUnlocked(n);
      const isActive = n === S.saveSlot;

      const card = el('div', null, 'save-slot' + (isActive ? ' save-slot--active' : '') + (!info ? ' empty' : ''));
      const main = el('div', null, 'save-main');
      const floppy = el('span', null, 'save-floppy');
      floppy.innerHTML = FLOPPY;
      main.appendChild(floppy);
      const infoBox = el('div', null, 'save-info');

      if (!info && !locked) {
        infoBox.appendChild(el('span', 'Slot ' + n + ': [Kosong]', 'slot-name'));
        infoBox.appendChild(el('span', 'Belum ada data', 'slot-time'));
      } else if (locked) {
        infoBox.appendChild(el('span', 'Slot ' + n + ': Terkunci', 'slot-name'));
        infoBox.appendChild(el('span', '$' + fmt(SLOT_UNLOCK_COST[n]) + ' untuk buka', 'slot-time'));
      } else {
        const _sn = el('span', null, 'slot-name'); _sn.innerHTML = 'Slot ' + n + (isActive ? ' ' + iconSvg('play', 16) + ' aktif' : '');
        infoBox.appendChild(_sn);
        const ts = info.savedAt ? new Date(info.savedAt) : null;
        const timeStr = ts
          ? ts.toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' })
            + ' ' + ts.toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' })
          : 'Waktu tidak diketahui';
        infoBox.appendChild(el('span', timeStr + ' · $' + fmt(info.money) + ' · ' + info.w + '×' + info.h + ' · Ekspansi ' + info.expansion, 'slot-time'));
      }
      main.appendChild(infoBox);

      // Tombol kanan bertumpuk ikut gambar: Simpan hijau, Muat oranye.
      const btns = el('div', null, 'save-btns');
      const bSave = el('button', 'Simpan', 'btn-save');
      bSave.disabled = !isActive;
      bSave.addEventListener('click', () => {
        saveGame();
        SFX.play('success');
        this.toast('Slot ' + n + ' tersimpan.');
        this.renderSave();
      });
      btns.appendChild(bSave);

      const bLoad = el('button', locked ? 'Buka ($' + fmt(SLOT_UNLOCK_COST[n]) + ')' : 'Muat', 'btn-load');
      bLoad.disabled = isActive;
      bLoad.addEventListener('click', () => {
        const r = loadSlot(n);
        if (r === 'locked') {
          SFX.play('error');
          this.toast('Uang tidak cukup untuk buka Slot ' + n + ' ($' + fmt(SLOT_UNLOCK_COST[n]) + ').');
        } else {
          SFX.play('success');
          this.toast(r === 'fresh' ? 'Slot ' + n + ' baru dibuat.' : 'Slot ' + n + ' dimuat.');
        }
        this.renderSave(); this.refreshHUD();
      });
      btns.appendChild(bLoad);
      main.appendChild(btns);
      card.appendChild(main);

      const sub = el('div', null, 'slot-actions save-sub');
      const bReset = el('button'); bReset.innerHTML = iconSvg('reset', 16) + ' Reset';
      bReset.className = 'btn-secondary';
      bReset.disabled = !info;
      bReset.addEventListener('click', () => {
        plotResetSlot = plotResetSlot === n ? 0 : n;
        this.renderSave();
      });
      sub.appendChild(bReset);
      if (isActive) {
        const bOut = el('button'); bOut.innerHTML = iconSvg('eject', 16) + ' Lepas';
        bOut.className = 'btn-secondary';
        bOut.addEventListener('click', () => {
          unloadSlot();
          SFX.play('place');
          this.toast('Save dilepas. Muat slot lain untuk main lagi.');
          this.renderSave(); this.refreshHUD();
        });
        sub.appendChild(bOut);
      }
      card.appendChild(sub);
      body.appendChild(card);

      if (plotResetSlot === n) {
        const rr = el('div', null, 'save-slot save-slot--reset');
        rr.appendChild(el('span', 'Reset slot ' + n + ' — pilih bagian:', 'slot-name'));
        const rb = el('div', null, 'slot-actions');
        for (const [part, label] of [['items',' Barang'], ['buildings',' Bangunan'], ['upgrades',' Upgrade lahan']]) {
          const b = el('button', label);
          b.className = 'btn-danger';
          b.addEventListener('click', () => {
            if (resetSlotPart(n, part)) {
              SFX.play('success');
              this.toast('Slot ' + n + ' direset: ' + label + '.');
            } else {
              SFX.play('error');
              this.toast('Reset gagal.');
            }
            plotResetSlot = 0;
            this.renderSave(); this.refreshHUD();
          });
          rb.appendChild(b);
        }
        rr.appendChild(rb);
        body.appendChild(rr);
      }
    }
  },
});
