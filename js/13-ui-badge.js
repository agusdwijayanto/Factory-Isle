// Panel badge: daftar pencapaian buka resep. Pecahan 13-ui.js (v35).
// Badge diberikan saat resep dibuka (research); research tetap jadi cara
// membuka, badge hanya penanda.
Object.assign(UI, {
  // ---- Badge ----
  openBadges() {
    const body = $('badge-body');
    body.innerHTML = '';
    const got = Object.keys(BADGES).filter((id) => S.badges[id]).length;
    body.appendChild(el('div', 'Badge didapat: ' + got + ' / ' + Object.keys(BADGES).length + '. Badge diberikan saat riset mesin dibuka. Housing terpakai ' + housingUsed() + ' / ' + housingMax() + ', patung menambah batas Housing.', 'mp-desc'));
    const grid = el('div', null, 'badge-grid');
    for (const [id, b] of Object.entries(BADGES)) {
      const card = el('div', null, 'badge-card' + (S.badges[id] ? ' got' : ' locked'));
      card.appendChild(iconNode('badge', 56));
      card.appendChild(el('div', b.name, 'badge-name'));
      card.appendChild(el('div', b.desc, 'badge-desc'));
      card.appendChild(el('span', S.badges[id] ? 'Didapat' : 'Belum', 'badge-pill'));
      grid.appendChild(card);
    }
    body.appendChild(grid);
    this.openPanel('badge-panel');
  },
});
