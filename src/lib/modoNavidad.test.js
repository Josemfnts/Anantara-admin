import { describe, it, expect } from 'vitest'
import { leerModoNavidad, sugeridosChat, anadirAlBorrador } from './modoNavidad.js'

describe('modo Navidad', () => {
  it('lee el JSON de app_config y aguanta basura', () => {
    expect(leerModoNavidad('{"activo":true,"mensaje":"Felices fiestas"}')).toEqual({ activo: true, mensaje: 'Felices fiestas' })
    expect(leerModoNavidad({ activo: false, mensaje: 'x' })).toEqual({ activo: false, mensaje: 'x' })
    expect(leerModoNavidad('no es json')).toEqual({ activo: false, mensaje: '' })
    expect(leerModoNavidad(null)).toEqual({ activo: false, mensaje: '' })
  })
  it('sin modo Navidad no hay sugeridos (los fijos se quitaron)', () => {
    expect(sugeridosChat({ activo: false, mensaje: 'Felices fiestas' })).toEqual([])
    expect(sugeridosChat({ activo: true, mensaje: '   ' })).toEqual([])
    expect(sugeridosChat({ activo: true, mensaje: ' Felices fiestas ' })).toEqual(['Felices fiestas'])
  })
  it('el sugerido se añade detrás, nunca sustituye', () => {
    expect(anadirAlBorrador('Hecho, cancelada.', 'Felices fiestas')).toBe('Hecho, cancelada.\n\nFelices fiestas')
    expect(anadirAlBorrador('Hola  \n', 'Felices fiestas')).toBe('Hola\n\nFelices fiestas')
    expect(anadirAlBorrador('', 'Felices fiestas')).toBe('Felices fiestas')
    expect(anadirAlBorrador('Hola', '')).toBe('Hola')
  })
})
