'use client'

import Link from 'next/link'

export default function PaginaPrincipal() {
  return (
    <main style={{ minHeight: '100vh', display:'flex', alignItems:'center', justifyContent:'center', background: 'linear-gradient(135deg,#050615,#0a0e27)', color:'#fff', padding:30 }}>
      <div style={{ textAlign:'center', maxWidth:1100 }}>
        <h1 style={{ fontSize:64, color:'#00d4ff', textTransform:'uppercase', letterSpacing:4, marginBottom:12, textShadow:'0 0 30px rgba(0,212,255,0.45)' }}>
          CORE-TECHNOLOGY
        </h1>
        <p style={{ color:'#cfefff', marginBottom:30 }}>¡Bienvenido al mundo Gaming!</p>

        <div style={{ display:'flex', gap:20, justifyContent:'center', flexWrap:'wrap' }}>
          <Link href="/Usuario">
            <button style={{ padding:'16px 36px', borderRadius:12, fontWeight:700, background:'linear-gradient(90deg,#00d4ff,#7c3aed)', color:'#000' }}>
              👤 Mi Perfil
            </button>
          </Link>

          <Link href="/Productos">
            <button style={{ padding:'16px 36px', borderRadius:12, fontWeight:700, background:'linear-gradient(90deg,#7c3aed,#00d4ff)', color:'#fff' }}>
              🛒 Tienda de Productos
            </button>
          </Link>
        </div>
      </div>
    </main>
  )
}
