// Panel Mayor: ekspansi lahan + Auto Seller. Pecahan 13-ui.js (v16).
Object.assign(UI, {
  // ---- Mayor: ekspansi lahan + Auto Seller ----
  openMayor() {
    this.renderMayor();
    this.openPanel('mayor-panel');
  },
  renderMayor() {
    const body = $('mayor-body');
    body.innerHTML = '';
    const tab = this.mayorTab || 'lahan';
    const tabRow = el('div', null, 'shop-tabs');
    [['lahan', 'Lahan'], ['gamepass', 'Gamepass']].forEach(([id, label]) => {
      const tb = el('button', label);
      if (tab === id) tb.className = 'on';
      tb.addEventListener('click', () => { this.mayorTab = id; this.renderMayor(); });
      tabRow.appendChild(tb);
    });
    body.appendChild(tabRow);
    body.appendChild(el('div', 'Perbesar lahanmu di sini. Auto Seller: 1) beli semua ekspansi dulu, 2) beli Auto Seller $5.000 di panel ini, 3) taruh bangunannya dari menu Storages di lahan, 4) barang masuk lewat conveyor langsung terjual tiap 5 detik.', 'mp-desc'));
    const m = S.maps.plot;
    body.appendChild(el('div', 'Lahan sekarang: ' + m.w + 'x' + m.h + ' petak.', 'mp-desc'));
    const list = el('div', null, 'mayor-list');
    if (tab === 'lahan' && !S.plotOwned) {
      const row = el('div', null, 'mayor-row');
      row.appendChild(el('span', 'Plot Lahan — lahan pertamamu ($25)'));
      const b = el('button', 'Beli Plot');
      b.disabled = !adminOn() && S.money < 25;
      b.addEventListener('click', () => {
        if (!adminOn()) S.money -= 25;
        S.plotOwned = true; saveSoon();
        SFX.play('success'); this.toast('Plot terbeli! Masuk lahan lewat Lembah Hijau.');
        this.renderMayor(); this.refreshHUD();
      });
      row.appendChild(b); list.appendChild(row);
    }
    if (tab === 'lahan') EXPANSIONS.forEach((ex, i) => {
      const done = i < S.expansion;
      const cost = expCost(S.saveSlot, i); // v36: biaya ekspansi naik per save
      const row = el('div', null, 'mayor-row');
      const _sp = el('span'); _sp.innerHTML = (done ? iconSvg('check', 18) + ' ' : '') + ex.name + ' — ' + ex.w + 'x' + ex.h + ' ($' + fmt(cost) + ')'; row.appendChild(_sp);
      const b = el('button', done ? 'Terbeli' : 'Beli');
      b.disabled = done || i !== S.expansion || (!adminOn() && S.money < cost);
      b.addEventListener('click', () => {
        if (buyExpansion()) {
          SFX.play('success');
          this.toast('Lahan membesar menjadi ' + ex.w + 'x' + ex.h + '!');
          this.renderMayor(); this.refreshHUD();
        }
      });
      row.appendChild(b);
      list.appendChild(row);
    });
    if (tab === 'lahan') { const row = el('div', null, 'mayor-row');
    const _as = el('span'); _as.innerHTML = (S.autoSeller ? iconSvg('check', 18) + ' ' : '') + 'Auto Seller — buka bangunan peti emas di menu Storages ($' + fmt(AUTO_SELLER_COST) + ')'; row.appendChild(_as);
    const b = el('button', S.autoSeller ? 'Aktif' : 'Beli');
    b.disabled = !canBuyAutoSeller();
    b.addEventListener('click', () => {
      if (buyAutoSeller()) {
        SFX.play('success');
        this.toast('Auto Seller aktif!');
        this.renderMayor(); this.refreshHUD();
      }
    });
    row.appendChild(b);
    list.appendChild(row); }
    if (tab === 'gamepass') { const vrow = el('div', null, 'mayor-row');
    const _vs = el('span'); _vs.innerHTML = (S.vip ? iconSvg('check', 18) + ' ' : '') + 'VIP — pajak jual turun 30% menjadi 15% ($' + fmt(VIP_COST) + ')'; vrow.appendChild(_vs);
    const vb = el('button', S.vip ? 'Aktif' : 'Beli');
    vb.disabled = S.vip || (!adminOn() && S.money < VIP_COST);
    vb.addEventListener('click', () => {
      if (!adminOn()) S.money -= VIP_COST;
      S.vip = true; saveSoon();
      SFX.play('success');
      this.toast('VIP aktif! Pajak jual 15%.');
      this.renderMayor(); this.refreshHUD();
    });
    vrow.appendChild(vb);
    list.appendChild(vrow); }
    if (tab === 'gamepass') GAMEPASSES.forEach((gp) => {
      const grow = el('div', null, 'mayor-row');
      const owned = S.gamepass && S.gamepass[gp.id];
      const _gs = el('span'); _gs.innerHTML = (owned ? iconSvg('check', 18) + ' ' : '') + gp.name + ' — gamepass permanen ($' + fmt(gp.cost) + ')'; grow.appendChild(_gs);
      const gb = el('button', owned ? 'Aktif' : 'Beli');
      gb.disabled = owned || (!adminOn() && S.money < gp.cost);
      gb.addEventListener('click', () => {
        if (!adminOn()) S.money -= gp.cost;
        S.gamepass = S.gamepass || {}; S.gamepass[gp.id] = true; saveSoon();
        SFX.play('success');
        this.toast(gp.name + ' aktif!');
        this.renderMayor(); this.refreshHUD();
      });
      grow.appendChild(gb);
      list.appendChild(grow);
    });
    body.appendChild(list);
    if (tab === 'lahan' && S.expansion < EXPANSIONS.length) {
      body.appendChild(el('div', 'Auto Seller terbuka sesudah semua ekspansi dibeli.', 'mp-desc'));
    }
  },
});
