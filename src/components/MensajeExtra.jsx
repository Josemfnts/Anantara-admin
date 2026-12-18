// Lo que acompaña a un mensaje del chat (18/12/2026, Josema): el mensaje al que responde
// (metadata.cita) y el audio o la imagen (metadata.media, bucket privado chat-media,
// sql/0036). El bot los guarda en coach/entrantes.js. Los audios NO se transcriben.
import { useEffect, useState } from 'react'
import { pcmAWav } from '../lib/wav.js'

const BUCKET = 'chat-media'

export function CitaDeMensaje({ cita }) {
  if (!cita?.texto) return null
  return (
    <div style={{
      borderLeft: '3px solid #6b8f71', background: 'rgba(0,0,0,0.05)', borderRadius: 6,
      padding: '4px 8px', marginBottom: 6, fontSize: 12, color: '#4a5a4d', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
    }}>
      <div style={{ fontWeight: 700, fontSize: 11, marginBottom: 2 }}>↩︎ Responde a {cita.de === 'centro' ? 'nuestro mensaje' : 'su mensaje'}</div>
      {cita.texto}
    </div>
  )
}

function puedeReproducir(mimetype) {
  try { return !!document.createElement('audio').canPlayType(String(mimetype || '').split(';')[0] + '; codecs=opus') } catch { return false }
}

export function MediaDeMensaje({ sb, media }) {
  const [url, setUrl] = useState(null)
  const [error, setError] = useState(null)
  useEffect(() => {
    if (!media?.path) return
    let vivo = true
    let objUrl = null
    ;(async () => {
      try {
        const { data, error: e } = await sb.storage.from(BUCKET).createSignedUrl(media.path, 3600)
        if (e) throw e
        if (media.tipo === 'audio' && /ogg/i.test(media.mimetype || '') && !puedeReproducir(media.mimetype)) {
          // Safari sin ogg/opus: se decodifica aquí y se reproduce como WAV.
          const bytes = new Uint8Array(await (await fetch(data.signedUrl)).arrayBuffer())
          const { OggOpusDecoder } = await import('ogg-opus-decoder')
          const dec = new OggOpusDecoder()
          await dec.ready
          const { channelData, sampleRate } = await dec.decodeFile(bytes)
          dec.free()
          objUrl = URL.createObjectURL(new Blob([pcmAWav(channelData, sampleRate)], { type: 'audio/wav' }))
          if (vivo) setUrl(objUrl)
        } else if (vivo) {
          setUrl(data.signedUrl)
        }
      } catch (e) {
        if (vivo) setError(e?.message || 'no se pudo cargar')
      }
    })()
    return () => { vivo = false; if (objUrl) URL.revokeObjectURL(objUrl) }
  }, [sb, media?.path, media?.tipo, media?.mimetype])

  if (!media?.path) return null
  if (error) return <div style={{ fontSize: 11, color: '#b91c1c', marginBottom: 4 }}>No se pudo cargar el {media.tipo || 'archivo'}: {error}</div>
  if (!url) return <div style={{ fontSize: 11, color: '#667781', marginBottom: 4 }}>Cargando {media.tipo || 'archivo'}…</div>
  if (media.tipo === 'imagen') {
    return (
      <a href={url} target="_blank" rel="noreferrer">
        <img src={url} alt="Imagen del paciente" style={{ maxWidth: '100%', maxHeight: 260, borderRadius: 8, display: 'block', marginBottom: 4 }} />
      </a>
    )
  }
  return <audio controls preload="metadata" src={url} style={{ width: 240, maxWidth: '100%', display: 'block', marginBottom: 4 }} />
}

/** Cita + media + texto. El texto «🎤 (audio)» / «📎 (imagen)» se oculta si ya se ve la media. */
export function CuerpoMensaje({ sb, m }) {
  const media = m?.metadata?.media
  const textoPlaceholder = media?.path && /^(🎤 \(audio\)|📎 \(imagen\))$/.test(String(m.text || '').trim())
  return (
    <>
      <CitaDeMensaje cita={m?.metadata?.cita} />
      <MediaDeMensaje sb={sb} media={media} />
      {!textoPlaceholder && m.text}
    </>
  )
}
