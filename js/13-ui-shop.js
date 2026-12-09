// Panel toko: jual dan beli. Pecahan 13-ui.js (v16).
// Tata letak persis gambar referensi: kolom Cari barang di bawah judul,
// kartu barang kotak dua kolom (ikon besar, nama, harga koin), tombol
// JUAL merah dan BELI hijau besar berdampingan di bawah.
// v140: lima panel khusus ikut gambar Gemini Agus — Exchange, Pedagang
// Emas, Posko Hutan, Desert Village, Kapal Toko — masing-masing dengan
// gambar khas di atas kartu. Isi barang, harga, dan fungsi tetap data
// game asli (SHOPS), bukan nama/harga karangan di gambar.
Object.assign(UI, {
  // ---- Toko ----
  // Tiap toko beli dan jual barang beda dengan harga sendiri; harga yang
  // tidak dicantumkan berarti toko itu tidak melayani barang tersebut.
  openShop(shopId) {
    if (shopId === 'adminshop') {
      $('shop-title').textContent = 'ADMIN Jual/Beli';
      this.renderShop(shopId);
      this.openPanel('shop-panel');
      return;
    }
    shopId = shopId && SHOPS[shopId] ? shopId : 'exchange';
    $('shop-title').textContent = SHOPS[shopId].name;
    this.renderShop(shopId);
    this.openPanel('shop-panel');
  },
  // Satu kartu barang: ikon besar, nama, harga koin, tombol jumlah.
  shopCard(icon, name, price, own, btns, timerFrac) {
    const card = el('div', null, 'shop-card' + (icon ? '' : ' no-icon'));
    const ic = el('div', null, 'card-icon');
    if (icon) ic.appendChild(icon);
    card.appendChild(ic);
    card.appendChild(el('div', name, 'card-name'));
    const pr = el('div', null, 'card-price');
    pr.appendChild(el('span', null, 'coin-dot'));
    pr.appendChild(document.createTextNode('$' + fmt(price)));
    card.appendChild(pr);
    if (own !== null && own !== undefined) card.appendChild(el('div', own, 'card-own'));
    if (timerFrac !== null && timerFrac !== undefined) {
      // Bar hijau: penuh = kuota 5 harga normal, tidak penuh = harga
      // setengah sampai timer habis.
      const bar = el('div', null, 'timer-bar');
      const fill = el('div', null, 'timer-fill');
      fill.style.width = (timerFrac * 100) + '%';
      bar.appendChild(fill);
      card.appendChild(bar);
    }
    if (btns) card.appendChild(btns);
    return card;
  },
  // Kolom Cari barang: menyaring kartu yang tampil.
  shopSearch(body, query, onQuery) {
    const search = document.createElement('input');
    search.type = 'search';
    search.placeholder = 'Cari barang...';
    search.className = 'shop-search';
    search.value = query || '';
    const apply = () => {
      const q = search.value.toLowerCase();
      body.querySelectorAll('.shop-card').forEach((r) => {
        r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    };
    search.addEventListener('input', () => { onQuery(search.value); apply(); });
    body.appendChild(search);
    if (search.value) requestAnimationFrame(apply);
    return search;
  },
  // Gambar khas panel khusus (sprite game yang sudah ada, disusun
  // mengikuti gambar referensi): gerobak pedagang Exchange, emas
  // batangan Pedagang Emas, posko kayu + pinus Posko Hutan, rumah
  // gurun Desert Village, kapal layar Kapal Toko.
  shopHero(shopId) {
    const ART = {
      exchange: [['assets/world-sprites/wagon.png', 'hero-main'], ['assets/world-sprites/crate.png', 'hero-side']],
      gold: [['assets/item-icons/GoldIngot.png', 'hero-main'], ['assets/item-icons/GoldOre.png', 'hero-side']],
      posko: [['assets/world-sprites/treePine.png', 'hero-tree'], ['assets/world-sprites/shop.png', 'hero-main'], ['assets/world-sprites/treePine.png', 'hero-tree']],
      desert: [['assets/world-sprites/shop_desert.png', 'hero-main']],
      pirate: [['assets/world-sprites/ship.png', 'hero-main']],
    };
    if (!ART[shopId]) return null;
    const hero = el('div', null, 'shop-hero shop-hero--' + shopId);
    hero.setAttribute('aria-hidden', 'true');
    for (const [src, cls] of ART[shopId]) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.draggable = false;
      img.className = cls;
      hero.appendChild(img);
    }
    return hero;
  },
  // Tombol JUAL merah dan BELI hijau besar di bawah panel.
  shopBottom(body, shopId, tabs) {
    const bar = el('div', null, 'shop-bottom' + (tabs.length === 1 ? ' shop-bottom--single' : ''));
    for (const t of tabs) {
      const b = el('button', t.toUpperCase(), 'btn-big ' + (t === 'Jual' ? 'btn-red' : 'btn-green'));
      if (this.shopTab === t) b.classList.add('on');
      // Ganti tab Jual/Beli mulai dari atas lagi, supaya
      // kartu pertama tidak kepotong di bawah kolom cari.
      b.addEventListener('click', () => { this.shopTab = t; this.renderShop(shopId); $('shop-body').scrollTop = 0; });
      bar.appendChild(b);
    }
    body.appendChild(bar);
  },
  renderShop(shopId) {
    const body = $('shop-body');
    body.innerHTML = '';
    const shop = SHOPS[shopId];
    if (this.shopTimerInt) { clearInterval(this.shopTimerInt); this.shopTimerInt = null; }
    if (['exchange', 'harbor', 'desert', 'pirate'].includes(shopId)) {
      this.shopTimerInt = setInterval(() => {
        if ($('shop-panel').classList.contains('hidden')) { clearInterval(this.shopTimerInt); this.shopTimerInt = null; return; }
        // Jangan gambar ulang saat kolom cari sedang diketik.
        const s = body.querySelector('.shop-search');
        if (s && document.activeElement === s) return;
        this.renderShop(shopId);
      }, 1000);
    }
    if (shopId === 'adminshop') {
      // Panel admin: semua barang, harga papan, tanpa harus ke toko.
      const tabs = ['Jual', 'Beli'];
      if (!tabs.includes(this.shopTab)) this.shopTab = 'Jual';
      this.shopSearch(body, this.adminQuery, (v) => { this.adminQuery = v; });
      const grid = el('div', null, 'shop-grid');
      for (const id of Object.keys(ITEMS)) {
        const price = ITEMS[id].price || 10;
        const btns = el('span', null, 'shop-btns');
        for (const n of [1, 10, Infinity]) {
          const b = el('button', n === Infinity ? 'Semua' : String(n));
          if (this.shopTab === 'Jual' && !adminOn()) b.disabled = invCount(id) <= 0;
          b.addEventListener('click', () => {
            if (this.shopTab === 'Jual') {
              // Mode Admin nyala: jual unlimited walau tas kosong.
              const want = n === Infinity ? 100 : n;
              const got = adminOn() ? want : Math.min(want, invCount(id));
              if (got > 0) { if (!adminOn()) invAdd(id, -got); S.money += got * price; }
            } else {
              // Mode Admin nyala: beli unlimited, uang tidak berkurang.
              const want = n === Infinity ? 100 : n;
              const got = adminOn() ? want : Math.min(want, Math.floor(S.money / price));
              if (got > 0) { if (!adminOn()) S.money -= got * price; gainMany(id, got); }
            }
            SFX.play('coin');
            this.renderShop(shopId);
            this.refreshHUD();
            saveSoon();
          });
          btns.appendChild(b);
        }
        grid.appendChild(this.shopCard(iconEl(id, 56), ITEMS[id].name, price, 'di tas x' + invCount(id), btns));
      }
      body.appendChild(grid);
      this.shopBottom(body, shopId, tabs);
      return;
    }
    // Panel toko: SALOON makanan saja; Desert Village dan Kapal Toko
    // hanya JUAL (gambar referensi, dan datanya memang tidak menjual
    // barang ke pemain); toko lain Jual/Beli.
    const tabs = shopId === 'saloon' ? ['Makan']
      : (shopId === 'desert' || shopId === 'pirate') ? ['Jual']
      : ['Jual', 'Beli'];
    if (!tabs.includes(this.shopTab)) this.shopTab = tabs[0];
    // Gambar khas panel khusus di atas kolom cari / kartu barang.
    const hero = this.shopHero(shopId);
    if (hero) body.appendChild(hero);
    if (shopId !== 'saloon') {
      // Kolom Cari barang hanya di panel yang bergambar begitu:
      // Exchange, Desert Village, Kapal Toko (dan toko umum lain).
      // Pedagang Emas dan Posko Hutan langsung kartu barang.
      if (shopId !== 'gold' && shopId !== 'posko') {
        this.shopSearch(body, this.shopQuery, (v) => { this.shopQuery = v; });
      }
      if (this.shopTab === 'Jual' && (shopId === 'exchange' || shopId === 'harbor')) {
        const all = el('button', 'Jual Semua Isi Tas', 'shop-sellall');
        all.addEventListener('click', () => {
          let gain = 0;
          for (const id of Object.keys(S.inv)) gain += sellItemAt(shopId, id, Infinity);
          if (gain > 0) { SFX.play('coin'); this.toast('Terjual semua! +$' + fmt(gain)); }
          this.renderShop(shopId);
          this.refreshHUD();
        });
        body.appendChild(all);
      }
    }
    const grid = el('div', null, 'shop-grid');
    body.appendChild(grid);
    if (shopId === 'saloon') {
      for (const f of FOODS) {
        const btns = el('span', null, 'shop-btns');
        const b = el('button', 'Makan');
        b.addEventListener('click', () => {
          if (!adminOn() && S.money < f.price) { SFX.play('error'); this.toast('Uang tidak cukup.'); return; }
          if (!adminOn()) S.money -= f.price;
          if (f.speed) { S.buffSpeed = (S.buffSpeed || 0) + f.secs; S.buffSpeedMult = f.speed; }
          if (f.work) S.buffWork = (S.buffWork || 0) + f.secs;
          SFX.play('eat');
          this.toast(f.name + ' dimakan. ' + f.desc);
          this.renderShop(shopId);
          this.refreshHUD();
          saveSoon();
        });
        btns.appendChild(b);
        grid.appendChild(this.shopCard(null, f.name, f.price, f.desc, btns));
      }
      return;
    }
    // Tab Jual selalu tampil daftar yang dibeli toko, walau tas kosong.
    // Exchange dan Pelabuhan beli semua, daftarnya dari tas saja.
    const sellable = this.shopTab !== 'Jual' ? []
      : shop.sell === 'ALL'
        ? Object.keys(ITEMS).filter((id) => shopSellPrice(shopId, id) !== null)
        : Object.keys(shop.sell || {});
    if (this.shopTab === 'Jual' && !sellable.length) {
      grid.appendChild(el('div', 'Toko ini tidak membeli barang yang ada di tasmu.', 'mp-desc shop-note'));
    }
    for (const id of sellable) {
      const price = shopSellPrice(shopId, id);
      const st = sellTimerState(shopId, id);
      const btns = el('span', null, 'shop-btns');
      for (const n of [1, 10, Infinity]) {
        const b = el('button', n === Infinity ? 'Semua' : String(n));
        b.disabled = invCount(id) <= 0;
        b.addEventListener('click', () => {
          const gain = sellItemAt(shopId, id, n);
          if (gain > 0) {
            SFX.play('coin');
            const p = playerTile();
            addFloater(p.gx, p.gy, '+$' + fmt(gain), '#ffd75e');
            this.toast('Terjual! +$' + fmt(gain));
          } else {
            SFX.play('error');
          }
          this.renderShop(shopId);
          this.refreshHUD();
        });
        btns.appendChild(b);
      }
      grid.appendChild(this.shopCard(iconEl(id, 56), ITEMS[id].name, price,
        'di tas x' + invCount(id), btns, st ? st.frac : null));
    }
    const buyable = this.shopTab === 'Beli' && shop.buy ? Object.keys(shop.buy) : [];
    for (const id of buyable) {
      const price = shop.buy[id];
      const btns = el('span', null, 'shop-btns');
      for (const n of [1, 10]) {
        const b = el('button', String(n));
        b.addEventListener('click', () => {
          const bought = buyItem(shopId, id, n);
          if (bought > 0) {
            SFX.play('coin');
            this.toast('Terbeli ' + bought + ' ' + ITEMS[id].name + ' (-$' + fmt(adminOn() ? 0 : price * bought) + ')');
          } else {
            SFX.play('error');
            this.toast('Uang tidak cukup.');
          }
          this.renderShop(shopId);
          this.refreshHUD();
        });
        btns.appendChild(b);
      }
      grid.appendChild(this.shopCard(iconEl(id, 56), ITEMS[id].name, price,
        'di tas x' + invCount(id), btns));
    }
    // Tool Shop jual + upgrade perkakas (kapak, sekop, pickaxe).
    if (shopId === 'toolshop' && this.shopTab === 'Beli') {
      grid.appendChild(el('div', 'Perkakas (upgrade = tebang/gali/tambang lebih cepat, tanpa daya tahan):', 'mp-desc shop-note'));
      // Kunci Inggris tidak dijual/di-upgrade: levelnya tidak ada efek.
      for (const toolId of ['axe', 'shovel', 'pickaxe']) {
        const lvl = S.tools[toolId] || 0;
        const cost = toolNextCost(toolId);
        const btns = el('span', null, 'shop-btns');
        const b = el('button', cost === null ? 'Maks' : (lvl === 0 ? 'Beli' : 'Upgrade'));
        b.disabled = cost === null || (!adminOn() && S.money < cost);
        b.addEventListener('click', () => {
          if (buyTool(toolId)) {
            SFX.play('success');
            this.toast(TOOLS[toolId].name + ' sekarang ' + TOOL_LEVEL_NAMES[S.tools[toolId]] + '!');
          } else {
            SFX.play('error');
            this.toast('Uang tidak cukup.');
          }
          this.renderShop(shopId);
          this.refreshHUD();
        });
        btns.appendChild(b);
        grid.appendChild(this.shopCard(iconNode(toolId, 56), TOOLS[toolId].name,
          cost === null ? 0 : cost, TOOL_LEVEL_NAMES[lvl], btns));
      }
    }
    this.shopBottom(body, shopId, tabs);
  },
});
