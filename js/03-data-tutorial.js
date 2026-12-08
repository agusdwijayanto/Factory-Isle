// Tutorial dan teks resep.
// Pecahan 03-data.js (v16).
// Tutorial: satu sistem per langkah, bisa dilewati.
const TUT_INTRO = 'Mau belajar main dulu? Ikuti 8 langkah singkat, dari menebang pohon sampai membuat Motor.';
const TUTORIAL = [
  { text: 'Ketuk pohon di sekitar Kota Utama atau Belantara Sunyi buat nebang Log.', done: () => (S.stats.harvested.Log || 0) >= 1 },
  { text: 'Kumpulkan 5 Log.', done: () => (S.stats.harvested.Log || 0) >= 5 },
  { text: 'Masuk ke lahanmu lewat petak tanah di Lembah Hijau, timur Kota Utama.', done: () => S.map === 'plot' || [...S.machines.values()].length > 0 },
  { text: 'Buka BANGUN, riset Sawhorse $25 lalu taruh di rumput kosong lahan, bayar $25.', done: () => [...S.machines.values()].some((m) => m.id === 'sawhorse') },
  { text: 'Ketuk Sawhorse, pilih resep, masukkan Log. Berdiri di sebelahnya, Sawhorse manual.', done: () => (S.stats.crafted.Plank || 0) + (S.stats.crafted.Pillar || 0) >= 1 },
  { text: 'Keluar lewat tanah cokelat di bawah lahan ke Lembah Hijau, jual hasilmu ke Exchange pedagang keliling atau toko di Kota.', done: () => Object.keys(S.stats.sold).length >= 1 },
  { text: 'Riset Carpenter di menu Bangun ($50).', done: () => !!S.unlocked.carpenter },
  { text: 'Bebas: kembangkan pabrikmu. Target: buat 1 Motor.', done: () => (S.stats.crafted.Motor || 0) >= 1 },
];

function recipeText(r) {
  const ins = Object.entries(r.in).map(([id, n]) => n + ' ' + ITEMS[id].name).join(' + ');
  return ins + ' menjadi ' + r.n + ' ' + ITEMS[r.out].name + ' (' + r.secs + ' dtk)';
}
