# La Leyenda de Hiroshi

> Un plataformero narrativo 2D — cinematográfico, para toda la familia.

Hiroshi es un niño japonés que parte en busca de su madre perdida. Acompañado por Kiki, un hurón mágico, atraviesa 4 mundos, 8 niveles y una cinemática final para romper el hechizo del Dragón.

**Stack:** Phaser 3.88 · TypeScript (strict) · Vite 8 · Supabase · Vercel  
**Target:** 60 FPS en browsers móviles modernos

---

## Cómo probar el juego localmente

### Requisitos

| Herramienta | Versión mínima |
|-------------|---------------|
| Node.js | 18 o superior |
| npm | 9 o superior |
| Navegador | Chrome 90+, Firefox 90+, Safari 15+, Edge 90+ |

### Instalación y arranque

```bash
# 1. Clona el repositorio
git clone https://github.com/Pama205/legend-of-hiroshi.git
cd legend-of-hiroshi

# 2. Instala dependencias
npm install

# 3. Genera los assets placeholder (necesario la primera vez)
node scripts/gen-placeholders.mjs

# 4. Inicia el servidor de desarrollo
npm run dev
```

El navegador se abre automáticamente en **http://localhost:3000**

---

## Controles

### Teclado

| Acción | Teclas |
|--------|--------|
| Mover izquierda | `←` o `A` |
| Mover derecha | `→` o `D` |
| Saltar | `Space`, `↑` o `W` |
| Habilidad 1 | `Z` |
| Habilidad 2 | `X` |
| Invocar a Kiki | `C` |
| Pausa | `Esc` |

---

## Flujo del juego (estado actual)

```
Boot → PreloadScene → MainMenuScene → VillageScene (Nivel 1)
```

1. **Pantalla de carga** — barra dorada mientras se cargan los assets compartidos
2. **Menú principal** — título + botón "Comenzar"
3. **Nivel 1: El Pueblo** — Hiroshi aparece sobre una plataforma. Usa las flechas o WASD para moverte y saltar entre las plataformas hasta llegar al marcador **META** en el extremo derecho del nivel

> En esta versión los assets son placeholders geométricos. Los sprites, fondos y audio reales se incorporarán en los milestones siguientes del [ROADMAP](docs/ROADMAP.md).

---

## Estructura del proyecto

```
legend-of-hiroshi/
├── src/
│   └── game/
│       ├── scenes/          # BootScene, PreloadScene, MainMenuScene, HUDScene
│       │   ├── base/        # Escenas base del ciclo de vida
│       │   ├── levels/      # VillageScene → DragonCaveScene (8 niveles)
│       │   └── cinematic/   # CinematicScene, ReencuentroScene
│       ├── entities/        # Hiroshi, Kiki, BaseEntity
│       ├── systems/         # AbilitySystem, EmotionSystem, LoadoutSystem, CheckpointSystem
│       ├── managers/        # AudioManager, InputManager, CinematicManager
│       ├── services/        # SaveService, ProgressService
│       ├── events/          # EventBus (bus de eventos tipado central)
│       ├── store/           # playerStore, gameStore
│       ├── types/           # game.types, ability.types, supabase.types
│       └── config/          # game.config, assets.config, abilities.config
├── public/
│   └── assets/
│       ├── sprites/         # Hojas de sprites por personaje
│       ├── backgrounds/     # Capas de parallax por nivel
│       ├── audio/           # music/ y sfx/
│       └── ui/              # Botones HUD e iconos de habilidades
├── docs/
│   ├── ROADMAP.md           # 12 milestones, 53 tareas detalladas
│   ├── architecture/        # 14 documentos de arquitectura
│   └── ai/                  # Dirección de arte, GDD, stack tecnológico
├── scripts/
│   └── gen-placeholders.mjs # Genera assets placeholder sin dependencias externas
└── AGENTS.md                # Entry point para agentes de IA
```

---

## Los 4 mundos

| Mundo | Niveles | Ambientación |
|-------|---------|-------------|
| 1 — Las Faldas de la Montaña | El Pueblo · El Camino de los Cerezos | Colores cálidos, tutorial |
| 2 — Las Pruebas del Agua y la Piedra | El Río de Piedra · Los Acantilados Neblinosos | Plataformas móviles, corrientes de aire |
| 3 — El Ascenso Oscuro | El Bosque Oscuro · Las Ruinas de los Susurros | Baja visibilidad, sistema emocional |
| 4 — La Cumbre Sangrada | El Sendero de Lava Fría · La Cueva del Dragón | Puzles cooperativos Hiroshi + Kiki |

---

## Habilidades

| Habilidad | Se obtiene en | Efecto |
|-----------|--------------|--------|
| Impulso de Viento | Nivel 2 | Planeo corto horizontal |
| Invocación de Kiki | Nivel 4 | Activa al hurón mágico por tiempo limitado |
| Escudo Materno | Nivel 6 | Inmunidad total durante 5 segundos |

A partir del Mundo 2 el jugador elige **máximo 2 habilidades** antes de cada nivel (pantalla de loadout).

---

## Comandos de desarrollo

```bash
npm run dev        # Servidor de desarrollo con HMR
npm run build      # Build de producción (dist/)
npm run preview    # Preview del build de producción
npm run lint       # ESLint sobre src/
npm run lint:fix   # ESLint con auto-fix
npm run format     # Prettier sobre src/
```

---

## Estado del proyecto

| Milestone | Estado |
|-----------|--------|
| Documentación y arquitectura | ✅ Completo |
| Scaffold Vite + Phaser + TypeScript | ✅ Completo |
| Assets placeholder + VillageScene jugable | ✅ Completo |
| Tests unitarios (EventBus, sistemas) | 🔜 Próximo |
| Kiki — sistema de compañero IA | 🔜 Pendiente |
| Niveles 1–8 completos | 🔜 Pendiente |
| Persistencia Supabase | 🔜 Pendiente |
| Deploy Vercel | 🔜 Pendiente |

Ver el [ROADMAP completo](docs/ROADMAP.md) para el detalle de los 12 milestones y sus 53 tareas.

---

## Tecnología

- **[Phaser 3](https://phaser.io/)** — motor de juego 2D con física Arcade
- **[TypeScript](https://www.typescriptlang.org/)** — strict mode, sin `any`
- **[Vite 8](https://vitejs.dev/)** — bundler con HMR instantáneo
- **[Supabase](https://supabase.com/)** — backend PostgreSQL para guardado de progreso
- **[Vercel](https://vercel.com/)** — deploy y hosting (fase futura)

---

## Licencia

Proyecto privado — todos los derechos reservados.
