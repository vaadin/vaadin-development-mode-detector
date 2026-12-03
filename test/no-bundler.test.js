// Runs in plain Node rather than Vitest, which always defines import.meta.env
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('assumes production mode on localhost without import.meta.env', async () => {
  globalThis.window = globalThis;
  globalThis.location = { hostname: 'localhost' };
  globalThis.localStorage = { getItem: () => null };

  const { runIfDevelopmentMode } = await import('../vaadin-development-mode-detector.js');

  assert.equal(window.Vaadin.developmentMode, false);
  assert.equal(runIfDevelopmentMode(() => 'result'), undefined);
});
