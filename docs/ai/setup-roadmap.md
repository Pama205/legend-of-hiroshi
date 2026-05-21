# Setup & Roadmap Técnico — La Leyenda de Hiroshi y el Dragón

## Stack

TypeScript · Node.js · Phaser 3 · Vite · Supabase · Git/GitHub · Vercel · CapacitorJS · Android Studio · Figma · Kenney.nl · OpenCode CLI

---

## Fase 0 — Instalación Base

Instalar: Git · Node.js LTS · npm · VSCode · Android Studio · Java JDK 17 · OpenCode CLI

```bash
git --version && node -v && npm -v && java -version
```

---

## Fase 1 — Crear Proyecto

```bash
npm create vite@latest hiroshi-game -- --template vanilla-ts
cd hiroshi-game && npm install
npm install phaser
```

---

## Fase 2 — Dependencias

```bash
npm install @supabase/supabase-js dotenv vite-plugin-pwa
```

---

## Fase 3 — Estructura de Carpetas

```
/public/assets/
  sprites/  backgrounds/  audio/  ui/

/src/game/
  scenes/  entities/  systems/  services/  store/  types/  config/
```

---

## Fase 4 — TypeScript

Activar en `tsconfig.json`: `strict`, `noImplicitAny`, `forceConsistentCasingInFileNames`

---

## Fase 5 — GitHub

```bash
git init && git add . && git commit -m "initial setup"
```

---

## Fase 6 — Supabase

Tablas: `players`, `progress`, `collectibles`

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

---

## Fase 7 — Escenas

**Base:** `BootScene` · `PreloadScene` · `MainMenuScene` · `HUDScene`

**Niveles:** `VillageScene` · `CherryRoadScene` · `RiverScene` · `FogCliffScene` · `DarkForestScene` · `RuinsScene` · `LavaPathScene` · `DragonCaveScene`

---

## Fase 8 — Gameplay

Implementar: caminar · saltar · físicas Arcade · colisiones · checkpoints · habilidades · Kiki · HUD táctil

---

## Fase 9 — Pipeline Visual

- Assets: Kenney.nl, OpenGameArt
- Adaptar en Figma: PNG transparente, resolución 2x/3x

---

## Fase 10 — Deploy Web

```bash
npm run build   # genera /dist
# URL: hiroshi-game.vercel.app
```

---

## Fase 11 — CapacitorJS

```bash
npm install @capacitor/core @capacitor/cli
npx cap init && npx cap add android && npx cap sync
```

---

## Fase 12 — Android Studio

Compilar APK final desde el proyecto generado por Capacitor.

---

## Objetivos Finales

Web + Android · 60 FPS · Persistencia cloud · Visual cinematográfico
