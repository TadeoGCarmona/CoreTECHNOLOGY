'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link' // <-- agregado
import './usuario.css'

export default function UsuarioProfile() {
  const [usuario, setUsuario] = useState({
    nombre: 'Nuevo Freek',
    nivel: 0,
    experiencia: 0,
    rango: 'Sin Rango',
    horas: 0,
    juegosJugados: []
  })

  // Nuevo estado para editar
  const [editMode, setEditMode] = useState(false)
  const [form, setForm] = useState({
    nombre: '',
    nivel: '',
    experiencia: '',
    rango: '',
    horas: '',
    juegosText: ''
  })

  // cargar desde localStorage si existe (mock login u otros cambios)
  useEffect(() => {
    try {
      const data = localStorage.getItem('usuario')
      if (data) {
        const parsed = JSON.parse(data)
        // validar que tenga propiedades básicas
        if (parsed && parsed.nombre) {
          setUsuario(prev => ({ ...prev, ...parsed }))
        }
      }
    } catch (e) {
      console.warn('No se pudo leer usuario desde localStorage', e)
    }
  }, [])

  // Abre modal y clona los datos al formulario
  function handleEditClick() {
    setForm({
      nombre: usuario.nombre,
      nivel: String(usuario.nivel),
      experiencia: String(usuario.experiencia),
      rango: usuario.rango,
      horas: String(usuario.horas),
      juegosText: usuario.juegosJugados.join(', ')
    })
    setEditMode(true)
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  function handleCancel() {
    setEditMode(false)
  }

  function handleSave(e) {
    e.preventDefault()
    // parsear valores numéricos y limpiar juegos
    const nivel = parseInt(form.nivel || '0', 10) || 0
    const experiencia = parseInt(form.experiencia || '0', 10) || 0
    const horas = parseInt(form.horas || '0', 10) || 0
    const juegosJugados = form.juegosText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)

    const updated = {
      ...usuario,
      nombre: form.nombre || usuario.nombre,
      nivel,
      experiencia,
      rango: form.rango || usuario.rango,
      horas,
      juegosJugados
    }

    setUsuario(updated)
    // persistir cambios en localStorage para mantener el estado entre rutas/recargas
    try {
      localStorage.setItem('usuario', JSON.stringify(updated))
    } catch (e) {
      console.warn('No se pudo guardar usuario en localStorage', e)
    }
    setEditMode(false)
  }

  // --- Nuevas funciones para XP / level ---
  const router = useRouter()

  function nextLevelXp(level) {
    // umbral simple: (level + 1) * 1000
    return (level + 1) * 1000
  }

  function handleGainXp(amount) {
    const newExp = usuario.experiencia + amount
    let newLevel = usuario.nivel
    let remainingExp = newExp

    // subir niveles si alcanza varios thresholds
    while (remainingExp >= nextLevelXp(newLevel)) {
      remainingExp = remainingExp - nextLevelXp(newLevel)
      newLevel = newLevel + 1
    }

    const updated = {
      ...usuario,
      nivel: newLevel,
      experiencia: remainingExp,
      // horas/juegos no cambian aquí
    }
    setUsuario(updated)
    try {
      localStorage.setItem('usuario', JSON.stringify(updated))
    } catch (e) {
      console.warn('No se pudo guardar usuario en localStorage', e)
    }
  }

  return (
    <div className="perfil-container">
      {/* NAV SUPERIOR: volver al menu principal */}
      <div className="nav-superior">
        <Link href="/PaginaPrincipal" className="btn-volver">⬅️ Volver al Menú Principal</Link>
      </div>

      <div className="perfil-header">
        <div className="avatar">
          <span>👾</span>
        </div>
        <div className="info-basica">
          <h1>{usuario.nombre}</h1>
          <p className="rango">{usuario.rango}</p>
        </div>
      </div>

      {/* Barra de experiencia */}
      <div className="xp-section">
        <div className="xp-row">
          <div className="xp-label">
            <strong>XP</strong>
            <span className="xp-meta"> {usuario.experiencia} / {nextLevelXp(usuario.nivel)} </span>
          </div>
          <div className="xp-bar" role="progressbar" aria-valuenow={usuario.experiencia} aria-valuemax={nextLevelXp(usuario.nivel)}>
            <div
              className="xp-fill"
              style={{ width: `${Math.min(100, (usuario.experiencia / nextLevelXp(usuario.nivel)) * 100)}%` }}
            />
          </div>
          <div className="xp-level">Nivel {usuario.nivel}</div>
        </div>

        <div className="xp-actions">
          <button className="btn-small" onClick={() => handleGainXp(50)}>Ganar XP +50</button>
          <button className="btn-small" onClick={() => handleGainXp(200)}>Completar actividad +200</button>
          <button className="btn-small outline" onClick={() => router.push('/Usuario/ZonaArcade')}>Ir a Zona Arcade</button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Nivel</h3>
          <p className="stat-number">{usuario.nivel}</p>
        </div>
        <div className="stat-card">
          <h3>Experiencia</h3>
          <p className="stat-number">{usuario.experiencia}</p>
        </div>
        <div className="stat-card">
          <h3>Horas Jugadas</h3>
          <p className="stat-number">{usuario.horas}h</p>
        </div>
      </div>

      <div className="seccion-juegos">
        <h2>Juegos Favoritos</h2>
        <ul className="lista-juegos">
          {usuario.juegosJugados.map((juego, index) => (
            <li key={index} className="juego-item">
              🎮 {juego}
            </li>
          ))}
        </ul>
      </div>

      <button className="btn-principal" onClick={handleEditClick}>Editar Perfil</button>

      {/* Modal de edición */}
      {editMode && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-content">
            <h3>Editar Perfil</h3>
            <form onSubmit={handleSave} className="form-editar">
              <label>
                Nombre
                <input name="nombre" value={form.nombre} onChange={handleChange} />
              </label>

              <label>
                Rango
                <input name="rango" value={form.rango} onChange={handleChange} />
              </label>

              <label>
                Nivel
                <input name="nivel" value={form.nivel} onChange={handleChange} inputMode="numeric" />
              </label>

              <label>
                Experiencia
                <input name="experiencia" value={form.experiencia} onChange={handleChange} inputMode="numeric" />
              </label>

              <label>
                Horas
                <input name="horas" value={form.horas} onChange={handleChange} inputMode="numeric" />
              </label>

              <label>
                Juegos (separados por comas)
                <textarea name="juegosText" value={form.juegosText} onChange={handleChange} rows={3} />
              </label>

              <div className="modal-actions">
                <button type="button" className="btn-secundario" onClick={handleCancel}>Cancelar</button>
                <button type="submit" className="btn-guardar">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
