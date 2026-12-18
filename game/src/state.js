// state.js — duel state, seeded shuffle, turn flow, damage, chains and relic draft.
import { buildDeck, makeCard, suitAdvantage, RELICS, RIVALS } from './cards.js';
import { chooseRivalCard, telegraphIntent } from './ai.js';

export function seededRandom(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(deck, rng) {
  const a = deck.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function newCampaign(seed) {
  return {
    screen: 'title', seed, rivalIndex: 0, relics: [], wins: 0,
    totalDamage: 0, bestChain: 0, cardsPlayed: 0, muted: false, duel: null,
  };
}
export function startDuel(game) {
  const rival = RIVALS[game.rivalIndex];
  const rng = seededRandom(game.seed + game.rivalIndex * 7919 + game.wins * 104729);
  const has = (id) => game.relics.some((r) => r.id === id);
  game.duel = {
    rival, rng, turn: 1, busy: false,
    playerLife: 34 + (has('brass-frame') ? 6 : 0), playerMax: 34 + (has('brass-frame') ? 6 : 0),
    rivalLife: rival.life, rivalMax: rival.life,
    beads: 3 + (has('velvet-pouch') ? 3 : 0), rivalBeads: 3,
    deck: shuffled(buildDeck(), rng), rivalDeck: shuffled(buildDeck(), rng),
    hand: [], rivalHand: [], discard: [], rivalDiscard: [],
    lastSuit: null, chain: 0, played: null, rivalPlayed: null,
    intent: null, log: [rival.name + ' slides the abacus across the velvet.'],
    freeFirst: has('glass-bead'), seeHand: has('auditor-eye'),
  };
  for (let i = 0; i < 5; i++) { drawCard(game); drawRivalCard(game); }
  game.duel.intent = telegraphIntent(game);
  game.screen = 'table';
  return game.duel;
}
export function drawCard(game) {
  const d = game.duel;
  if (!d.deck.length) { d.deck = shuffled(d.discard.splice(0), d.rng); }
  if (d.deck.length && d.hand.length < 7) d.hand.push(d.deck.pop());
}
function drawRivalCard(game) {
  const d = game.duel;
  if (!d.rivalDeck.length) { d.rivalDeck = shuffled(d.rivalDiscard.splice(0), d.rng); }
  if (d.rivalDeck.length && d.rivalHand.length < 7) d.rivalHand.push(d.rivalDeck.pop());
}
const hasRelic = (game, id) => game.relics.some((r) => r.id === id);
export function cardCost(game, card) {
  return game.duel.freeFirst ? 0 : card.cost;
}
export function playPlayerCard(game, index) {
  const d = game.duel;
  if (!d || d.busy || game.screen !== 'table') return null;
  const card = d.hand[index];
  if (!card || cardCost(game, card) > d.beads) return null;
  d.busy = true;
  d.hand.splice(index, 1);
  d.beads -= cardCost(game, card);
  d.freeFirst = false;
  d.chain = d.lastSuit === card.suit ? d.chain + 1 : 0;
  game.bestChain = Math.max(game.bestChain, d.chain);
  const adv = suitAdvantage(card.suit, d.intent.suit);
  let damage = Math.max(1, card.value + adv);
  if (adv > 0 && hasRelic(game, 'counterweight')) damage += 2;
  if (d.chain > 0) damage += d.chain * (hasRelic(game, 'long-chain') ? 4 : 2);
  if (card.value === 9 && hasRelic(game, 'final-column')) damage += 4;
  if (card.suit === 'key' && hasRelic(game, 'skeleton-key')) damage += 3;
  d.rivalLife = Math.max(0, d.rivalLife - damage);
  game.totalDamage += damage;
  game.cardsPlayed++;
  d.played = { card, damage, adv, chain: d.chain };
  d.lastSuit = card.suit;
  applySuitPower(game, card);
  d.discard.push(card);
  d.log.unshift('You play ' + card.name + ' — ' + damage + ' damage' + (adv > 0 ? ' (counter!)' : '') + (d.chain ? ' chain x' + (d.chain + 1) : ''));
  d.log = d.log.slice(0, 4);
  if (d.rivalLife <= 0) { finishDuel(game, true); return d.played; }
  return d.played;
}
function applySuitPower(game, card) {
  const d = game.duel;
  if (card.suit === 'coin') d.beads = Math.min(9, d.beads + (hasRelic(game, 'mint-seal') ? 4 : 2));
  if (card.suit === 'bell') d.playerLife = Math.min(d.playerMax, d.playerLife + (hasRelic(game, 'iron-bell') ? 6 : 3));
  if (card.suit === 'wave') { drawCard(game); if (hasRelic(game, 'undertow-charm')) drawCard(game); }
  if (card.suit === 'key' && d.rivalHand.length) {
    const i = Math.floor(d.rng() * d.rivalHand.length);
    d.rivalDiscard.push(d.rivalHand.splice(i, 1)[0]);
  }
}
export function rivalTurn(game) {
  const d = game.duel;
  if (!d || game.screen !== 'table') return null;
  d.rivalBeads = Math.min(9, d.rivalBeads + 2);
  drawRivalCard(game);
  const pick = chooseRivalCard(game);
  if (pick < 0) { d.log.unshift(d.rival.name + ' cannot afford a card and passes.'); endRound(game); return null; }
  const card = d.rivalHand.splice(pick, 1)[0];
  d.rivalBeads -= card.cost;
  const adv = d.lastSuit ? suitAdvantage(card.suit, d.lastSuit) : 0;
  const damage = Math.max(1, card.value + adv + (d.rival.style === 'gambler' && card.value >= 7 ? 2 : 0));
  d.playerLife = Math.max(0, d.playerLife - damage);
  d.rivalPlayed = { card, damage, adv };
  d.rivalDiscard.push(card);
  d.log.unshift(d.rival.name + ' answers with ' + card.name + ' — ' + damage + ' damage to you.');
  d.log = d.log.slice(0, 4);
  if (d.playerLife <= 0) { finishDuel(game, false); return d.rivalPlayed; }
  endRound(game);
  return d.rivalPlayed;
}
function endRound(game) {
  const d = game.duel;
  d.turn++;
  d.beads = Math.min(9, d.beads + 2 + (hasRelic(game, 'second-row') ? 1 : 0));
  drawCard(game);
  d.intent = telegraphIntent(game);
  d.busy = false;
}
function finishDuel(game, won) {
  const d = game.duel;
  d.busy = false;
  if (!won) { game.screen = 'loss'; return; }
  game.wins++;
  if (game.rivalIndex >= RIVALS.length - 1) { game.screen = 'win'; return; }
  const pool = RELICS.filter((r) => !game.relics.some((x) => x.id === r.id));
  game.draft = shuffled(pool, d.rng).slice(0, 3);
  game.screen = 'draft';
}
export function pickRelic(game, index) {
  const relic = game.draft[index];
  if (!relic) return;
  game.relics.push(relic);
  game.rivalIndex++;
  startDuel(game);
}
export function demoState(game, shot) {
  startDuel(game);
  const d = game.duel;
  d.playerLife = 24; d.rivalLife = 17; d.beads = 6; d.rivalBeads = 4; d.turn = 6;
  d.hand = [makeCard('coin', 9), makeCard('wave', 7), makeCard('bell', 5), makeCard('key', 8), makeCard('coin', 4)];
  d.rivalHand = [makeCard('key', 6), makeCard('bell', 9), makeCard('wave', 3), makeCard('coin', 7), makeCard('key', 2)];
  d.intent = { suit: 'key', text: 'Marta will lead with a KEY ▲ — counter it with COIN ◆' };
  d.lastSuit = 'coin'; d.chain = 1;
  d.played = { card: makeCard('coin', 6), damage: 12, adv: 4, chain: 1 };
  d.rivalPlayed = { card: makeCard('bell', 4), damage: 4, adv: 0 };
  d.log = ['You play Vault — 12 damage (counter!) chain x2', 'Marta answers with Carillon — 4 damage to you.', 'Coin power: +2 beads. The abacus clicks.'];
  game.relics = [RELICS[2], RELICS[4]];
  game.totalDamage = 41; game.cardsPlayed = 9; game.bestChain = 2;
  if (shot === 'title') game.screen = 'title';
  if (shot === 'table') game.screen = 'table';
  if (shot === 'win') { game.screen = 'win'; game.wins = 3; d.rivalLife = 0; }
  if (shot === 'loss') { game.screen = 'loss'; d.playerLife = 0; }
  if (shot === 'draft') { game.screen = 'draft'; game.draft = [RELICS[0], RELICS[5], RELICS[10]]; }
  return game;
}
