"""Cut a real Photoshop file down to a small test fixture for psd-reader.test.js.

Keeps the header, the XMP (document IDs and dates), every layer record with its tagged blocks
(text, fills, adjustments, layer styles) and each layer mask's pixels. Drops the colour pixels,
the embedded smart-object files and the flattened image, which the reader never looks at. The
result won't open in Photoshop; it's only for tests.

    python tests/fixtures/psd/shrink_psd.py <in.psd> <out.psd>
"""
import struct
import sys


def main(src, dst):
    d = open(src, 'rb').read()
    assert d[:4] == b'8BPS' and struct.unpack_from('>H', d, 4)[0] == 1, 'not a PSD (version 1)'
    out = bytearray(d[:26])
    p = 26
    cm = struct.unpack_from('>I', d, p)[0]; p += 4 + cm
    out += struct.pack('>I', 0)                                   # no colour mode data

    rl = struct.unpack_from('>I', d, p)[0]; p += 4; res_end = p + rl
    res = bytearray()
    while p + 12 <= res_end and d[p:p + 4] == b'8BIM':
        rid = struct.unpack_from('>H', d, p + 4)[0]
        q = p + 6; nl = d[q]; q += 1 + nl
        if (1 + nl) % 2: q += 1
        sz = struct.unpack_from('>I', d, q)[0]; q += 4
        end = q + sz + (sz % 2)
        if rid == 1060:
            res += d[p:end]
        p = end
    p = res_end
    out += struct.pack('>I', len(res)) + res

    lm = struct.unpack_from('>I', d, p)[0]; p += 4
    li = struct.unpack_from('>I', d, p)[0]; p += 4
    count = struct.unpack_from('>h', d, p)[0]; p += 2
    recs, chans = bytearray(), []
    for _ in range(abs(count)):
        start = p
        p += 16
        nch = struct.unpack_from('>H', d, p)[0]; p += 2
        ids = [struct.unpack_from('>hI', d, p + 6 * i) for i in range(nch)]
        p += 6 * nch
        rest_start = p
        p += 12
        extra = struct.unpack_from('>I', d, p)[0]; p += 4 + extra
        chans.append(ids)
        recs += d[start:start + 18]
        for cid, ln in ids:
            recs += struct.pack('>hI', cid, ln if cid == -2 else 2)
        recs += d[rest_start:p]
    data = bytearray()
    for ids in chans:
        for cid, ln in ids:
            if cid == -2:
                data += d[p:p + ln]
            else:
                data += b'\x00\x00'                               # raw, no pixels (never read)
            p += ln
    layer_info = struct.pack('>h', count) + recs + data
    if len(layer_info) % 2:
        layer_info += b'\x00'
    section = struct.pack('>I', len(layer_info)) + layer_info + struct.pack('>I', 0)   # no global mask info
    out += struct.pack('>I', len(section)) + section
    out += b'\x00\x00'                                            # flattened image: dropped
    open(dst, 'wb').write(out)
    print(dst, len(out), 'bytes')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
