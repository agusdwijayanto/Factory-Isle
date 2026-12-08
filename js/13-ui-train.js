// Panel kereta: pilih tujuan, naik. Pecahan 13-ui.js (v16).
Object.assign(UI, {
  // ---- Kereta ----
  // Naik dari kereta; tujuan yang sedang dituju tidak ditawarkan.
  openTrain() {
    this.renderTrain();
    this.openPanel('train-panel');
  },
  renderTrain() {
    const body = $('train-body');
    body.innerHTML = '';
    body.appendChild(el('div', 'Kereta Trading Co. — angkutan cepat antar zona. Jalan kaki tetap bisa lewat ujung map.', 'mp-desc'));
    body.appendChild(el('div', 'Kereta di: ' + currentBlockName(), 'mp-desc'));
    // v56: stasiun cuma di Blok 1, 5, 9 — tujuan tampil nama blok.
    const TRAIN_BLOCK = { ice: 1, town: 5, harbor: 9 };
    for (const dest of ['ice', 'town', 'harbor']) {
      if (dest === S.map) continue;
      const row = el('div', null, 'mayor-row');
      row.appendChild(el('span', BLOCKS[TRAIN_BLOCK[dest]].name));
      const b = el('button', 'Naik $10');
      b.addEventListener('click', () => this.rideTrain(dest));
      row.appendChild(b);
      body.appendChild(row);
    }
  },
  rideTrain(dest) {
    if (!adminOn() && S.money < 10) { SFX.play('error'); this.toast('Uang tidak cukup buat naik kereta ($10).'); return; }
    if (!adminOn()) S.money -= 10;
    const [gx, gy] = TRAIN_SPAWN[dest];
    this.closeAll();
    switchMap(dest, { fx: gx + 0.5, fy: gy + 0.5 });
    SFX.play('train');
  },
});
