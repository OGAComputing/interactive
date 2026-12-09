// psd-reader.js against cut-down copies of real school files (Photoshop 2024, made by Nick on 2026-12-09:
// tests/fixtures/psd/, shrunk with shrink_psd.py, so only the picture data is gone).
import { describe, test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { readPsd, PsdError } from './psd-reader.js';

const load = name => readPsd(readFileSync(new URL(`./tests/fixtures/psd/${name}`, import.meta.url)));
const byName = (psd, n) => psd.layers.find(l => l.name === n);

describe('a finished double-exposure cover', () => {
  const psd = load('cover_complete.psd');

  test('canvas, colour mode and the XMP facts', () => {
    expect([psd.width, psd.height, psd.depth, psd.mode]).toEqual([2000, 2000, 8, 3]);
    expect(psd.xmp.creatorTool).toBe('Adobe Photoshop 25.7 (Windows)');
    expect(psd.xmp.createDate).toBe('2026-12-07T13:08:25Z');
    expect(psd.xmp.documentID).toMatch(/^xmp\.did:aaf4b251/);
  });

  test('layers come top first, as in the Layers panel', () => {
    expect(psd.layers.map(l => l.name)).toEqual(['Color Lookup 1', 'Lorem Ipsum', 'Artist Name', 'neon', 'AI_Duskwave_studio', 'Color Fill 1', 'Background']);
    expect(psd.layers.map(l => l.kind)).toEqual(['adjustment', 'text', 'text', 'smart', 'smart', 'fill', 'pixel']);
  });

  test('the Color Lookup preset and opacity', () => {
    expect(byName(psd, 'Color Lookup 1').adjustment).toEqual({ type: 'colorLookup', preset: 'Crisp_Winter' });
    expect(byName(psd, 'Color Lookup 1').opacity).toBe(60);
  });

  test('text: words, font, size, colour (only the real style run) and the Stroke', () => {
    const t = byName(psd, 'Artist Name');
    expect(t.text.value).toBe('Artist Name');
    expect(t.text.fonts).toEqual(['Chuck']);
    expect(t.text.sizes).toEqual([200]);
    expect(t.text.colors).toEqual([{ r: 0, g: 212, b: 237 }]);
    expect(t.effects).toEqual({ stroke: { size: 3, opacity: 100, color: { r: 0, g: 0, b: 0 } } });   // only enabled effects
    expect(t.offCanvas).toBe(false);
  });

  test('a stray Type-tool click beside the canvas is off the canvas', () => {
    expect(byName(psd, 'Lorem Ipsum').offCanvas).toBe(true);
  });

  test('the texture is Screen and clipped to the artist', () => {
    const n = byName(psd, 'neon');
    expect([n.blend, n.blendName, n.clipped, n.clippedTo]).toEqual(['scrn', 'Screen', true, 'AI_Duskwave_studio']);
  });

  test('the artist has a real cut-out mask (part shown, part hidden), and the fill its colour', () => {
    const m = byName(psd, 'AI_Duskwave_studio').mask;
    expect(m.disabled).toBe(false);
    expect(m.shown).toBeGreaterThan(0.2);
    expect(m.shown).toBeLessThan(0.35);
    expect(byName(psd, 'Color Fill 1').fill).toEqual({ type: 'solid', color: { r: 11, g: 133, b: 247 } });
    // A new fill/adjustment layer's empty mask shows everything.
    expect(byName(psd, 'Color Fill 1').mask.shown).toBe(1);
  });

  test('an adjustment layer with no pixels is not "off the canvas"', () => {
    expect(byName(psd, 'Color Lookup 1').offCanvas).toBe(false);
  });
});

describe('a half-finished cover', () => {
  const psd = load('cover_half.psd');
  test('reads the wrong blend mode, no clip, and no fill, text or grade', () => {
    expect(psd.layers.map(l => l.name)).toEqual(['Lorem Ipsum', 'neon', 'AI_Duskwave_studio', 'Background']);
    expect(byName(psd, 'neon').blendName).toBe('Subtract');
    expect(byName(psd, 'neon').clipped).toBe(false);
  });
});

describe('files it refuses, with a message a student can act on', () => {
  test('a JPG', () => {
    const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...new Array(40).fill(0)]);
    expect(() => readPsd(jpg)).toThrow(PsdError);
    expect(() => readPsd(jpg)).toThrow(/\.psd/);
  });
  test('a Large Document (.psb)', () => {
    const psb = new Uint8Array(40); psb.set([0x38, 0x42, 0x50, 0x53, 0, 2]);
    expect(() => readPsd(psb)).toThrow(/Large Document/);
  });
  test('a file cut short', () => {
    const whole = readFileSync(new URL('./tests/fixtures/psd/cover_half.psd', import.meta.url));
    expect(() => readPsd(whole.subarray(0, 5000))).toThrow(PsdError);
  });
});
