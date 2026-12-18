// main.js — boot, screen flow, turn timing and screenshot demo states.
import { newCampaign, startDuel, playPlayerCard, rivalTurn, pickRelic, demoState } from './state.js';
import { renderGame } from './render.js';
import { bindInput } from './input.js';
import { playCardSound, playHitSound, playFanfare } from './audio.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 20261218);
let game = newCampaign(seed);
const shot = params.get('shot');
if (shot) demoState(game, shot);
function draw() { renderGame(game, root); }
function begin() {
  game = newCampaign(seed + Math.floor(Math.random() * 100000));
  startDuel(game);
  draw();
}
function play(index) {
  if (game.screen === 'draft') { pickRelic(game, index); draw(); return; }
  if (game.screen !== 'table') return;
  const result = playPlayerCard(game, index);
  if (!result) return;
  playCardSound(result.card.suit, game.muted);
  playHitSound(result.damage >= 10, game.muted);
  draw();
  if (game.screen !== 'table') { playFanfare(game.screen !== 'loss', game.muted); return; }
  setTimeout(() => {
    rivalTurn(game);
    if (game.duel && game.duel.rivalPlayed) playHitSound(game.duel.rivalPlayed.damage >= 10, game.muted);
    draw();
    if (game.screen === 'loss') playFanfare(false, game.muted);
  }, 750);
}
bindInput(root, {
  play,
  number: play,
  relic: (i) => { pickRelic(game, i); draw(); },
  action: (name) => { if (name === 'start' || name === 'restart') begin(); },
  confirm: () => { if (game.screen !== 'table' && game.screen !== 'draft') begin(); },
  mute: () => { game.muted = !game.muted; draw(); },
});
draw();
