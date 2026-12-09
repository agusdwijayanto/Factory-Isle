// Menu bangun: tab, daftar item, pilih item, batal taruh.
// Pecahan 13-ui.js (v16).
Object.assign(UI, {
  // ---- Menu bangun ----
  openBuild() {
    this.openPanel('build-menu');
    const search = $('build-search');
    if (search && !search.dataset.bound) {
      search.dataset.bound = '1';
      search.addEventListener('input', () => { this.buildQuery = search.value; this.renderBuildItems(); $('build-items').scrollTop = 0; });
    }
    this.renderBuildTabs();
    this.renderBuildItems();
  },
  renderBuildTabs() {
    $('build-tabs').innerHTML = '';
    for (const c of CATEGORIES) {
      const b = el('button', c.name);
      if (c.id === buildTab) b.className = 'on';
      b.addEventListener('click', () => { buildTab = c.id; this.renderBuildTabs(); this.renderBuildItems(); $('build-items').scrollTop = 0; });
      $('build-tabs').appendChild(b);
    }
  },
  renderBuildItems() {
    const box = $('build-items');
    box.innerHTML = '';
    // v35: pemakaian housing selalu terlihat di atas daftar.
    const h = el('div', 'Housing: ' + housingUsed() + ' / ' + housingMax(), 'mp-desc build-note');
    box.appendChild(h);
    const cat = CATEGORIES.find((c) => c.id === buildTab);
    // Kolom Cari bangunan menyaring semua kategori, bukan cuma tab aktif.
    const q = (this.buildQuery || '').trim().toLowerCase();
    const items = q
      ? CATEGORIES.flatMap((c) => c.items).filter((it) => it.name.toLowerCase().includes(q))
      : cat.items;
    if (q && !items.length) box.appendChild(el('div', 'Tidak ada bangunan bernama "' + this.buildQuery.trim() + '".', 'mp-desc build-note'));
    for (const item of items) {
      const b = el('button', null, 'build-item');
      b.appendChild(this.buildIcon(item));
      const label = el('span');
      label.appendChild(document.createTextNode(item.name));
      const sub = el('small');
      const locked = (item.kind === 'machine' && !S.unlocked[item.id] && !adminOn())
        || (item.id === 'autoSeller' && !S.autoSeller);
      // v35: patung cuma satu tiap jenis; kalau sudah ditaruh, terkunci.
      const statuePlaced = item.kind === 'statue' && [...S.decor.values()].some((d) => d.id === item.id);
      const housing = item.kind === 'statue' ? '' : ' · Housing ' + housingCostOf({ kind: item.kind, id: item.id });
      sub.textContent = locked && item.id === 'autoSeller' ? 'Terkunci: beli di Mayor sesudah semua ekspansi'
        : locked ? 'Terkunci: riset ' + researchCostText(item.id)
        : statuePlaced ? 'Sudah ditaruh'
        // v36: Storage Rack Advanced ditempatkan dari item di tas (dibuat
        // di Construction Crafter), bukan dibeli dengan uang.
        : item.id === 'rackAdv' ? (invCount('RackAdv') > 0 ? 'Taruh (' + invCount('RackAdv') + ' di tas)' : 'Buat di Construction Crafter') + housing
        : item.sub + (BUILD_COST[item.id] !== undefined && !item.sub.includes('$') ? ' · $' + fmt(BUILD_COST[item.id]) : '') + housing;
      label.appendChild(sub);
      b.appendChild(label);
      if (locked || statuePlaced) b.classList.add('locked');
      if (!locked && BUILD_COST[item.id] > S.money && !adminOn()) sub.style.color = '#c0392b';
      b.addEventListener('click', () => this.pickBuildItem(item, locked || statuePlaced));
      box.appendChild(b);
    }
  },
  // Ikon menu = gambar sprite yang sama dengan yang tertempel di lahan
  // (Atlas.iconCanvas memotong sel atlas). Atlas belum siap = jatuh ke
  // kotak warna lama, supaya menu tetap kebuka.
  buildIcon(item) {
    if (typeof BUILD_ICONS !== 'undefined' && BUILD_ICONS[item.id]) {
      const s = document.createElement('span');
      s.className = 'svg-icon';
      s.innerHTML = `<img src="assets/build-icons/${item.id}.png?v=116" width="44" height="44" alt="" draggable="false">`;
      return s;
    }
    try {
      if (typeof Atlas !== 'undefined' && Atlas.canvas) {
        const c = Atlas.iconCanvas(item.id, 44);
        if (c) return c; // null = sel belum ada, jatuh ke kotak warna
      }
    } catch (_) { /* jatuh ke kotak warna */ }
    const sw = el('span', null, 'sw');
    sw.style.background = item.color;
    return sw;
  },
  pickBuildItem(item, locked) {
    if (locked) {
      // Patung yang sudah ditaruh bukan riset: cukup beri tahu.
      if (item.id === 'autoSeller') {
        SFX.play('error');
        this.toast('Auto Seller terkunci. Beli dulu di Mayor sesudah semua ekspansi lahan.');
        return;
      }
      if (item.kind === 'statue') {
        SFX.play('error');
        this.toast(STATUES[item.id].name + ' sudah ditaruh (satu tiap jenis).');
        return;
      }
      if (doResearch(item.id)) {
        SFX.play('success');
        this.toast(MACHINES[item.id].name + ' terbuka!');
        this.renderBuildItems();
        this.refreshHUD();
      } else {
        SFX.play('error');
        this.toast('Belum cukup untuk riset ' + MACHINES[item.id].name);
      }
      return;
    }
    if (S.map !== 'plot') {
      SFX.play('error');
      this.toast('Bangun hanya di lahanmu. Masuk lewat jembatan di utara kota.');
      return;
    }
    // v36: Storage Rack Advanced butuh item di tas (kecuali Mode Admin).
    if (item.id === 'rackAdv' && !adminOn() && invCount('RackAdv') <= 0) {
      SFX.play('error');
      this.toast('Buat dulu di Construction Crafter (1 Engine + 1 Rack + 4 Barrel).');
      return;
    }
    S.placing = { kind: item.kind, id: item.id };
    S.placeDir = 0;
    S.placeSpot = null;
    this.closePanel('build-menu');
    $('btn-rotate').classList.remove('hidden');
    $('btn-place-cancel').classList.remove('hidden');
    $('btn-place-ok').classList.remove('hidden');
    this.setHint('Ketuk petak rumput kosong untuk bayangan ' + item.name + '. Centang menaruh, X batal, tombol putar.');
  },
  cancelPlacing() {
    S.placing = null;
    S.placeSpot = null;
    $('btn-rotate').classList.add('hidden');
    $('btn-place-cancel').classList.add('hidden');
    $('btn-place-ok').classList.add('hidden');
    this.setHint(HINT_HOME);
  },
});
