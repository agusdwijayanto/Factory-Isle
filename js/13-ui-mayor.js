// Panel Mayor: ekspansi lahan + Auto Seller. Pecahan 13-ui.js (v16).
Object.assign(UI, {
  // ---- Mayor: ekspansi lahan + Auto Seller ----
  openMayor() {
    this.renderMayor();
    this.openPanel('mayor-panel');
  },
  // Kartu mendatar Mayor ikut gambar: gambar kecil kiri, nama +
  // harga koin tengah, tombol Beli hijau kanan.
  mayorCard(iconSrc, title, sub, btn) {
    const row = el('div', null, 'mayor-card');
    const img = document.createElement('img');
    img.src = iconSrc;
    img.alt = '';
    img.draggable = false;
    img.className = 'mayor-thumb';
    row.appendChild(img);
    const info = el('span', null, 'mayor-info');
    info.appendChild(el('span', title, 'mayor-name'));
    const pr = el('span', null, 'mayor-price');
    pr.appendChild(el('span', null, 'coin-dot'));
    pr.appendChild(document.createTextNode(sub));
    info.appendChild(pr);
    row.appendChild(info);
    btn.classList.add('mayor-buy');
    row.appendChild(btn);
    return row;
  },
  renderMayor() {
    const body = $('mayor-body');
    body.innerHTML = '';
    const tab = this.mayorTab || 'lahan';
    const tabRow = el('div', null, 'shop-tabs');
    [['lahan', 'Lahan'], ['gamepass', 'Gamepass']].forEach(([id, label]) => {
      const tb = el('button', label);
      if (tab === id) tb.className = 'on';
      // Ganti tab Lahan/Gamepass mulai dari atas lagi,
      // teks atas tidak kepotong.
      tb.addEventListener('click', () => { this.mayorTab = id; this.renderMayor(); $('mayor-body').scrollTop = 0; });
      tabRow.appendChild(tb);
    });
    body.appendChild(tabRow);
    body.appendChild(el('div', 'Perbesar lahanmu di sini. Auto Seller: 1) beli semua ekspansi dulu, 2) beli Auto Seller $5.000 di panel ini, 3) taruh bangunannya dari menu Storages di lahan, 4) barang masuk lewat conveyor langsung terjual tiap 5 detik.', 'mp-desc'));
    const m = S.maps.plot;
    body.appendChild(el('div', 'Lahan sekarang: ' + m.w + 'x' + m.h + ' petak.', 'mp-desc'));
    const list = el('div', null, 'mayor-list');
    if (tab === 'lahan' && !S.plotOwned) {
      const b = el('button', 'Beli');
      b.disabled = !adminOn() && S.money < 25;
      b.addEventListener('click', () => {
        if (!adminOn()) S.money -= 25;
        S.plotOwned = true; saveSoon();
        SFX.play('success'); this.toast('Plot terbeli! Masuk lahan lewat Lembah Hijau.');
        this.renderMayor(); this.refreshHUD();
      });
      list.appendChild(this.mayorCard('assets/world-sprites/plotpad.png', 'Plot Lahan — lahan pertamamu', '$25', b));
    }
    if (tab === 'lahan') EXPANSIONS.forEach((ex, i) => {
      const done = i < S.expansion;
      const cost = expCost(S.saveSlot, i); // v36: biaya ekspansi naik per save
      const b = el('button', done ? 'Terbeli' : 'Beli');
      b.disabled = done || i !== S.expansion || (!adminOn() && S.money < cost);
      b.addEventListener('click', () => {
        if (buyExpansion()) {
          SFX.play('success');
          this.toast('Lahan membesar menjadi ' + ex.w + 'x' + ex.h + '!');
          this.renderMayor(); this.refreshHUD();
        }
      });
      list.appendChild(this.mayorCard('assets/world-sprites/grass1.png',
        (done ? '✓ ' : '') + ex.name + ' — ' + ex.w + 'x' + ex.h, '$' + fmt(cost), b));
    });
    if (tab === 'lahan') {
    const b = el('button', S.autoSeller ? 'Aktif' : 'Beli');
    b.disabled = !canBuyAutoSeller();
    b.addEventListener('click', () => {
      if (buyAutoSeller()) {
        SFX.play('success');
        this.toast('Auto Seller aktif!');
        this.renderMayor(); this.refreshHUD();
      }
    });
    list.appendChild(this.mayorCard('assets/world-sprites/autoSeller.png',
      (S.autoSeller ? '✓ ' : '') + 'Auto Seller — buka bangunan peti emas di menu Storages', '$' + fmt(AUTO_SELLER_COST), b)); }
    if (tab === 'gamepass') {
    const vb = el('button', S.vip ? 'Aktif' : 'Beli');
    vb.disabled = S.vip || (!adminOn() && S.money < VIP_COST);
    vb.addEventListener('click', () => {
      if (!adminOn()) S.money -= VIP_COST;
      S.vip = true; saveSoon();
      SFX.play('success');
      this.toast('VIP aktif! Pajak jual 15%.');
      this.renderMayor(); this.refreshHUD();
    });
    list.appendChild(this.mayorCard('assets/ui-icons/vip.png',
      (S.vip ? '✓ ' : '') + 'VIP — pajak jual turun 30% menjadi 15%', '$' + fmt(VIP_COST), vb)); }
    if (tab === 'gamepass') GAMEPASSES.forEach((gp) => {
      const owned = S.gamepass && S.gamepass[gp.id];
      const gb = el('button', owned ? 'Aktif' : 'Beli');
      gb.disabled = owned || (!adminOn() && S.money < gp.cost);
      gb.addEventListener('click', () => {
        if (!adminOn()) S.money -= gp.cost;
        S.gamepass = S.gamepass || {}; S.gamepass[gp.id] = true; saveSoon();
        SFX.play('success');
        this.toast(gp.name + ' aktif!');
        this.renderMayor(); this.refreshHUD();
      });
      list.appendChild(this.mayorCard('assets/ui-icons/' + gp.id + '.png',
        (owned ? '✓ ' : '') + gp.name + ' — gamepass permanen', '$' + fmt(gp.cost), gb));
    });
    body.appendChild(list);
    if (tab === 'lahan' && S.expansion < EXPANSIONS.length) {
      body.appendChild(el('div', 'Auto Seller terbuka sesudah semua ekspansi dibeli.', 'mp-desc'));
    }
  },
});
