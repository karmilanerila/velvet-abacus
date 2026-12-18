// ai.js — three readable rival minds: greedy, mirror and gambler, plus intent telegraphs.
import { suitById, suitAdvantage } from './cards.js';

export function telegraphIntent(game) {
  const d = game.duel;
  const affordable = d.rivalHand.filter((c) => c.cost <= d.rivalBeads + 2);
  const pool = affordable.length ? affordable : d.rivalHand;
  if (!pool.length) return { suit: 'coin', text: 'The rival is counting beads…' };
  const planned = pool.slice().sort((a, b) => b.value - a.value)[0];
  const suit = suitById(planned.suit);
  const counter = ['coin', 'key', 'bell', 'wave'].find((s) => suitAdvantage(s, planned.suit) > 0);
  const counterSuit = suitById(counter);
  return {
    suit: planned.suit,
    text: d.rival.name.split(' ')[0] + ' will lead with ' + suit.name.toUpperCase() + ' ' + suit.glyph +
      ' — counter it with ' + counterSuit.name.toUpperCase() + ' ' + counterSuit.glyph + ' for +4',
  };
}
export function chooseRivalCard(game) {
  const d = game.duel;
  const options = d.rivalHand
    .map((card, index) => ({ card, index }))
    .filter(({ card }) => card.cost <= d.rivalBeads);
  if (!options.length) return -1;
  const style = d.rival.style;
  const score = ({ card }) => {
    let s = card.value;
    if (d.lastSuit) s += suitAdvantage(card.suit, d.lastSuit);
    if (style === 'greedy') s += card.value * 0.6 - card.cost;
    if (style === 'mirror') s += d.lastSuit && suitAdvantage(card.suit, d.lastSuit) > 0 ? 6 : 0;
    if (style === 'gambler') s += card.value >= 7 ? 5 : d.rng() * 4;
    if (card.value >= d.playerLife) s += 20;
    return s;
  };
  options.sort((a, b) => score(b) - score(a));
  return options[0].index;
}
