// cards.js — the 36-card abacus deck: 4 suits, values 1-9, bead costs, suit powers.
export const SUITS = [
  { id: 'coin', glyph: '◆', name: 'Coin', color: '#f5b921', dark: '#7a5200', power: '+2 beads', beats: 'key' },
  { id: 'key', glyph: '▲', name: 'Key', color: '#19c2a6', dark: '#065f52', power: 'Rival discards', beats: 'bell' },
  { id: 'bell', glyph: '●', name: 'Bell', color: '#b07fe8', dark: '#4b2a7a', power: 'Heal 3 life', beats: 'wave' },
  { id: 'wave', glyph: '≋', name: 'Wave', color: '#3d9be9', dark: '#144a75', power: 'Draw a card', beats: 'coin' },
];
export const suitById = (id) => SUITS.find((s) => s.id === id);
const RANK_NAMES = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const EPITHETS = {
  coin: ['Penny', 'Tithe', 'Ledger', 'Mint', 'Vault', 'Crown', 'Hoard', 'Sovereign', 'Golden Abacus'],
  key: ['Latch', 'Wicket', 'Turnkey', 'Vaultkey', 'Cipher', 'Gatehouse', 'Masterkey', 'Sealbreaker', 'First Key'],
  bell: ['Chime', 'Vesper', 'Toll', 'Carillon', 'Belfry', 'Anthem', 'Peal', 'Cathedral', 'Last Bell'],
  wave: ['Ripple', 'Undertow', 'Breakwater', 'Current', 'Maelstrom', 'Tidegate', 'Deepwater', 'Tsunami', 'Ninth Wave'],
};
export function makeCard(suitId, value) {
  const suit = suitById(suitId);
  return {
    id: suitId + '-' + value,
    suit: suitId,
    glyph: suit.glyph,
    value,
    cost: Math.ceil(value / 3),
    name: EPITHETS[suitId][value - 1],
    rankName: RANK_NAMES[value - 1] + ' of ' + suit.name + 's',
    power: suit.power,
  };
}
export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) for (let v = 1; v <= 9; v++) deck.push(makeCard(suit.id, v));
  return deck;
}
export function suitAdvantage(attackerSuit, defenderSuit) {
  if (suitById(attackerSuit).beats === defenderSuit) return 4;
  if (suitById(defenderSuit).beats === attackerSuit) return -2;
  return 0;
}
export const RELICS = [
  { id: 'brass-frame', name: 'Brass Frame', glyph: '▣', text: '+6 max life, heal 6' },
  { id: 'second-row', name: 'Second Row', glyph: '≡', text: '+1 bead every turn' },
  { id: 'counterweight', name: 'Counterweight', glyph: '⚖', text: 'Counter hits +2 damage' },
  { id: 'velvet-pouch', name: 'Velvet Pouch', glyph: '◉', text: 'Start each duel +3 beads' },
  { id: 'long-chain', name: 'Long Chain', glyph: '∞', text: 'Chain bonus doubled' },
  { id: 'iron-bell', name: 'Iron Bell', glyph: '●', text: 'Bell heals 6 instead of 3' },
  { id: 'mint-seal', name: 'Mint Seal', glyph: '◆', text: 'Coin grants +4 beads' },
  { id: 'skeleton-key', name: 'Skeleton Key', glyph: '▲', text: 'Key also deals +3' },
  { id: 'undertow-charm', name: 'Undertow Charm', glyph: '≋', text: 'Wave draws 2 cards' },
  { id: 'glass-bead', name: 'Glass Bead', glyph: '○', text: 'First card each duel costs 0' },
  { id: 'auditor-eye', name: "Auditor's Eye", glyph: '◎', text: 'See rival hand face-up' },
  { id: 'final-column', name: 'Final Column', glyph: '▦', text: 'Cards of value 9 deal +4' },
];
export const RIVALS = [
  { name: 'Marta the Tallywoman', title: 'Rival I · The Greedy Hand', life: 26, style: 'greedy', face: '♟', quote: 'Every bead accounted. Every debt collected.' },
  { name: 'Brother Anselm', title: 'Rival II · The Mirror', life: 33, style: 'mirror', face: '♞', quote: 'I play back exactly what you teach me.' },
  { name: 'The Velvet Auditor', title: 'Rival III · The Gambler', life: 42, style: 'gambler', face: '♜', quote: 'The house always balances. Eventually.' },
];
