'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import './iniciar.css'

export default function IniciarSesionPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function buildNameFromEmail(em) {
    if (!em) return 'Nuevo Freek'
    const prefix = em.split('@')[0]
    return prefix.replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  }

  function shouldOverwriteLocalUser() {
    try {
      const existing = localStorage.getItem('usuario')
      if (!existing) return true
      return confirm('Ya existe una cuenta guardada localmente. ¿Deseas sobrescribirla con una nueva cuenta? Pulsa Cancel para usar la cuenta existente.')
    } catch {
      return true
    }
  }

  function handleEmailLogin(e) {
    e?.preventDefault()
    try {
      const raw = localStorage.getItem('usuario')
      if (!raw) {
        alert('No hay cuenta local. Crea una cuenta primero.')
        return
      }
      const stored = JSON.parse(raw)
      if (stored.email && stored.email !== email) {
        alert('Email no coincide con la cuenta guardada localmente.')
        return
      }
      router.push('/PaginaPrincipal')
    } catch (err) {
      console.warn(err)
      alert('Error accediendo a localStorage.')
    }
  }

  function handleCreateAccount(e) {
    e.preventDefault()
    if (!shouldOverwriteLocalUser()) {
      router.push('/PaginaPrincipal')
      return
    }
    const mockUser = {
      nombre: buildNameFromEmail(email),
      email: email,
      nivel: 0,
      experiencia: 0,
      rango: 'Sin Rango',
      horas: 0,
      juegosJugados: []
    }
    try {
      localStorage.setItem('usuario', JSON.stringify(mockUser))
    } catch (err) {
      console.warn(err)
      alert('No se pudo guardar en localStorage')
    }
    router.push('/PaginaPrincipal')
  }

  function handleSocialLogin(provider) {
    const mockUser = {
      nombre: `${provider} User`,
      email: email || `${provider.toLowerCase()}@local.mock`,
      nivel: 0,
      experiencia: 0,
      rango: 'Sin Rango',
      horas: 0,
      juegosJugados: []
    }
    try {
      localStorage.setItem('usuario', JSON.stringify(mockUser))
    } catch (err) {
      console.warn(err)
    }
    router.push('/PaginaPrincipal')
  }

  return (
    <main className="iniciar-root" aria-label="Iniciar sesión">
      <div className="iniciar-modal">
        <aside className="iniciar-left" aria-hidden="true">
          <div className="iniciar-left-inner">
            <h2>Core-Technology</h2>
            <p>Descubre noticias, guías y partidas épicas. Conecta con otros gamers y mejora tu experiencia.</p>
            <p className="photo-credit">Comunidad · Core</p>
          </div>
        </aside>

        <section className="iniciar-right" aria-label="Formulario de acceso">
          <div className="iniciar-panel">
            <h3 className="panel-title">Iniciar sesión</h3>

            <form onSubmit={handleEmailLogin} className="form-email" aria-label="Login con email">
              <label className="label">Email
                <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
              </label>

              <label className="label">Contraseña
                <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
              </label>

              <div className="form-actions">
                <button type="submit" className="btn-primary">Continuar</button>
              </div>
            </form>

            <div className="separator">o continuar con</div>

            <div className="social-list" role="group" aria-label="Proveedores sociales">
              <button className="btn-social google" onClick={() => handleSocialLogin('Google')}>Continuar con Google</button>
              <button className="btn-social facebook" onClick={() => handleSocialLogin('Facebook')}>Continuar con Facebook</button>
              <button className="btn-social apple" onClick={() => handleSocialLogin('Apple')}>Continuar con Apple</button>
              <button className="btn-social x" onClick={() => handleSocialLogin('X')}>Continuar con X</button>
            </div>

            <div className="divider" />

            <div className="create-section">
              <h4>Crear cuenta</h4>
              <form onSubmit={handleCreateAccount} className="form-create" aria-label="Crear cuenta">
                <label className="label">Email
                  <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                </label>
                <label className="label">Contraseña
                  <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                </label>
                <div className="create-actions">
                  <button type="submit" className="btn-primary">Crear cuenta</button>
                  <button type="button" onClick={() => { setEmail(''); setPassword('') }} className="btn-ghost">Limpiar</button>
                </div>
              </form>
            </div>

            <div className="small-note">
              Nota: los inicios sociales son mocks locales. Para OAuth real hay que configurar proveedores (NextAuth / claves).
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
