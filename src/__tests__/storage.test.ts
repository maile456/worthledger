import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadPersistedState,
  parseBackupJson,
  savePersistedState,
  serializeBackupJson,
  serializeItemsToCsv,
  STORAGE_KEY,
} from '../lib/storage';
import { createDemoAssets } from '../lib/demoData';

describe('storage & backup serialization', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('loads curated demo items on fresh visit', () => {
    const state = loadPersistedState();
    expect(state.isDemoData).toBe(true);
    expect(state.items.length).toBe(10);
    expect(state.settings.locale).toBe('zh');
    expect(state.settings.theme).toBe('paper');
  });

  it('persists and reloads custom items and settings', () => {
    const initial = loadPersistedState();
    const updated = {
      ...initial,
      isDemoData: false,
      settings: { ...initial.settings, theme: 'obsidian' as const, costBasis: 'net' as const },
      items: initial.items.slice(0, 2),
    };
    expect(savePersistedState(updated)).toBe(true);

    const reloaded = loadPersistedState();
    expect(reloaded.isDemoData).toBe(false);
    expect(reloaded.items.length).toBe(2);
    expect(reloaded.settings.theme).toBe('obsidian');
    expect(reloaded.settings.costBasis).toBe('net');
  });

  it('recovers gracefully if localStorage contains corrupted JSON', () => {
    window.localStorage.setItem(STORAGE_KEY, '{broken-json');
    const state = loadPersistedState();
    expect(state.items.length).toBe(10);
    expect(state.isDemoData).toBe(true);
  });

  it('round-trips JSON backup export and import cleanly', () => {
    const initial = loadPersistedState();
    const json = serializeBackupJson(initial);
    const parsed = parseBackupJson(json);
    expect(parsed).not.toBeNull();
    expect(parsed!.items.length).toBe(initial.items.length);
    expect(parsed!.items[0].name).toBe(initial.items[0].name);
  });

  it('rejects malformed backup JSON safely', () => {
    expect(parseBackupJson('not json')).toBeNull();
    expect(parseBackupJson(JSON.stringify({ items: [{ bad: true }] }))).toBeNull();
  });

  it('serializes UTF-8 BOM CSV with escaped values', () => {
    const items = createDemoAssets(new Date('2026-12-14T00:00:00Z'));
    items[0].note = 'Great, "reliable" daily gear';
    const csv = serializeItemsToCsv(items, '2026-12-14');
    expect(csv.startsWith('\uFEFFName,Brand,Category')).toBe(true);
    expect(csv).toContain('"Great, ""reliable"" daily gear"');
  });
});
