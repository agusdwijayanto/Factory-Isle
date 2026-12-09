// Panel storage. Pecahan 13-ui.js (v16).
Object.assign(UI, {
  // ---- Storage ----
  openStorage(gx, gy) {
    inspectKey = key(gx, gy);
    S.selected = inspectKey;
    this.renderStorage();
    this.openPanel('storage-panel');
  },
  renderStorage() {
    const st = S.storages.get(inspectKey);
    if (!st) return this.closeAll();
    $('storage-name').textContent = { box: 'Wooden Box', container: 'Container', rack: 'Storage Rack', barrel: 'Storage Barrel', rackAdv: 'Storage Rack Advanced', autoSeller: 'Auto Seller' }[st.id] || 'Storage';
    const body = $('storage-body');
    body.innerHTML = '';
    body.appendChild(el('div', 'Kapasitas: ' + bufferTotal(st.items) + ' / ' + STORAGE_CAP[st.id], 'cap-line'));
    const grid = el('div', null, 'slot-grid');
    const entries = Object.entries(st.items);
    if (!entries.length) grid.appendChild(el('div', 'Kosong', 'slot-card slot-empty'));
    entries.forEach(([id, n]) => {
      const card = el('div', null, 'slot-card');
      const ic = el('div', null, 'slot-icon');
      const icon = iconEl(id, 52);
      if (icon) ic.appendChild(icon);
      card.appendChild(ic);
      card.appendChild(el('div', 'x' + n, 'slot-count'));
      card.appendChild(el('div', ITEMS[id].name, 'slot-label'));
      grid.appendChild(card);
    });
    body.appendChild(grid);
    body.appendChild(this.actionRow([
      ['Simpan semua bawaan', () => {
        for (const [id, n] of Object.entries(S.inv)) {
          const room = STORAGE_CAP[st.id] - bufferTotal(st.items);
          const move = Math.min(n, room);
          if (move <= 0) break;
          invAdd(id, -move);
          st.items[id] = (st.items[id] || 0) + move;
        }
        this.renderStorage(); this.refreshHUD(); saveSoon();
      }],
      ['Ambil semua', () => {
        for (const [id, n] of Object.entries(st.items)) gainMany(id, n);
        st.items = {};
        this.renderStorage(); this.refreshHUD(); saveSoon();
      }],
      ['Hapus', () => {
        for (const [id, n] of Object.entries(st.items)) gainMany(id, n);
        S.storages.delete(inspectKey);
        this.closeAll(); this.refreshHUD(); saveSoon();
      }],
    ]));
  },
});
