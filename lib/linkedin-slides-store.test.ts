import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loadSlidesFromKeyValue,
  saveSlidesToKeyValue,
  type KeyValueLike,
} from './linkedin-slides-store';
import { buildArchitectureSeedDeck } from './linkedin-slides';

function createMemoryKv(): KeyValueLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
}

test('loadSlidesFromKeyValue seeds once on first launch and respects user clearing all decks', () => {
  const kv = createMemoryKv();
  const initial = loadSlidesFromKeyValue(kv, 'localstorage', 'en');
  assert.equal(initial.seeded, true);
  assert.equal(initial.decks.length, 1);
  assert.equal(initial.activeDeckId, initial.decks[0].id);

  // User deletes all decks: must remain empty on reload
  saveSlidesToKeyValue(kv, [], '', true);
  const afterClear = loadSlidesFromKeyValue(kv, 'localstorage', 'en');
  assert.equal(afterClear.seeded, true);
  assert.equal(afterClear.decks.length, 0);
  assert.equal(afterClear.activeDeckId, '');

  // User saves a French deck and reloads
  const frDeck = buildArchitectureSeedDeck('fr', '2026-12-11T10:00:00.000Z');
  saveSlidesToKeyValue(kv, [frDeck], frDeck.id, true);
  const reloaded = loadSlidesFromKeyValue(kv, 'localstorage', 'fr');
  assert.equal(reloaded.decks.length, 1);
  assert.equal(reloaded.activeDeckId, frDeck.id);
});
