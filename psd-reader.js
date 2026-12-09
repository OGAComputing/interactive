// psd-reader.js: reads the layers of a Photoshop file (.psd) in the browser, so a page can check what a
// student built without anyone opening Photoshop. Pure: no DOM, no network. Tested by psd-reader.test.js
// against real school Photoshop 2024 files (cut down in tests/fixtures/psd/).
//
//   import { readPsd } from '../../../psd-reader.js';
//   const psd = readPsd(await file.arrayBuffer());
//
// It reads only what checks need (canvas, layers, text, masks, fills, adjustments, layer styles, the
// file's XMP IDs) and skips the picture data, apart from a layer mask's pixels, which say whether
// a cut-out was done. Throws a PsdError with a student-friendly message for anything it can't read.
//
// Format: Adobe Photoshop File Formats Specification (PSD, version 1). Layers are returned top first,
// as the Layers panel shows them.

export class PsdError extends Error {
  constructor(message, code) { super(message); this.name = 'PsdError'; this.code = code; }
}

// Photoshop's four-letter blend-mode keys, with the names the Layers panel shows.
export const BLEND_MODES = {
  pass: 'Pass Through', norm: 'Normal', diss: 'Dissolve', dark: 'Darken', 'mul ': 'Multiply',
  idiv: 'Color Burn', lbrn: 'Linear Burn', dkCl: 'Darker Color', lite: 'Lighten', scrn: 'Screen',
  'div ': 'Color Dodge', lddg: 'Linear Dodge (Add)', lgCl: 'Lighter Color', over: 'Overlay',
  sLit: 'Soft Light', hLit: 'Hard Light', vLit: 'Vivid Light', lLit: 'Linear Light', pLit: 'Pin Light',
  hMix: 'Hard Mix', diff: 'Difference', smud: 'Exclusion', fsub: 'Subtract', fdiv: 'Divide',
  'hue ': 'Hue', 'sat ': 'Saturation', colr: 'Color', 'lum ': 'Luminosity',
};

// Adjustment layers, by the tagged block that marks them.
const ADJUSTMENTS = {
  clrL: 'colorLookup', grdm: 'gradientMap', brit: 'brightnessContrast', levl: 'levels', curv: 'curves',
  expA: 'exposure', vibA: 'vibrance', hue2: 'hueSaturation', hue: 'hueSaturation', blnc: 'colorBalance',
  blwh: 'blackWhite', phfl: 'photoFilter', mixr: 'channelMixer', nvrt: 'invert', post: 'posterize',
  thrs: 'threshold', selc: 'selectiveColor',
};
const FILLS = { SoCo: 'solid', GdFl: 'gradient', PtFl: 'pattern' };
// Layer styles (fx), by their descriptor key.
const EFFECTS = {
  FrFX: 'stroke', DrSh: 'dropShadow', IrSh: 'innerShadow', OrGl: 'outerGlow', IrGl: 'innerGlow',
  ebbl: 'bevel', ChFX: 'satin', SoFi: 'colorOverlay', GrFl: 'gradientOverlay', patternFill: 'patternOverlay',
};

// ── Byte reader ──────────────────────────────────────────────────────────────
class Reader {
  constructor(buf, start = 0, end = buf.byteLength) {
    this.dv = new DataView(buf); this.buf = buf; this.p = start; this.end = end;
  }
  need(n) { if (this.p + n > this.end) throw new PsdError('This file is cut short: save it again in Photoshop and try again.', 'truncated'); }
  u8() { this.need(1); return this.dv.getUint8(this.p++); }
  u16() { this.need(2); const v = this.dv.getUint16(this.p); this.p += 2; return v; }
  i16() { this.need(2); const v = this.dv.getInt16(this.p); this.p += 2; return v; }
  u32() { this.need(4); const v = this.dv.getUint32(this.p); this.p += 4; return v; }
  i32() { this.need(4); const v = this.dv.getInt32(this.p); this.p += 4; return v; }
  f64() { this.need(8); const v = this.dv.getFloat64(this.p); this.p += 8; return v; }
  bytes(n) { this.need(n); const b = new Uint8Array(this.buf, this.p, n); this.p += n; return b; }
  ascii(n) { return String.fromCharCode(...this.bytes(n)); }
  skip(n) { this.need(n); this.p += n; }
  // Pascal string padded so that length byte + text is a multiple of `pad`.
  pascal(pad) {
    const n = this.u8(), s = this.ascii(n), used = 1 + n;
    this.skip((pad - (used % pad)) % pad);
    return s;
  }
  unicode() {   // 4-byte count of UTF-16 code units, then the text (often ending in a 0)
    const n = this.u32(); this.need(n * 2);
    let s = '';
    for (let i = 0; i < n; i++) s += String.fromCharCode(this.dv.getUint16(this.p + i * 2));
    this.p += n * 2;
    return s.replace(/\0+$/, '');
  }
}

// ── Action descriptors (the structure inside text, fill, adjustment and fx blocks) ──
function descId(r) { const n = r.u32(); return r.ascii(n === 0 ? 4 : n); }

function descriptor(r) {
  r.unicode();             // class name (unused)
  const cls = descId(r), out = { _class: cls };
  const count = r.u32();
  for (let i = 0; i < count; i++) {
    const key = descId(r);
    out[key] = descValue(r, r.ascii(4));
  }
  return out;
}

function descValue(r, type) {
  switch (type) {
    case 'Objc': case 'GlbO': return descriptor(r);
    case 'VlLs': { const n = r.u32(), list = []; for (let i = 0; i < n; i++) list.push(descValue(r, r.ascii(4))); return list; }
    case 'doub': return r.f64();
    case 'UntF': { const unit = r.ascii(4); return { unit, value: r.f64() }; }
    case 'UnFl': { const unit = r.ascii(4), n = r.u32(), v = []; for (let i = 0; i < n; i++) v.push(r.f64()); return { unit, values: v }; }
    case 'TEXT': return r.unicode();
    case 'enum': { const t = descId(r); return { type: t, value: descId(r) }; }
    case 'long': return r.i32();
    case 'comp': { const hi = r.i32(), lo = r.u32(); return hi * 2 ** 32 + lo; }
    case 'bool': return !!r.u8();
    case 'type': case 'GlbC': r.unicode(); return descId(r);
    case 'alis': case 'tdta': case 'Pth ': { const n = r.u32(); return r.bytes(n); }
    case 'obj ': {
      const n = r.u32(), refs = [];
      for (let i = 0; i < n; i++) {
        const t = r.ascii(4);
        if (t === 'prop') { r.unicode(); descId(r); refs.push(descId(r)); }
        else if (t === 'Clss') { r.unicode(); refs.push(descId(r)); }
        else if (t === 'Enmr') { r.unicode(); descId(r); descId(r); refs.push(descId(r)); }
        else if (t === 'rele') { r.unicode(); descId(r); refs.push(r.i32()); }
        else if (t === 'Idnt' || t === 'indx') refs.push(r.i32());
        else if (t === 'name') { r.unicode(); refs.push(r.unicode()); }
        else throw new PsdError('Unknown reference ' + t, 'descriptor');
      }
      return refs;
    }
    case 'ObAr': {   // object array (rare: shape origins); its layout is undocumented, so stop here
      throw new PsdError('Object array', 'descriptor');
    }
    default: throw new PsdError('Unknown descriptor type ' + type, 'descriptor');
  }
}

// A tagged block whose content is (version, descriptor version, descriptor). Never throws.
function blockDescriptor(bytes, headerLen) {
  try {
    const r = new Reader(bytes.buffer, bytes.byteOffset + headerLen, bytes.byteOffset + bytes.byteLength);
    r.u32();               // descriptor version (16)
    return descriptor(r);
  } catch { return null; }
}

// ── Text (TySh) ──────────────────────────────────────────────────────────────
// The text itself is in the descriptor ('Txt '); fonts, sizes and colours are in EngineData, a
// PDF-like text dictionary.
function readText(bytes) {
  const r = new Reader(bytes.buffer, bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  r.u16();                                     // version
  const t = [r.f64(), r.f64(), r.f64(), r.f64(), r.f64(), r.f64()];   // xx xy yx yy tx ty
  r.u16();                                     // text version
  let d = null;
  try { r.u32(); d = descriptor(r); } catch {}
  const scale = Math.sqrt(t[2] * t[2] + t[3] * t[3]) || 1;
  const text = { value: (d?.['Txt '] || '').replace(/\r/g, '\n').replace(/\n+$/, ''), transform: t, fonts: [], sizes: [], colors: [] };
  const eng = d?.EngineData;
  if (eng instanceof Uint8Array) {
    const s = latin1(eng);
    const fontSet = [];
    const fs = s.indexOf('/FontSet');
    if (fs >= 0) {
      // Each font is << /Name (þÿ…UTF-16…) /Script … >>; the name is the first string after /Name.
      const end = s.indexOf('/SuperscriptSize', fs) > 0 ? s.indexOf('/SuperscriptSize', fs) : s.length;
      for (const m of s.slice(fs, end).matchAll(/\/Name \(\xfe\xff((?:[^\\)]|\\.)*)\)/g)) fontSet.push(utf16(m[1]));
    }
    // The runs are in /StyleRun's /RunArray (its /DefaultRunData is empty and isn't a run).
    const runs = s.indexOf('/RunArray', s.indexOf('/StyleRun'));
    if (s.indexOf('/StyleRun') >= 0 && runs >= 0) {
      const runArea = s.slice(runs, s.indexOf('/RunLengthArray', runs) > 0 ? s.indexOf('/RunLengthArray', runs) : s.length);
      for (const m of runArea.matchAll(/\/StyleSheetData\s*<<([\s\S]*?)>>\s*>>/g)) {
        const sd = m[1];
        const font = sd.match(/\/Font (\d+)/), size = sd.match(/\/FontSize ([\d.]+)/);
        const fill = sd.match(/\/FillColor\s*<<\s*\/Type 1\s*\/Values \[\s*([\d.\s-]+)\]/);
        if (font && fontSet[+font[1]] && !text.fonts.includes(fontSet[+font[1]])) text.fonts.push(fontSet[+font[1]]);
        if (size) text.sizes.push(Math.round(parseFloat(size[1]) * scale * 10) / 10);
        // ARGB, 0–1. A run with no FillColor uses the default: black.
        const c = fill ? fill[1].trim().split(/\s+/).map(Number) : [1, 0, 0, 0];
        const rgb = { r: Math.round(c[1] * 255), g: Math.round(c[2] * 255), b: Math.round(c[3] * 255) };
        if (!text.colors.some(x => x.r === rgb.r && x.g === rgb.g && x.b === rgb.b)) text.colors.push(rgb);
      }
    }
    // Text with no style runs in the descriptor: fall back to the default font.
    if (!text.fonts.length && fontSet.length) text.fonts.push(fontSet.find(f => !/^(AdobeInvisFont|PhotoshopKinsoku)/.test(f)) || fontSet[0]);
  }
  return text;
}
function latin1(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return s; }
function utf16(raw) {   // an EngineData string: UTF-16BE bytes held as latin1 chars, with \ escapes
  const b = raw.replace(/\\(.)/g, '$1');
  let s = '';
  for (let i = 0; i + 1 < b.length; i += 2) s += String.fromCharCode((b.charCodeAt(i) << 8) | b.charCodeAt(i + 1));
  return s;
}

// ── Layer mask pixels ────────────────────────────────────────────────────────
// Decodes one channel (raw or RLE); null for ZIP, which Photoshop only uses for 16/32-bit files.
function decodeChannel(bytes, rows, cols) {
  if (bytes.length < 2) return null;
  const comp = (bytes[0] << 8) | bytes[1];
  if (comp === 0) return bytes.length >= 2 + rows * cols ? bytes.subarray(2, 2 + rows * cols) : null;
  if (comp !== 1) return null;
  const out = new Uint8Array(rows * cols);
  let q = 2 + rows * 2, o = 0;
  for (let row = 0; row < rows; row++) {
    const len = (bytes[2 + row * 2] << 8) | bytes[3 + row * 2], end = q + len, rowEnd = (row + 1) * cols;
    while (q < end && o < rowEnd) {
      let n = bytes[q++];
      if (n < 128) { n += 1; out.set(bytes.subarray(q, q + n), o); o += n; q += n; }
      else if (n > 128) { n = 257 - n; out.fill(bytes[q++], o, o + n); o += n; }
    }
    q = end; o = rowEnd;
  }
  return out;
}

// ── The file ─────────────────────────────────────────────────────────────────
export function readPsd(buffer) {
  try { return parsePsd(buffer); }
  catch (e) {
    if (e instanceof PsdError) throw e;
    // A length that runs past the end of the file: the file is cut short or damaged.
    throw new PsdError("This file can't be read: it may not have finished saving. Save it again in Photoshop and try again.", 'damaged');
  }
}

function parsePsd(buffer) {
  if (!(buffer instanceof ArrayBuffer)) buffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
  const r = new Reader(buffer);
  if (buffer.byteLength < 26 || r.ascii(4) !== '8BPS') throw new PsdError("This isn't a Photoshop file. Pick the file that ends in .psd (not the .jpg).", 'not-psd');
  const version = r.u16();
  if (version === 2) throw new PsdError('This is a Large Document (.psb). Save it as a .psd and try again.', 'psb');
  if (version !== 1) throw new PsdError("This isn't a Photoshop file Photoshop 2024 makes.", 'version');
  r.skip(6);
  const channels = r.u16(), height = r.u32(), width = r.u32(), depth = r.u16(), mode = r.u16();
  r.skip(r.u32());                                   // colour mode data

  // Image resources: XMP (1060) holds the document's IDs and dates.
  const resEnd = r.p + 4 + r.u32();
  const xmp = {};
  while (r.p + 12 <= resEnd) {
    if (r.ascii(4) !== '8BIM') break;
    const id = r.u16(); r.pascal(2);
    const size = r.u32(), start = r.p;
    if (id === 1060) {
      const x = new TextDecoder().decode(new Uint8Array(buffer, start, size));
      for (const k of ['CreatorTool', 'CreateDate', 'ModifyDate', 'DocumentID', 'OriginalDocumentID', 'InstanceID']) {
        const m = x.match(new RegExp(`${k}(?:="|>)([^"<]+)`));
        if (m) xmp[k[0].toLowerCase() + k.slice(1)] = m[1];
      }
    }
    r.p = start + size + (size % 2);
  }
  r.p = resEnd;

  // Layer and mask information.
  const lmLen = r.u32(), lmEnd = r.p + lmLen;
  let records = [];
  if (lmLen) {
    const liLen = r.u32(), liEnd = r.p + liLen;
    if (liLen) records = readLayerInfo(r, buffer, depth);
    r.p = liEnd;
    // Global layer mask info, then global tagged blocks (16/32-bit files keep their layers in Lr16/Lr32).
    if (r.p + 4 <= lmEnd) r.skip(r.u32());
    while (!records.length && r.p + 12 <= lmEnd) {
      const sig = r.ascii(4); if (sig !== '8BIM' && sig !== '8B64') break;
      const key = r.ascii(4), len = r.u32(), start = r.p;
      if (key === 'Lr16' || key === 'Lr32' || key === 'Layr') records = readLayerInfo(r, buffer, depth);
      r.p = start + len + ((4 - (len % 4)) % 4);
    }
  }

  const layers = records.reverse().map(rec => describeLayer(rec, width, height));
  // Clipped layers name their base: the first unclipped layer below them.
  for (let i = 0; i < layers.length; i++) {
    if (!layers[i].clipped) continue;
    const base = layers.slice(i + 1).find(l => !l.clipped && l.kind !== 'groupEnd');
    layers[i].clippedTo = base ? base.name : null;
  }
  return { width, height, depth, mode, channels, xmp, layers };
}

function readLayerInfo(r, buffer, depth) {
  const count = Math.abs(r.i16()), recs = [];
  for (let i = 0; i < count; i++) {
    const rect = { top: r.i32(), left: r.i32(), bottom: r.i32(), right: r.i32() };
    const nch = r.u16(), chans = [];
    for (let c = 0; c < nch; c++) chans.push({ id: r.i16(), len: r.u32() });
    if (r.ascii(4) !== '8BIM') throw new PsdError("This file's layers can't be read. Save it again in Photoshop and try again.", 'layers');
    const blend = r.ascii(4), opacity = r.u8(), clipping = r.u8(), flags = r.u8(); r.skip(1);
    const extraEnd = r.p + 4 + r.u32();
    const maskLen = r.u32(), maskStart = r.p;
    let mask = null;
    if (maskLen >= 18) {
      mask = { top: r.i32(), left: r.i32(), bottom: r.i32(), right: r.i32(), defaultColor: r.u8(), flags: r.u8() };
      // 36+ bytes: the "real" mask (used when a vector mask is also present) follows; the user mask is the one above.
    }
    r.p = maskStart + maskLen;
    r.skip(r.u32());                         // blending ranges
    let name = r.pascal(4);
    const tags = {};
    while (r.p + 12 <= extraEnd) {
      const sig = r.ascii(4); if (sig !== '8BIM' && sig !== '8B64') break;
      const key = r.ascii(4), len = r.u32();
      tags[key] = new Uint8Array(buffer, r.p, Math.min(len, extraEnd - r.p));
      r.p += len;
    }
    r.p = extraEnd;
    if (tags.luni) { try { name = new Reader(tags.luni.buffer, tags.luni.byteOffset, tags.luni.byteOffset + tags.luni.byteLength).unicode(); } catch {} }
    recs.push({ rect, chans, blend, opacity, clipping, flags, mask, name, tags });
  }
  // Channel image data, layer by layer: keep only the user mask (-2), skip the rest.
  for (const rec of recs) {
    for (const ch of rec.chans) {
      if (ch.id === -2 && depth === 8) rec.maskData = new Uint8Array(buffer, r.p, Math.min(ch.len, buffer.byteLength - r.p));
      r.p += ch.len;
    }
  }
  return recs;
}

function describeLayer(rec, width, height) {
  const t = rec.tags;
  const layer = {
    name: rec.name,
    kind: 'pixel',
    blend: rec.blend, blendName: BLEND_MODES[rec.blend] || rec.blend,
    opacity: Math.round(rec.opacity / 2.55),
    fillOpacity: t.iOpa ? Math.round(t.iOpa[0] / 2.55) : 100,
    clipped: rec.clipping === 1,
    hidden: !!(rec.flags & 2),
    rect: rec.rect,
    // Fully off the canvas (e.g. a stray Type-tool click on the grey area beside it).
    offCanvas: rec.rect.right > rec.rect.left && rec.rect.bottom > rec.rect.top && (rec.rect.right <= 0 || rec.rect.bottom <= 0 || rec.rect.left >= width || rec.rect.top >= height),
    empty: rec.rect.right <= rec.rect.left || rec.rect.bottom <= rec.rect.top,
    mask: null,
    effects: {},
  };
  if (t.lsct) {
    const type = new DataView(t.lsct.buffer, t.lsct.byteOffset).getUint32(0);
    layer.kind = type === 3 ? 'groupEnd' : (type === 1 || type === 2) ? 'group' : layer.kind;
  }
  if (t.TySh) { layer.kind = 'text'; layer.text = readText(t.TySh); }
  for (const [key, type] of Object.entries(FILLS)) {
    if (!t[key]) continue;
    layer.kind = 'fill'; layer.fill = { type };
    const d = blockDescriptor(t[key], 0);
    const c = d?.['Clr '];
    if (type === 'solid' && c && 'Rd  ' in c) layer.fill.color = { r: Math.round(c['Rd  ']), g: Math.round(c['Grn ']), b: Math.round(c['Bl  ']) };
  }
  for (const [key, type] of Object.entries(ADJUSTMENTS)) {
    if (!t[key]) continue;
    layer.kind = 'adjustment'; layer.adjustment = { type };
    if (key === 'clrL') {
      const d = blockDescriptor(t[key], 2);
      // The chosen .look/.cube file, e.g. 'C:\…\3DLUTs\Crisp_Winter.look' → 'Crisp_Winter'.
      const name = [d?.LUT3DFileName, d?.profile, d?.lutName].find(v => typeof v === 'string' && v) || '';
      layer.adjustment.preset = name.replace(/^.*[\\/]/, '').replace(/\.\w+$/, '') || null;
    }
    break;
  }
  if (t.PlLd || t.SoLd || t.SoLE) layer.kind = 'smart';

  // Layer mask: hidden (black) / shown (white) share of the canvas, from its pixels.
  if (rec.mask) {
    const m = rec.mask, disabled = !!(m.flags & 2);
    const mw = m.right - m.left, mh = m.bottom - m.top;
    let shown = null;
    if (mw > 0 && mh > 0 && rec.maskData) {
      const px = decodeChannel(rec.maskData, mh, mw);
      if (px) {
        let white = 0, inside = 0;
        const x0 = Math.max(0, m.left), x1 = Math.min(width, m.right), y0 = Math.max(0, m.top), y1 = Math.min(height, m.bottom);
        for (let y = y0; y < y1; y++) {
          const row = (y - m.top) * mw - m.left;
          for (let x = x0; x < x1; x++) { inside++; if (px[row + x] > 127) white++; }
        }
        const outside = width * height - inside;
        shown = (white + (m.defaultColor > 127 ? outside : 0)) / (width * height);
      }
    } else if (mw <= 0 || mh <= 0) {
      shown = m.defaultColor > 127 ? 1 : 0;
    }
    layer.mask = { disabled, defaultColor: m.defaultColor, rect: { top: m.top, left: m.left, bottom: m.bottom, right: m.right },
      shown: shown === null ? null : Math.round(shown * 1000) / 1000 };
  }
  if (t.vmsk || t.vsms) layer.vectorMask = true;

  // Layer styles. masterFXSwitch off = all fx hidden (the eye beside "Effects").
  const fx = t.lfx2 ? blockDescriptor(t.lfx2, 4) : null;
  if (fx) {
    const on = fx.masterFXSwitch !== false;
    for (const [key, name] of Object.entries(EFFECTS)) {
      const list = Array.isArray(fx[key + 'Multi']) ? fx[key + 'Multi'] : fx[key] ? [fx[key]] : [];
      for (const e of list) {
        if (!e || e.enab === false || !on) continue;
        const info = { };
        if (e['Sz  ']) info.size = e['Sz  '].value;
        if (e.Opct) info.opacity = e.Opct.value;
        const c = e['Clr '];
        if (c && 'Rd  ' in c) info.color = { r: Math.round(c['Rd  ']), g: Math.round(c['Grn ']), b: Math.round(c['Bl  ']) };
        if (!layer.effects[name]) layer.effects[name] = info;
      }
    }
  }
  return layer;
}
