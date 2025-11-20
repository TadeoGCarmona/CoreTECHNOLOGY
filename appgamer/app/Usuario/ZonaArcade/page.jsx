'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function ZonaArcade() {
  const router = useRouter()
  const [usuario, setUsuario] = useState(null)
  const [clickCount, setClickCount] = useState(0)
  const [message, setMessage] = useState('')
  const [triviaIndex, setTriviaIndex] = useState(0)
  const [showResult, setShowResult] = useState(null)

  // dificultad: controla rondas iniciales / largo inicial de Simon
  const [difficulty, setDifficulty] = useState(4) // 4..10

  // --- NUEVO: número de colores para Simon (4..10) ---
  const [numColors, setNumColors] = useState(4)

  // Key Challenge: estados visibles
  const [keyRunning, setKeyRunning] = useState(false)
  const [keyTarget, setKeyTarget] = useState(null)
  const [keyCorrect, setKeyCorrect] = useState(0)
  const [keyRounds, setKeyRounds] = useState(0)
  const [keyTimeLeft, setKeyTimeLeft] = useState(0)

  // refs para lógica estable (evita problemas de stale closures)
  const keyRoundsRef = useRef(0)
  const keyCorrectRef = useRef(0)
  const keyTargetRef = useRef(null)
  const keyTimeLeftRef = useRef(0)
  const keyRunningRef = useRef(false)
  const keyTimerRef = useRef(null)

  // Simon refs / estados
  const [simonSeq, setSimonSeq] = useState([])
  const [simonStep, setSimonStep] = useState(0)
  const [simonPlaying, setSimonPlaying] = useState(false)
  const [simonUserTurn, setSimonUserTurn] = useState(false)
  const [simonMessage, setSimonMessage] = useState('')
  const simonTimeoutRef = useRef(null)
  const simonProgressRef = useRef(0)

  // trivia pool (reemplazado por la lista ampliada)
  const trivia = [
    { q: '¿Cuál es el creador de Mario?', choices: ['Nintendo', 'Elden Ring', 'Doom'], a: 'Nintendo' },
    { q: '¿Qué juego popular desarrolló FromSoftware en 2022?', choices: ['Elden Ring', 'Dark Souls', 'Sekiro'], a: 'Elden Ring' },
    { q: '¿Juego con arma llamada "BFG"?', choices: ['Doom', 'Quake', 'Halo'], a: 'Doom' },
    { q: '¿Qué compañía creó la saga "The Legend of Zelda"?', choices: ['Nintendo', 'Elden Ring', 'Doom'], a: 'Nintendo' },
    { q: '¿Cuál es el nombre completo de Samus en la serie Metroid?', choices: ['Samus Aran', 'Samus Zelda', 'Samus Mario'], a: 'Samus Aran' },
    { q: '¿De qué se inspiró el diseño original del personaje Pac-Man?', choices: ['Una pizza a la que le faltaba una rebanada', 'Una pelota de tenis', 'Un queso circular'], a: 'Una pizza a la que le faltaba una rebanada' },
    { q: '¿En qué año se lanzó la primera consola PlayStation?', choices: ['1994', '2001', '1989'], a: '1994' },
    { q: '¿Cuál es el nombre del cristal verde que flota sobre las cabezas en "Los Sims"?', choices: ['El Plumbob', 'El Diamante', 'El Aura'], a: 'El Plumbob' },
    { q: '¿Qué juego popularizó la frase "The cake is a lie"?', choices: ['Portal', 'Minecraft', 'Half-Life'], a: 'Portal' },
    { q: 'Antes de ser plomero, ¿cuál era la profesión original de Mario?', choices: ['Carpintero', 'Electricista', 'Panadero'], a: 'Carpintero' },
    { q: '¿Qué famoso actor interpreta a Johnny Silverhand en Cyberpunk 2077?', choices: ['Keanu Reeves', 'Tom Hanks', 'Will Smith'], a: 'Keanu Reeves' },
    { q: '¿En qué año se fundó la compañía Nintendo?', choices: ['1889', '1980', '1975'], a: '1889' },
    { q: '¿Cuál fue el primer videojuego en jugarse en el espacio?', choices: ['Tetris', 'Pong', 'Space Invaders'], a: 'Tetris' },
    { q: '¿Qué tipo de animal es Isabelle en "Animal Crossing: New Leaf"?', choices: ['Perro', 'Gato', 'Conejo'], a: 'Perro' },
    { q: '¿En qué juego aparece el personaje Master Chief?', choices: ['Halo', 'Doom', 'Gears of War'], a: 'Halo' },
    { q: '¿Cómo se llama la princesa en la serie de Mario Bros?', choices: ['Princesa Peach', 'Princesa Zelda', 'Princesa Daisy'], a: 'Princesa Peach' },
    { q: '¿Cuál fue el primer videojuego comercial de arcade?', choices: ['Computer Space', 'Pac-Man', 'Pong'], a: 'Computer Space' },
    { q: '¿Qué animal es Knuckles de la serie Sonic the Hedgehog?', choices: ['Un equidna', 'Un erizo', 'Un zorro'], a: 'Un equidna' },
    { q: '¿Qué es un Keyblade en la serie Kingdom Hearts?', choices: ['Un arma en forma de llave', 'Un tipo de magia', 'Una armadura especial'], a: 'Un arma en forma de llave' },
    { q: '¿Cuál es el juego más vendido de todos los tiempos?', choices: ['Minecraft', 'Tetris', 'Grand Theft Auto V'], a: 'Minecraft' },
    { q: '¿Qué juego dio origen a la creación de la junta de clasificación ESRB?', choices: ['Mortal Kombat', 'Doom', 'Street Fighter'], a: 'Mortal Kombat' },
    { q: '¿De qué color era originalmente Spyro el dragón?', choices: ['Verde', 'Violeta', 'Azul'], a: 'Verde' },
    { q: '¿Cuál es el nombre del mundo ficticio donde se desarrolla Super Mario Bros?', choices: ['El Reino Champiñón', 'El Reino de Hyrule', 'El Planeta Mobius'], a: 'El Reino Champiñón' },
    { q: '¿Qué personaje de Street Fighter lanza el "Hadouken"?', choices: ['Ryu', 'Ken', 'Ambos (Ryu y Ken)'], a: 'Ambos (Ryu y Ken)' },
    { q: '¿Cuál es el nombre del caballo de Link en "Ocarina of Time"?', choices: ['Epona', 'Rupee', 'Navi'], a: 'Epona' },
    { q: '¿Cómo se llama el villano principal en la serie Crash Bandicoot?', choices: ['Dr. Neo Cortex', 'Dr. Eggman', 'Bowser'], a: 'Dr. Neo Cortex' },
    { q: '¿Cuál es la moneda principal en los juegos de Animal Crossing?', choices: ['Campanas (Bells)', 'Monedas de oro', 'Bayas'], a: 'Campanas (Bells)' },
    { q: '¿Qué compañía de videojuegos creó la saga "Final Fantasy"?', choices: ['Square Enix', 'Capcom', 'Konami'], a: 'Square Enix' },
    { q: '¿En qué año se lanzó el primer "Super Mario Bros." para NES?', choices: ['1985', '1989', '1991'], a: '1985' },
    { q: '¿Qué es un "creeper" en Minecraft?', choices: ['Una criatura explosiva', 'Un tipo de mineral', 'Una herramienta de construcción'], a: 'Una criatura explosiva' },
    { q: '¿Cuál es el nombre del protagonista calvo y tatuado de la serie "Hitman"?', choices: ['Agente 47', 'Agente 007', 'Max Payne'], a: 'Agente 47' },
    { q: '¿Qué empresa desarrolló "World of Warcraft"?', choices: ['Blizzard Entertainment', 'Electronic Arts', 'Valve'], a: 'Blizzard Entertainment' },
    { q: '¿Cuál de estos juegos utiliza la pistola Zapper de NES?', choices: ['Duck Hunt', 'Super Mario Bros', 'Tetris'], a: 'Duck Hunt' },
    { q: '¿De qué color es el fantasma llamado "Blinky" en Pac-Man?', choices: ['Rojo', 'Azul', 'Rosa'], a: 'Rojo' },
    { q: '¿En qué ciudad ficticia se desarrolla la mayoría de "GTA V"?', choices: ['Los Santos', 'Liberty City', 'Vice City'], a: 'Los Santos' },
    { q: '¿Cuál es el estudio que desarrolla "Red Dead Redemption"?', choices: ['Rockstar Games', 'Ubisoft', 'Naughty Dog'], a: 'Rockstar Games' },
    { q: '¿Cuál es la frase icónica de Solid Snake?', choices: ['"Kept you waiting, huh?"', '"War has changed"', '"It\'s time to kick ass"'], a: '\"Kept you waiting, huh?\"' },
    { q: '¿Qué juego popularizó el género "Battle Royale"?', choices: ['PUBG', 'Fortnite', 'Apex Legends'], a: 'PUBG' },
    { q: '¿Quién es el creador de Minecraft?', choices: ['Markus Persson (Notch)', 'Phil Spencer', 'Shigeru Miyamoto'], a: 'Markus Persson (Notch)' },
    { q: '¿Cuál es el nombre del protagonista de la serie "Halo"?', choices: ['Master Chief', 'Jefe Maestro', 'Ambas (A y B)'], a: 'Ambas (A y B)' },
    { q: '¿En qué año se lanzó la Nintendo 64?', choices: ['1996', '1994', '2000'], a: '1996' },
    { q: '¿Qué personaje de Donkey Kong acompaña a DK con gorra roja?', choices: ['Diddy Kong', 'Donkey Kong Jr.', 'King K. Rool'], a: 'Diddy Kong' },
    { q: '¿De qué color es el caparazón azul en Mario Kart?', choices: ['Azul', 'Rojo', 'Verde'], a: 'Azul' },
    { q: '¿Qué empresa desarrolló "Angry Birds"?', choices: ['Rovio', 'Supercell', 'King'], a: 'Rovio' },
    { q: '¿En qué juego aparece por primera vez Sonic?', choices: ['Rad Mobile (como adorno)', 'Sonic the Hedgehog', 'Sega Superstars Tennis'], a: 'Rad Mobile (como adorno)' },
    { q: '¿Cuál consola es la más vendida de todos los tiempos?', choices: ['PlayStation 2', 'Nintendo DS', 'Nintendo Switch'], a: 'PlayStation 2' },
    { q: '¿Qué estudio crea "The Last of Us"?', choices: ['Naughty Dog', 'Santa Monica Studio', 'Insomniac Games'], a: 'Naughty Dog' },
    { q: '¿Qué juego tiene récord de ventas en 24h?', choices: ['GTA V', 'Call of Duty MW3', 'RDR2'], a: 'GTA V' },
    { q: '¿Cómo se llama el protagonista de "Assassin\'s Creed II"?', choices: ['Ezio Auditore da Firenze', 'Altaïr Ibn-La\'Ahad', 'Connor Kenway'], a: 'Ezio Auditore da Firenze' },
    { q: '¿En qué año se lanzó el primer "Doom"?', choices: ['1993', '1996', '2001'], a: '1993' },
    { q: '¿Qué desarrollador crea "Persona" y "Shin Megami Tensei"?', choices: ['Atlus', 'Square Enix', 'Capcom'], a: 'Atlus' },
    { q: '¿Cuál es el planeta natal de Kratos?', choices: ['Grecia (Sparta)', 'Midgard', 'El Olimpo'], a: 'Grecia (Sparta)' },
    { q: '¿Cuál es la mascota de SEGA?', choices: ['Sonic the Hedgehog', 'Alex Kidd', 'Segata Sanshiro'], a: 'Sonic the Hedgehog' },
    { q: '¿Qué estudio desarrolla "Gears of War"?', choices: ['The Coalition', '343 Industries', 'Bethesda'], a: 'The Coalition' },
    { q: '¿Quién es el protagonista de "Bioshock Infinite"?', choices: ['Booker DeWitt', 'Jack Ryan', 'Andrew Ryan'], a: 'Booker DeWitt' },
    { q: '¿De qué empresa es la franquicia "Halo"?', choices: ['Microsoft', 'Sony', 'Nintendo'], a: 'Microsoft' },
    { q: '¿Qué juego presenta a Gordon Freeman?', choices: ['Half-Life', 'Doom', 'Quake'], a: 'Half-Life' },
    { q: '¿Cuál es el planeta de Mass Effect?', choices: ['Tierra (La Vía Láctea)', 'Marte', 'Ninguno, es una galaxia'], a: 'Ninguno, es una galaxia' },
    { q: '¿Qué estudio hizo "Skyrim" y "Fallout 4"?', choices: ['Bethesda Game Studios', 'Obsidian', 'BioWare'], a: 'Bethesda Game Studios' },
    { q: '¿Quién dice "Praise the Sun!"?', choices: ['Solaire of Astora', 'Knight Lautrec', 'Siegmeyer of Catarina'], a: 'Solaire of Astora' },
    { q: '¿Primer Pokémon con 3 iniciales?', choices: ['Pokémon Rojo y Azul', 'Pokémon Amarillo', 'Pokémon Rubí y Zafiro'], a: 'Pokémon Rojo y Azul' },
    { q: '¿Nombre del protagonista de "Persona 5"?', choices: ['Ren Amamiya (Joker)', 'Yu Narukami', 'Makoto Yuki'], a: 'Ren Amamiya (Joker)' },
    { q: '¿Qué consola introdujo control por movimiento?', choices: ['Nintendo Wii', 'PlayStation Move', 'Xbox Kinect'], a: 'Nintendo Wii' },
    { q: '¿Quién publica "Fortnite"?', choices: ['Epic Games', 'Activision', 'Take-Two Interactive'], a: 'Epic Games' },
    { q: '¿Cuál es el nombre del caballo de Agro en "Shadow of the Colossus"?', choices: ['Agro', 'Wander', 'Mono'], a: 'Agro' },
    { q: '¿En qué año se lanzó el primer "Call of Duty"?', choices: ['2003', '2005', '2007'], a: '2003' },
    { q: '¿Qué desarrollador crea "Metal Gear Solid" y "Death Stranding"?', choices: ['Hideo Kojima (Kojima Productions)', 'Shigeru Miyamoto', 'Gabe Newell'], a: 'Hideo Kojima (Kojima Productions)' },
    { q: '¿Qué compañía usó "Genesis Does What Nintendon\'t"?', choices: ['Sega', 'Sony', 'Atari'], a: 'Sega' },
    { q: '¿Cómo se llama la IA que guía al Jefe Maestro?', choices: ['Cortana', 'Alexa', 'Siri'], a: 'Cortana' },
    { q: '¿Qué juego popularizó "roguelike"?', choices: ['Rogue', 'Hades', 'Binding of Isaac'], a: 'Rogue' },
    { q: '¿Qué estudio hace "God of War" (2018)?', choices: ['Santa Monica Studio', 'Naughty Dog', 'Guerrilla Games'], a: 'Santa Monica Studio' },
    { q: '¿En qué año se lanzó "Minecraft" por primera vez (jugable)?', choices: ['2009', '2011', 'Ambas son correctas'], a: '2009' },
    { q: '¿Quién dice "Get over here!"?', choices: ['Scorpion', 'Sub-Zero', 'Raiden'], a: 'Scorpion' },
    { q: '¿Protagonista masculino en "Pokémon Sun and Moon"?', choices: ['Sun (Sol)', 'Moon (Luna)', 'Ash'], a: 'Sun (Sol)' },
    { q: '¿Qué juego fue retirado y relanzado por mala calidad inicial?', choices: ['Cyberpunk 2077', 'No Man\'s Sky', 'Anthem'], a: 'Cyberpunk 2077' },
    { q: '¿Protagonista de "Tomb Raider"?', choices: ['Lara Croft', 'Nathan Drake', 'Indiana Jones'], a: 'Lara Croft' },
    { q: '¿Qué juego de Switch tiene pista de Mario Kart?', choices: ['Zelda: Breath of the Wild (DLC)', 'Minecraft', 'Super Smash Bros Ultimate'], a: 'Zelda: Breath of the Wild (DLC)' },
    { q: '¿Quién es el "padre" de los videojuegos modernos (Pong)?', choices: ['Nolan Bushnell', 'Shigeru Miyamoto', 'Ralph Baer'], a: 'Nolan Bushnell' },
    { q: '¿Cuál es la mascota de Valve (respuesta correcta B en tu lista)?', choices: ['Una válvula (valve)', 'Un corazón y una cabeza robótica', 'Un cangrejo'], a: 'Un corazón y una cabeza robótica' },
    { q: '¿Cuál princesa se convierte en Sheik?', choices: ['Zelda', 'Peach', 'Impa'], a: 'Zelda' },
    { q: '¿Primer RPG occidental popular en NES?', choices: ['Dragon Warrior', 'Final Fantasy', 'Zelda II'], a: 'Dragon Warrior' },
    { q: '¿Juego conocido por "Konami Code"?', choices: ['Contra', 'Gradius', 'Castlevania'], a: 'Contra' },
    { q: '¿Estudio detrás de "Borderlands"?', choices: ['Gearbox Software', 'Bungie', 'Insomniac'], a: 'Gearbox Software' },
    { q: '¿Primera consola que usó CD-ROM?', choices: ['TurboGrafx-CD / PC Engine CD-ROM²', 'PlayStation', 'Sega Saturn'], a: 'TurboGrafx-CD / PC Engine CD-ROM²' },
    { q: '¿Dónde está "Moo Moo Farm"?', choices: ['Mario Kart 64', 'Mario Kart Wii', 'Mario Kart DS'], a: 'Mario Kart 64' },
    { q: '¿Desarrollador de "Stardew Valley"?', choices: ['ConcernedApe (Eric Barone)', 'Mojang', 'Chucklefish'], a: 'ConcernedApe (Eric Barone)' },
    { q: '¿Color de la gorra de Ash originalmente?', choices: ['Rojo y blanco', 'Verde y blanco', 'Azul y blanco'], a: 'Rojo y blanco' },
    { q: '¿Juego 2020 GOTY en The Game Awards?', choices: ['The Last of Us Part II', 'Hades', 'Animal Crossing: New Horizons'], a: 'The Last of Us Part II' },
    { q: '¿Protagonista de "Gears of War"?', choices: ['Marcus Fenix', 'Dominic Santiago', 'JD Fenix'], a: 'Marcus Fenix' },
    { q: '¿Quién creó Xbox?', choices: ['Microsoft', 'Sony', 'Nintendo'], a: 'Microsoft' },
    { q: '¿Nombre del hacha de Kratos (2018)?', choices: ['Leviathan Axe', 'Blades of Chaos', 'Mjolnir'], a: 'Leviathan Axe' },
    { q: '¿Protagonista de "Uncharted"?', choices: ['Nathan Drake', 'Lara Croft', 'John Marston'], a: 'Nathan Drake' },
    { q: '¿De qué criatura se inspiró Pikachu?', choices: ['Un ratón', 'Una ardilla', 'Una pika (animal real)'], a: 'Una pika (animal real)' },
    { q: '¿Juego de ritmo con flechas en el pie?', choices: ['Dance Dance Revolution (DDR)', 'Guitar Hero', 'Just Dance'], a: 'Dance Dance Revolution (DDR)' },
    { q: '¿Villano en "Metroid"?', choices: ['Mother Brain', 'Kraid', 'Ridley'], a: 'Mother Brain' },
    { q: '¿Qué personaje se basó en Popeye?', choices: ['Mario (Donkey Kong original)', 'Pac-Man', 'Sonic'], a: 'Mario (Donkey Kong original)' },
    { q: '¿Desarrollador de "Fable"?', choices: ['Peter Molyneux', 'Will Wright', 'Sid Meier'], a: 'Peter Molyneux' },
    { q: '¿Quién pilota el Arwing?', choices: ['Fox McCloud', 'Falco Lombardi', 'Peppy Hare'], a: 'Fox McCloud' },
    { q: '¿Estudio detrás de "Apex Legends"?', choices: ['Respawn Entertainment', 'Infinity Ward', 'BioWare'], a: 'Respawn Entertainment' },
    { q: '¿Juego NES con batería para guardar?', choices: ['The Legend of Zelda', 'Metroid', 'Kid Icarus'], a: 'The Legend of Zelda' },
    { q: '¿Color de la poción de curación básica en RPGs?', choices: ['Roja', 'Azul', 'Verde'], a: 'Roja' },
    { q: '¿Estudio de "Hades"?', choices: ['Supergiant Games', 'Housemarque', 'Klei Entertainment'], a: 'Supergiant Games' },
    { q: '¿Quién dijo "Un juego retrasado..."?', choices: ['Shigeru Miyamoto', 'Hideo Kojima', 'Gabe Newell'], a: 'Shigeru Miyamoto' }
  ]

  function saveUser(u) {
    setUsuario(u)
    try { localStorage.setItem('usuario', JSON.stringify(u)) } catch (e) { console.warn(e) }
  }

  useEffect(() => {
    try {
      try {
        const raw = localStorage.getItem('usuario')
        if (raw) setUsuario(JSON.parse(raw))
        else setUsuario({ nombre: 'Invitado', nivel: 0, experiencia: 0, rango: 'Sin Rango', horas: 0, juegosJugados: [] })
      } catch (e) {
        setUsuario({ nombre: 'Invitado', nivel: 0, experiencia: 0, rango: 'Sin Rango', horas: 0, juegosJugados: [] })
      }

      // handler de teclado global que usa refs (estable)
      function globalKeyHandler(e) {
        if (!keyRunningRef.current) return
        const pressed = String(e.key).toUpperCase()
        if (!pressed) return
        if (pressed === keyTargetRef.current) {
          // correcto
          keyCorrectRef.current += 1
          setKeyCorrect(keyCorrectRef.current)

          keyRoundsRef.current -= 1
          setKeyRounds(keyRoundsRef.current)

          // preparar siguiente target o terminar
          if (keyRoundsRef.current <= 0) {
            stopKeyChallengeInternal()
          } else {
            const next = randLetter()
            keyTargetRef.current = next
            setKeyTarget(next)
            keyTimeLeftRef.current = 3
            setKeyTimeLeft(3)
            setMessage(`¡Correcto! (${keyCorrectRef.current})`)
          }
        }
      }

      window.addEventListener('keydown', globalKeyHandler)

      return () => {
        // cleanup
        window.removeEventListener('keydown', globalKeyHandler)
        clearInterval(keyTimerRef.current)
        clearTimeout(simonTimeoutRef.current)
      }
    } catch (err) {
      console.error('Error en ZonaArcade useEffect:', err)
      setMessage('Ocurrió un error en ZonaArcade. Revisa la consola.')
    }
  }, [])

  // Clicker
  function handleClicker() {
    if (!usuario) return
    const gain = 10
    const updated = { ...usuario, experiencia: usuario.experiencia + gain }
    saveUser(updated)
    setClickCount(prev => prev + 1)
    setMessage(`+${gain} XP! (Clicks: ${clickCount + 1})`)
  }

  // Trivia
  function answerTrivia(selected) {
    const correct = trivia[triviaIndex].a
    const isCorrect = selected === correct
    if (isCorrect) {
      const gain = 100
      const updated = { ...usuario, experiencia: usuario.experiencia + gain }
      saveUser(updated)
      setShowResult({ ok: true, text: `Correcto! +${gain} XP` })
    } else {
      setShowResult({ ok: false, text: `Incorrecto. La respuesta correcta es: ${correct}` })
    }
    setTimeout(() => {
      setShowResult(null)
      setTriviaIndex((i) => (i + 1) % trivia.length)
    }, 1500)
  }

  // KEY CHALLENGE helpers (usando refs)
  function randLetter() {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    return letters[Math.floor(Math.random() * letters.length)]
  }

  function startKeyChallenge(rounds = difficulty) {
    // inicializa refs y estados
    keyCorrectRef.current = 0
    keyRoundsRef.current = rounds
    keyTimeLeftRef.current = 3
    keyTargetRef.current = randLetter()
    keyRunningRef.current = true

    setKeyCorrect(0)
    setKeyRounds(rounds)
    setKeyTimeLeft(3)
    setKeyTarget(keyTargetRef.current)
    setKeyRunning(true)
    setMessage('¡Comenzó Key Challenge!')

    // timer que decrementa timeLeftRef
    clearInterval(keyTimerRef.current)
    keyTimerRef.current = setInterval(() => {
      keyTimeLeftRef.current -= 1
      setKeyTimeLeft(keyTimeLeftRef.current)
      if (keyTimeLeftRef.current <= 0) {
        // tiempo agotado para la ronda -> restar ronda y avanzar
        keyRoundsRef.current -= 1
        setKeyRounds(keyRoundsRef.current)
        if (keyRoundsRef.current <= 0) {
          stopKeyChallengeInternal()
          return
        }
        // siguiente target y reiniciar tiempo
        const next = randLetter()
        keyTargetRef.current = next
        setKeyTarget(next)
        keyTimeLeftRef.current = 3
        setKeyTimeLeft(3)
      }
    }, 1000)
  }

  function stopKeyChallengeInternal() {
    // internal stop sin tocar listener removals (listener es global)
    keyRunningRef.current = false
    clearInterval(keyTimerRef.current)
    keyTimerRef.current = null
    setKeyRunning(false)

    const aciertos = keyCorrectRef.current || 0
    if (aciertos > 0 && usuario) {
      const gain = aciertos * 25
      const updated = { ...usuario, experiencia: usuario.experiencia + gain }
      saveUser(updated)
      setMessage(`Key Challenge finalizado: +${gain} XP (aciertos: ${aciertos})`)
    } else {
      setMessage('Key Challenge finalizado.')
    }

    // reset visual tras breve delay
    setTimeout(() => {
      keyTargetRef.current = null
      setKeyTarget(null)
      keyRoundsRef.current = 0
      setKeyRounds(0)
      keyTimeLeftRef.current = 0
      setKeyTimeLeft(0)
      keyCorrectRef.current = 0
      setKeyCorrect(0)
    }, 700)
  }

  function stopKeyChallenge() {
    // exposed stop (user click)
    stopKeyChallengeInternal()
  }

  // SIMON helpers (improved with progress ref)
  function addSimonSteps(count) {
    const seq = []
    for (let i = 0; i < count; i++) seq.push(Math.floor(Math.random() * numColors))
    return seq
  }

  function playSimonRound() {
    try {
      if (!usuario) return
      setSimonMessage('Observa la secuencia...')
      setSimonUserTurn(false)
      setSimonPlaying(true)

      // Si la secuencia está vacía, creamos una de longitud = difficulty
      // BUG FIX: usar numColors en la generación del nuevo paso (antes estaba Math.random()*4)
      const newSeq = simonSeq.length === 0 ? addSimonSteps(difficulty) : [...simonSeq, Math.floor(Math.random() * numColors)]
      setSimonSeq(newSeq)

      // mostrar secuencia
      let i = 0
      const showInterval = 700
      function showNext() {
        if (i >= newSeq.length) {
          // listo para el usuario
          simonProgressRef.current = 0
          setSimonStep(0)
          setSimonMessage('Tu turno: repite la secuencia')
          setSimonUserTurn(true)
          setSimonPlaying(false)
          return
        }
        const idx = newSeq[i]
        setSimonStep(idx + 1) // highlight
        simonTimeoutRef.current = setTimeout(() => {
          setSimonStep(0)
          i++
          simonTimeoutRef.current = setTimeout(showNext, 200)
        }, showInterval)
      }
      // iniciar show
      showNext()
    } catch (err) {
      console.error('Error en playSimonRound:', err)
      setMessage('Error al iniciar Simon. Revisa la consola.')
      // safety reset
      resetSimon()
    }
  }

  function resetSimon() {
    setSimonSeq([])
    setSimonStep(0)
    setSimonUserTurn(false)
    setSimonPlaying(false)
    setSimonMessage('')
    simonProgressRef.current = 0
  }

  function pressSimonButton(idx) {
    if (!simonUserTurn) return
    const progress = simonProgressRef.current
    if (simonSeq[progress] === idx) {
      // correcto
      simonProgressRef.current = progress + 1
      setSimonMessage(`Correcto (${simonProgressRef.current}/${simonSeq.length})`)
      if (simonProgressRef.current >= simonSeq.length) {
        // nivel completado
        const gain = simonSeq.length * 50
        const updated = { ...usuario, experiencia: usuario.experiencia + gain }
        saveUser(updated)
        setSimonMessage(`Secuencia completada! +${gain} XP`)
        simonProgressRef.current = 0
        // preparar siguiente ronda (agrega 1 paso)
        setTimeout(() => {
          playSimonRound()
        }, 900)
      }
    } else {
      // fail
      setSimonMessage(`Error. Reiniciando secuencia.`)
      simonProgressRef.current = 0
      setSimonUserTurn(false)
      setTimeout(() => {
        resetSimon()
      }, 800)
    }
  }

  // --- NUEVA: generar paleta de N colores (HSL) ---
  function generateColorMap(n) {
    const colors = []
    for (let i = 0; i < n; i++) {
      const hue = Math.round((i * 360) / n)
      colors.push(`hsl(${hue} 80% 55%)`) // formato moderno, funciona en la mayoría de browsers
    }
    return colors
  }

  const colorMap = generateColorMap(numColors)

  // cuando cambie numColors reiniciamos la secuencia de Simon para evitar índices fuera de rango
  useEffect(() => {
    // resetear Simon cuando cambie el número de colores
    resetSimon()
  }, [numColors])

  // render
  if (!usuario) return null

  return (
    <main style={{ minHeight: '80vh', padding: 20, background: 'linear-gradient(135deg,#050615,#0a0e27)', color: '#fff' }}>
      <div style={{ maxWidth: 980, margin: '0 auto' }}>
        <header style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
          <h2 style={{ color:'#00d4ff' }}>Zona Arcade — {usuario.nombre}</h2>
          <div style={{ display:'flex', gap:8 }}>
            <Link href="/Usuario"><button style={{ padding:'8px 10px', borderRadius:8, background:'#7c3aed', border:'none', color:'#fff' }}>Volver al Perfil</button></Link>
            <button onClick={() => router.push('/')} style={{ padding:'8px 10px', borderRadius:8, background:'#00d4ff', border:'none', color:'#000' }}>Inicio</button>
          </div>
        </header>

        {/* Difficulty + Colors selector */}
        <div style={{ marginBottom:12, display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
          <label style={{ color:'#cfefff', fontSize:13 }}>Dificultad (luces/longitud):</label>
          <select value={difficulty} onChange={(e)=>setDifficulty(Number(e.target.value))} style={{ padding:'6px 8px', borderRadius:6, background:'#071029', color:'#fff', border:'1px solid #2d2a4a' }}>
            {[4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n}</option>)}
          </select>

          {/* Botones para seleccionar número de colores (4..10) */}
          <div style={{ display:'flex', gap:8, alignItems:'center', marginLeft:6 }}>
            <label style={{ color:'#cfefff', fontSize:13, marginRight:6 }}>Colores (Simon):</label>
            { [4,5,6,7,8,9,10].map(n => (
              <button
                key={n}
                onClick={() => { setNumColors(n); resetSimon(); }}
                style={{
                  padding: '6px 8px',
                  borderRadius: 8,
                  border: '1px solid #2d2a4a',
                  background: numColors === n ? 'linear-gradient(90deg,#00d4ff,#7c3aed)' : '#071029',
                  color: numColors === n ? '#000' : '#fff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  minWidth: 38,
                  textAlign: 'center'
                }}
              >
                {n}
              </button>
            )) }
          </div>

          <div style={{ color:'#9fdfff', fontSize:13, marginLeft:8 }}>Más colores = mayor dificultad visual</div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          {/* Clicker card */}
          <div className="arcade-card">
            <h4>Clicker Arcade</h4>
            <p>Haz click rápido para ganar XP. Ideal para entrenar reflejos.</p>
            <div style={{ display:'flex', gap:8, alignItems:'center' }}>
              <button className="game-btn" onClick={handleClicker}>CLICK!</button>
              <div style={{ fontSize:13, color:'#cfefff' }}>Clicks: {clickCount}</div>
            </div>
            {message && <div style={{ marginTop:8 }} className="code-comment">{message}</div>}
          </div>

          {/* Trivia card (unchanged) */}
          <div className="arcade-card">
            <h4>Trivia Gamer</h4>
            <p>Responde rápido. Acertar te da 100 XP.</p>
            <div style={{ marginTop:8 }}>
              <div style={{ color:'#cfefff', marginBottom:8 }}>{trivia[triviaIndex].q}</div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {trivia[triviaIndex].choices.map((choice, i) => (
                  <button key={i} className="game-btn" onClick={() => answerTrivia(choice)}>{choice}</button>
                ))}
              </div>
              {showResult && <div style={{ marginTop:10 }} className={showResult.ok ? 'code-comment' : 'code-comment'}>{showResult.text}</div>}
            </div>
          </div>

          {/* Key Challenge card */}
          <div className="arcade-card">
            <h4>Key Challenge</h4>
            <p>Presiona la tecla mostrada antes de que acabe el tiempo. +25 XP por acierto.</p>

            <div style={{ display:'flex', alignItems:'center', gap:12, marginTop:8 }}>
              <div className="key-target">{keyTarget || '-'}</div>

              <div style={{ flex:1 }}>
                <div style={{ height:10, background:'#091022', borderRadius:6, overflow:'hidden', marginBottom:6 }}>
                  <div style={{ width: `${(keyTimeLeft/3)*100}%`, height:'100%', background:'linear-gradient(90deg,#00d4ff,#7c3aed)', transition:'width 300ms linear' }} />
                </div>
                <div style={{ color:'#cfefff', fontSize:13 }}>{keyRunning ? `Tiempo: ${keyTimeLeft}s` : 'Listo'}</div>
              </div>
            </div>

            <div style={{ display:'flex', gap:8, marginTop:10 }}>
              {!keyRunning ? (
                <button className="game-btn" onClick={() => startKeyChallenge(difficulty)}>Iniciar ({difficulty} rondas)</button>
              ) : (
                <button className="game-btn" onClick={stopKeyChallenge}>Detener</button>
              )}
              <div style={{ color:'#cfefff', alignSelf:'center' }}>Aciertos: {keyCorrect}</div>
            </div>
          </div>

          {/* Simon card (adaptado para renderizar numColors botones) */}
          <div className="arcade-card">
            <h4>Simon Memory</h4>
            <p>Repite la secuencia. Cada nivel te da XP según su longitud.</p>

            <div style={{ display:'flex', gap:8, marginTop:8, marginBottom:8 }}>
              <div style={{ display:'grid', gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(numColors))},64px)`, gap:8 }}>
                {Array.from({ length: numColors }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => pressSimonButton(i)}
                    style={{
                      width:64, height:64, borderRadius:8, border:'none',
                      background: simonStep === i+1 ? '#fff' : colorMap[i],
                      opacity: simonUserTurn ? 1 : 0.85,
                      boxShadow: simonStep === i+1 ? '0 8px 24px rgba(255,255,255,0.2)' : 'none',
                      cursor: simonUserTurn ? 'pointer' : 'default'
                    }}
                  />
                ))}
              </div>

              <div style={{ flex:1 }}>
                <div style={{ color:'#cfefff', marginBottom:8 }}>{simonMessage || (simonUserTurn ? 'Tu turno' : (simonPlaying ? 'Mostrando secuencia...' : 'Lista'))}</div>
                <div style={{ display:'flex', gap:8 }}>
                  <button className="game-btn" onClick={() => { if (!simonPlaying) playSimonRound() }}>Iniciar ronda</button>
                  <button className="game-btn" onClick={() => resetSimon()}>Reiniciar</button>
                </div>
              </div>
            </div>

          </div>
        </div>

        <footer style={{ marginTop:18, color:'#9fdfff', fontSize:13 }}>
          <div>Progreso y niveles se actualizan en tu perfil. Extiende la ZonaArcade creando más minijuegos.</div>
        </footer>
      </div>
    </main>
  )
}
