// Panel Book: riwayat versi game (changelog dari CHANGELOG di
// 03-data-items.js, ringkasan ROADMAP.md). Pecahan 13-ui.js (v36).
Object.assign(UI, {
  // ---- Book ----
  openBook() {
    const body = $('book-body');
    body.innerHTML = '';
    const paper = el('div', null, 'paper book-paper');
    paper.appendChild(el('div', 'Riwayat versi Factory Isle.', 'mp-desc'));
    for (const [v, text] of CHANGELOG) {
      const entry = el('div', null, 'book-entry');
      entry.appendChild(el('div', v, 'book-ver'));
      entry.appendChild(el('p', text, 'book-text'));
      paper.appendChild(entry);
    }
    body.appendChild(paper);
    this.openPanel('book-panel');
  },
});
