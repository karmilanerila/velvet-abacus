// input.js — mouse clicks and keyboard play: 1-7 play a card, Enter starts, M mutes.
export function bindInput(root, handlers) {
  root.addEventListener('click', (event) => {
    const card = event.target.closest('[data-play]');
    if (card) { handlers.play(Number(card.dataset.play)); return; }
    const relic = event.target.closest('[data-relic]');
    if (relic) { handlers.relic(Number(relic.dataset.relic)); return; }
    const action = event.target.closest('[data-action]');
    if (action) handlers.action(action.dataset.action);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '7') handlers.number(Number(event.key) - 1);
    else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handlers.confirm(); }
    else if (event.key === 'm' || event.key === 'M') handlers.mute();
    else if (event.key === 'r' || event.key === 'R') handlers.action('restart');
  });
}
