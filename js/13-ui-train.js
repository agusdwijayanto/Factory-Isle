// Panel kereta: pilih tujuan, naik. Pecahan 13-ui.js (v16).
// Tata letak persis gambar referensi: gambar lokomotif kecil, daftar
// tujuan kartu mendatar (gambar kecil, nama, harga koin), tombol
// NAIK KERETA hijau besar di bawah.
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
    const art = document.createElement('img');
    art.src = 'assets/world-sprites/train.png';
    art.alt = '';
    art.className = 'train-art';
    art.draggable = false;
    body.appendChild(art);
    body.appendChild(el('div', 'Kereta di: ' + currentBlockName() + ' — angkutan cepat antar zona, jalan kaki tetap bisa lewat ujung map.', 'mp-desc'));
    // Stasiun cuma di Blok 1, 5, 9 — tujuan tampil nama blok.
    const TRAIN_BLOCK = { ice: 1, town: 5, harbor: 9 };
    const TRAIN_IMG = {
      ice: 'assets/world-sprites/snow.png',
      town: 'assets/world-sprites/shop_saloon.png',
      harbor: 'assets/world-sprites/ship.png',
    };
    const dests = ['ice', 'town', 'harbor'].filter((d) => d !== S.map);
    if (!dests.includes(this.trainDest)) this.trainDest = dests[0];
    for (const dest of dests) {
      const card = el('button', null, 'train-dest' + (this.trainDest === dest ? ' on' : ''));
      const img = document.createElement('img');
      img.src = TRAIN_IMG[dest];
      img.alt = '';
      img.draggable = false;
      card.appendChild(img);
      const info = el('span', null, 'dest-info');
      info.appendChild(el('span', BLOCKS[TRAIN_BLOCK[dest]].name, 'dest-name'));
      const pr = el('span', null, 'dest-price');
      pr.appendChild(el('span', null, 'coin-dot'));
      pr.appendChild(document.createTextNode('$10'));
      info.appendChild(pr);
      card.appendChild(info);
      card.addEventListener('click', () => { this.trainDest = dest; this.renderTrain(); });
      body.appendChild(card);
    }
    const ride = el('div', null, 'train-ride');
    const b = el('button', 'Naik Kereta', 'btn-big btn-green');
    b.addEventListener('click', () => this.rideTrain(this.trainDest));
    ride.appendChild(b);
    body.appendChild(ride);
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
