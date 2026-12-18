// Lee app_config.modo_navidad una vez al montar el chat (una petición por carga del
// panel). Ver modoNavidad.js.
import { useEffect, useState } from 'react'
import { CLAVE_NAVIDAD, leerModoNavidad } from './modoNavidad.js'

export function useModoNavidad(sb) {
  const [navidad, setNavidad] = useState({ activo: false, mensaje: '' })
  useEffect(() => {
    let vivo = true
    sb.from('app_config').select('value').eq('key', CLAVE_NAVIDAD).maybeSingle()
      .then(({ data }) => { if (vivo) setNavidad(leerModoNavidad(data?.value)) })
    return () => { vivo = false }
  }, [sb])
  return navidad
}
