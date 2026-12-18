// Modo Navidad (18/12/2026, Josema): interruptor junto a vacaciones. Con él activo,
// su mensaje (felicitar las fiestas + tarjeta regalo) es el único sugerido del chat, y
// al pulsarlo se AÑADE detrás de lo que Marta ya tenga escrito, nunca lo sustituye.
// Vive en app_config.key='modo_navidad' como JSON {activo, mensaje}: el bot no lo lee.

export const CLAVE_NAVIDAD = 'modo_navidad'

/** PURA. Valor de app_config (string JSON, objeto o nada) → {activo, mensaje}. */
export function leerModoNavidad(valor) {
  let v = valor
  if (typeof v === 'string') { try { v = JSON.parse(v) } catch { v = null } }
  const mensaje = typeof v?.mensaje === 'string' ? v.mensaje : ''
  return { activo: v?.activo === true, mensaje }
}

/** PURA. Sugeridos del chat: solo el de Navidad, y solo si está activo y tiene texto. */
export function sugeridosChat(navidad) {
  const texto = String(navidad?.mensaje || '').trim()
  return navidad?.activo === true && texto ? [texto] : []
}

/** PURA. Añade el sugerido detrás del borrador, separado por una línea en blanco. */
export function anadirAlBorrador(borrador, texto) {
  const base = String(borrador || '').trimEnd()
  const extra = String(texto || '').trim()
  if (!extra) return String(borrador || '')
  return base ? `${base}\n\n${extra}` : extra
}
