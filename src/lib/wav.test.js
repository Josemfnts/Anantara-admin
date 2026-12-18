import { describe, it, expect } from 'vitest'
import { pcmAWav } from './wav.js'

describe('pcmAWav', () => {
  it('cabecera RIFF/WAVE y tamaño correctos', () => {
    const buf = pcmAWav([new Float32Array([0, 0.5, -1])], 48000)
    const v = new DataView(buf)
    const txt = (o, n) => String.fromCharCode(...new Uint8Array(buf, o, n))
    expect(txt(0, 4)).toBe('RIFF')
    expect(txt(8, 4)).toBe('WAVE')
    expect(v.getUint32(24, true)).toBe(48000)
    expect(buf.byteLength).toBe(44 + 3 * 2)
    expect(v.getInt16(46, true)).toBe(Math.floor(0.5 * 0x7fff))
    expect(v.getInt16(48, true)).toBe(-0x8000)
  })
})
