// render.js — every screen: title, duel table, relic draft, victory and defeat.
import { SUITS, suitById, RIVALS, RELICS } from './cards.js';
import { cardCost } from './state.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function cardHtml(card, opts = {}) {
  const suit = suitById(card.suit);
  const beads = '●'.repeat(card.cost) + '○'.repeat(3 - card.cost);
  return '<div class="card suit-' + card.suit + (opts.small ? ' small' : '') + (opts.played ? ' played' : '') +
    (opts.disabled ? ' disabled' : '') + '" style="--suit:' + suit.color + ';--dark:' + suit.dark + '"' +
    (opts.index !== undefined ? ' data-play="' + opts.index + '" tabindex="0" role="button" aria-label="Play ' + esc(card.rankName) + '"' : '') + '>' +
    '<div class="card-top"><span class="card-value">' + card.value + '</span><span class="card-glyph">' + card.glyph + '</span></div>' +
    '<div class="card-art">' + card.glyph + '</div>' +
    '<div class="card-name">' + esc(card.name) + '</div>' +
    '<div class="card-rank">' + esc(card.rankName) + '</div>' +
    '<div class="card-cost" title="Bead cost">' + beads + ' ' + card.cost + '</div>' +
    '<div class="card-power">' + esc(card.power) + '</div>' +
    (opts.key ? '<div class="card-key">' + opts.key + '</div>' : '') +
    '</div>';
}
function lifeBar(label, life, max, cls) {
  const pct = Math.max(0, Math.round((life / max) * 100));
  return '<div class="life ' + cls + '"><span class="life-label">' + esc(label) + '</span>' +
    '<span class="life-track"><span class="life-fill" style="width:' + pct + '%"></span></span>' +
    '<span class="life-num">' + life + ' / ' + max + ' ♥</span></div>';
}
function beadRow(n, label) {
  let dots = '';
  for (let i = 0; i < 9; i++) dots += '<span class="bead' + (i < n ? ' on' : '') + '"></span>';
  return '<div class="beads"><span>' + label + '</span>' + dots + '<b>' + n + '</b></div>';
}
function suitLegend() {
  return '<div class="legend">' + SUITS.map((s) =>
    '<span style="--suit:' + s.color + '"><i>' + s.glyph + '</i>' + s.name + ' beats ' + suitById(s.beats).name + ' · ' + s.power + '</span>'
  ).join('') + '</div>';
}
export function renderTitle(game) {
  const fan = ['coin-9', 'key-8', 'bell-7', 'wave-9'].map((id) => {
    const [suit, v] = id.split('-');
    return { suit, value: Number(v) };
  });
  return '<section class="screen title-screen">' +
    '<div class="title-kicker">THE COUNTING HOUSE PRESENTS</div>' +
    '<h1>VELVET<br>ABACUS</h1>' +
    '<p class="tagline">Out-count three rival bookkeepers. Read their intent, counter their suit, chain your beads.</p>' +
    '<div class="fan">' + fan.map((f, i) => {
      const suit = suitById(f.suit);
      return '<div class="fan-card" style="--suit:' + suit.color + ';--dark:' + suit.dark + ';--tilt:' + ((i - 1.5) * 9) + 'deg">' +
        '<b>' + f.value + '</b><span>' + suit.glyph + '</span><small>' + suit.name + '</small></div>';
    }).join('') + '</div>' +
    '<button class="big-btn" data-action="start">▶ &nbsp;START THE DUEL&nbsp; <kbd>Enter</kbd></button>' +
    '<div class="rivals">' + RIVALS.map((r, i) =>
      '<div class="rival-chip"><span class="rival-face">' + r.face + '</span><b>' + esc(r.name) + '</b>' +
      '<small>' + esc(r.title) + ' · ' + r.life + ' ♥</small><em>“' + esc(r.quote) + '”</em></div>'
    ).join('') + '</div>' +
    suitLegend() +
    '<p class="howto">36 cards · 4 suit powers · telegraphed intents · chain combos · 12 draft relics · 3-rival campaign<br>' +
    'Click a card or press <kbd>1</kbd>–<kbd>7</kbd> · counter the intent suit for <b>+4</b> · same suit again builds a <b>chain</b> · <kbd>M</kbd> mute</p>' +
    '</section>';
}
export function renderTable(game) {
  const d = game.duel;
  const rivalCards = d.rivalHand.map((c) => cardHtml(c, { small: true })).join('');
  const hand = d.hand.map((c, i) => cardHtml(c, {
    index: i, key: i + 1, disabled: cardCost(game, c) > d.beads || d.busy,
  })).join('');
  const center =
    '<div class="clash">' +
    (d.rivalPlayed ? '<div class="clash-side">' + cardHtml(d.rivalPlayed.card, { small: true, played: true }) +
      '<span class="dmg foe">−' + d.rivalPlayed.damage + ' ♥ to you</span></div>' : '<div class="clash-empty">rival waits…</div>') +
    '<div class="versus">VS<span>turn ' + d.turn + '</span></div>' +
    (d.played ? '<div class="clash-side">' + cardHtml(d.played.card, { small: true, played: true }) +
      '<span class="dmg">−' + d.played.damage + ' ♥' + (d.played.adv > 0 ? ' COUNTER!' : '') + '</span></div>' : '<div class="clash-empty">play a card ↓</div>') +
    '</div>';
  return '<section class="screen table-screen">' +
    '<header class="table-head">' +
    '<div class="brand">VELVET ABACUS</div>' +
    '<div class="rival-id"><span class="rival-face big">' + d.rival.face + '</span><div><b>' + esc(d.rival.name) + '</b><small>' + esc(d.rival.title) + '</small></div></div>' +
    '<div class="campaign">' + RIVALS.map((r, i) =>
      '<span class="pip' + (i < game.rivalIndex ? ' done' : i === game.rivalIndex ? ' now' : '') + '">' + r.face + '</span>').join('') +
      '<small>duel ' + (game.rivalIndex + 1) + ' of 3</small></div>' +
    '</header>' +
    lifeBar(d.rival.name, d.rivalLife, d.rivalMax, 'foe') +
    '<div class="rival-hand"><span class="hand-label">RIVAL HAND</span>' + rivalCards + beadRow(d.rivalBeads, 'rival beads') + '</div>' +
    '<div class="intent">⚠ INTENT — ' + esc(d.intent.text) + '</div>' +
    center +
    '<div class="log">' + d.log.map((l) => '<div>' + esc(l) + '</div>').join('') + '</div>' +
    lifeBar('You', d.playerLife, d.playerMax, 'you') +
    '<div class="player-row"><div class="player-side">' + beadRow(d.beads, 'your beads') +
    '<div class="chain">CHAIN ' + (d.chain ? 'x' + (d.chain + 1) + ' 🔥' : '—') + '</div>' +
    '<div class="relics">' + (game.relics.length ? game.relics.map((r) => '<span title="' + esc(r.name + ': ' + r.text) + '">' + r.glyph + ' ' + esc(r.name) + '</span>').join('') : '<span>no relics yet — win to draft</span>') + '</div>' +
    '<div class="deck-count">deck ' + d.deck.length + ' · discard ' + d.discard.length + '</div></div>' +
    '<div class="hand">' + hand + '</div></div>' +
    suitLegend() +
    '</section>';
}
export function renderDraft(game) {
  const d = game.duel;
  return '<section class="screen end-screen draft-screen">' +
    '<div class="end-kicker">DUEL WON — ' + esc(d.rival.name) + ' BALANCES THE BOOKS</div>' +
    '<h2 class="win-title">CHOOSE A RELIC</h2>' +
    '<p class="tagline">One of twelve counting-house relics joins your abacus for the next rival.</p>' +
    '<div class="draft-row">' + game.draft.map((r, i) =>
      '<button class="relic-card" data-relic="' + i + '"><span class="relic-glyph">' + r.glyph + '</span>' +
      '<b>' + esc(r.name) + '</b><small>' + esc(r.text) + '</small><kbd>' + (i + 1) + '</kbd></button>').join('') + '</div>' +
    '<p class="howto">Next: <b>' + esc(RIVALS[game.rivalIndex + 1].name) + '</b> · ' + esc(RIVALS[game.rivalIndex + 1].title) +
    ' · your life ' + d.playerLife + ' ♥ · damage dealt ' + game.totalDamage + '</p>' +
    '</section>';
}
function statsHtml(game) {
  return '<div class="stats">' +
    '<div><b>' + game.wins + ' / 3</b><small>rivals beaten</small></div>' +
    '<div><b>' + game.totalDamage + '</b><small>total damage</small></div>' +
    '<div><b>' + game.cardsPlayed + '</b><small>cards played</small></div>' +
    '<div><b>x' + (game.bestChain + 1) + '</b><small>best chain</small></div>' +
    '<div><b>' + game.relics.length + ' / ' + RELICS.length + '</b><small>relics drafted</small></div>' +
    '</div>';
}
export function renderWin(game) {
  return '<section class="screen end-screen win-screen">' +
    '<div class="end-kicker">ALL THREE BOOKKEEPERS OUT-COUNTED</div>' +
    '<h2 class="win-title">★ VICTORY ★</h2>' +
    '<p class="tagline">The Velvet Auditor closes the ledger. Every bead is yours.</p>' +
    '<div class="trophy">♜</div>' + statsHtml(game) +
    '<div class="relics center">' + game.relics.map((r) => '<span>' + r.glyph + ' ' + esc(r.name) + '</span>').join('') + '</div>' +
    '<button class="big-btn" data-action="restart">↻ &nbsp;PLAY AGAIN&nbsp; <kbd>Enter</kbd></button>' +
    '</section>';
}
export function renderLoss(game) {
  const d = game.duel;
  return '<section class="screen end-screen loss-screen">' +
    '<div class="end-kicker">' + esc(d.rival.name.toUpperCase()) + ' COLLECTS THE DEBT</div>' +
    '<h2 class="loss-title">✕ DEFEAT ✕</h2>' +
    '<p class="tagline">Your column runs red at turn ' + d.turn + '. The abacus resets — count again, sharper.</p>' +
    '<div class="trophy broken">♟</div>' + statsHtml(game) +
    '<p class="howto">Tip: counter the telegraphed intent suit for +4, save beads for value-9 cards, chain one suit twice.</p>' +
    '<button class="big-btn" data-action="restart">↻ &nbsp;TRY AGAIN&nbsp; <kbd>Enter</kbd></button>' +
    '</section>';
}
export function renderGame(game, root) {
  const views = { title: renderTitle, table: renderTable, draft: renderDraft, win: renderWin, loss: renderLoss };
  root.innerHTML = (views[game.screen] || renderTitle)(game);
}
