// Keyboard play: 1-9 select/play hand cards, Enter/Space ends the turn,
// Esc cancels targeting or closes overlays, M mutes, D views the deck.
export function attachKeyboard(api) {
  window.addEventListener('keydown', (event) => {
    if (event.target && event.target.tagName === 'INPUT') {
      if (event.key === 'Enter') api.startFromTitle();
      return;
    }
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') api.cardKey(Number(key) - 1);
    else if (key === 'enter' || key === ' ') { event.preventDefault(); api.endTurnKey(); }
    else if (key === 'escape') api.escapeKey();
    else if (key === 'm') api.toggleMute();
    else if (key === 'd') api.toggleDeck();
  });
}
