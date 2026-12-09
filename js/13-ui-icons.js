// Ikon UI dari lembar gambar Gemini pilihan Agus, dipotong per ikon ke
// assets/ui-icons/. Hanya dock, HUD, badge, Tool Shop, dan simbol
// tombol. Ikon barang dan menu Bangun tetap sprite atlas lama, menu
// burger tetap ikon lama. Ikon barang Gemini ada di assets/item-icons/.
const ALL_ICONS = {
  hand: 1, axe: 1, pickaxe: 1, shovel: 1, wrench: 1, badge: 1,
  buffSpeed: 1, buffWork: 1, vip: 1,
  gpMoney: 1, gpSpeed: 1, gpWork: 1, gpMachine: 1, gpWagon: 1,
  close: 1, rotate: 1, check: 1, play: 1, reset: 1, eject: 1,
  empty: 1, infinity: 1,
};
const ITEM_ICONS = { Barrel: 1, Bed: 1, Bench: 1, Brick: 1, BronzeCannon: 1, BronzeIngot: 1, CannonBarrel: 1, CannonMold: 1, Clay: 1, Coil: 1, CopperIngot: 1, CopperOre: 1, Cotton: 1, DrillHead: 1, Dye: 1, DyeCan: 1, DyeFlower: 1, DyedTextiles: 1, Engine: 1, Firelog: 1, Gear: 1, Glass: 1, GoldIngot: 1, GoldOre: 1, GoldPlate: 1, GrindingWheel: 1, IronBeam: 1, IronFrame: 1, IronIngot: 1, IronOre: 1, Log: 1, Motor: 1, Nails: 1, Piano: 1, Pillar: 1, Plank: 1, Rack: 1, RackAdv: 1, Sand: 1, SeedCotton: 1, SeedDye: 1, SeedOak: 1, SeedPalm: 1, SeedPine: 1, Stone: 1, Table: 1, Textiles: 1, TinCan: 1, TinOre: 1, TreeSeed: 1, Wheel: 1, Window: 1, WoodFrame: 1 };
const BUILD_ICONS = { advSaw: 1, autoSeller: 1, barrel: 1, blacksmith: 1, box: 1, carpenter: 1, container: 1, crafter: 1, crane: 1, drill: 1, elecSaw: 1, flowers: 1, harvester: 1, lantern: 1, mixer: 1, oven: 1, rack: 1, rackAdv: 1, sawhorse: 1, smelter: 1, splitter: 1, statueLiberty: 1, statueLion: 1, statueLumber: 1, statueMiner: 1, statueSmith: 1, textiles: 1, treeGen: 1, wallIron: 1, wallWood: 1 };
function iconSvg(name, size = 28) {
  if (!ALL_ICONS[name]) return '';
  return `<img src="assets/ui-icons/${name}.png?v=115" width="${size}" height="${size}" alt="" draggable="false">`;
}
function iconNode(name, size = 28) {
  const s = document.createElement('span');
  s.className = 'svg-icon';
  s.innerHTML = iconSvg(name, size);
  return s;
}
