// PCM float (canales) → WAV de 16 bits. Para reproducir en Safari los audios de WhatsApp
// (ogg/opus) cuando el navegador no los soporta: se decodifican y se pasan a WAV. PURA.

export function pcmAWav(channelData, sampleRate) {
  const canales = channelData.length
  const muestras = channelData[0]?.length || 0
  const bytesDatos = muestras * canales * 2
  const buf = new ArrayBuffer(44 + bytesDatos)
  const v = new DataView(buf)
  const txt = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)) }
  txt(0, 'RIFF'); v.setUint32(4, 36 + bytesDatos, true); txt(8, 'WAVE')
  txt(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, canales, true)
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * canales * 2, true)
  v.setUint16(32, canales * 2, true); v.setUint16(34, 16, true)
  txt(36, 'data'); v.setUint32(40, bytesDatos, true)
  let o = 44
  for (let i = 0; i < muestras; i++) {
    for (let c = 0; c < canales; c++) {
      const s = Math.max(-1, Math.min(1, channelData[c][i]))
      v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      o += 2
    }
  }
  return buf
}
