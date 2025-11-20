'use client'

import { useState } from 'react'
import Link from 'next/link'
import './productos.css'

export default function ProductosPage() {
  const [productos] = useState([
    {
      id: 1,
      nombre: 'PlayStation 5',
      precio: 499,
      imagen: '🎮',
      descripcion: 'Consola de última generación',
      contenido: 'Incluye: Consola PS5, 2 controles DualSense, cable HDMI, fuente de poder, juego de demostración'
    },
    {
      id: 2,
      nombre: 'Xbox Series X',
      precio: 499,
      imagen: '🎮',
      descripcion: 'Potencia absoluta en gaming',
      contenido: 'Incluye: Consola Xbox Series X, 1 control inalámbrico, cable HDMI, fuente de poder, 1 mes de Game Pass'
    },
    {
      id: 3,
      nombre: 'Nintendo Switch',
      precio: 299,
      imagen: '🎮',
      descripcion: 'Portátil y versátil',
      contenido: 'Incluye: Consola Nintendo Switch, 2 Joy-Con, dock, cable HDMI, fuente de poder, protector de pantalla'
    },
    {
      id: 4,
      nombre: 'Headset Gamer Pro',
      precio: 149,
      imagen: '🎧',
      descripcion: 'Sonido envolvente 7.1',
      contenido: 'Características: Micrófono noise cancelling, sonido surround 7.1, batería 20h, wireless 2.4GHz, compatible con PC/PS5/Xbox'
    },
    {
      id: 5,
      nombre: 'Mouse Gaming RGB',
      precio: 79,
      imagen: '🖱️',
      descripcion: 'Precisión y velocidad',
      contenido: 'Especificaciones: 16,000 DPI ajustable, 8 botones programables, RGB personalizable, sensor óptico, peso 95g'
    },
    {
      id: 6,
      nombre: 'Teclado Mecánico',
      precio: 129,
      imagen: '⌨️',
      descripcion: 'Switches Cherry MX',
      contenido: 'Características: Switches Cherry MX Red, RGB individual, 104 teclas, USB-C, respuesta 1ms, anti-ghosting'
    },
    {
      id: 7,
      nombre: 'PC Gamer Gama Baja',
      precio: 699,
      imagen: '💻',
      descripcion: 'Perfecta para iniciarse',
      contenido: 'Componentes: CPU Ryzen 5 5500, GPU RTX 3060, 16GB RAM, SSD 256GB, PSU 600W, Refrigeración por aire'
    },
    {
      id: 8,
      nombre: 'PC Gamer Gama Media',
      precio: 1299,
      imagen: '💻',
      descripcion: 'Juegos en 1080p-1440p',
      contenido: 'Componentes: CPU Ryzen 7 5700X, GPU RTX 3070, 32GB RAM, SSD 512GB NVMe, PSU 750W, Refrigeración líquida AIO'
    },
    {
      id: 9,
      nombre: 'PC Gamer Gama Alta',
      precio: 2499,
      imagen: '💻',
      descripcion: 'Ultra gaming en 4K',
      contenido: 'Componentes: CPU Ryzen 9 7900X, GPU RTX 4080, 64GB RAM, SSD 1TB NVMe, PSU 1000W, RGB personalizable'
    },
    {
      id: 10,
      nombre: 'PlayStation 4 Pro',
      precio: 144,
      imagen: '🎮',
      descripcion: 'Consola de generación anterior',
      contenido: 'Incluye: Consola PS4 Pro, 1 control DualShock 4, cable HDMI, fuente de poder'
    },
    {
      id: 11,
      nombre: 'Celular Cubot Kingkong 9 ',
      precio: 500,
      imagen: '📱',
      descripcion: 'Celular perfecto para gamers',
      contenido: 'Incluye: Celular Cubot Kingkong 9, cargador rapido, funda protectora, cable USB-C'
    },
    {
      id: 12,
      nombre: 'PSP-3000',
      precio: 99,
      imagen: '🕹️',
      descripcion: 'Consola portátil clásica, ideal para juegos retro',
      contenido: 'Incluye: Consola PSP-3000, cargador, tarjeta de memoria de 4GB, auric'
    }
  ])

  return (
    <div className="productos-container">
      <div className="nav-superior">
        <Link href="/PaginaPrincipal" className="btn-volver">
          ⬅️ Volver al Menú Principal
        </Link>
      </div>

      <div className="productos-header">
        <h1>🎮 TIENDA DE PRODUCTOS GAMING</h1>
        <p>Encuentra los mejores productos para gamers</p>
      </div>

      <div className="productos-grid">
        {productos.map((producto) => (
          <div key={producto.id} className="producto-card">
            <div className="producto-imagen">
              {producto.imagen}
            </div>
            <div className="producto-info">
              <h2>{producto.nombre}</h2>
              <p className="descripcion">{producto.descripcion}</p>
              <div className="contenido-section">
                <h4>📦 Incluye:</h4>
                <p className="contenido">{producto.contenido}</p>
              </div>
              <div className="producto-footer">
                <span className="precio">${producto.precio}</span>
                <button className="btn-comprar">Comprar</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
