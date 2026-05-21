# Tech Stack — La Leyenda de Hiroshi y el Dragón

## Tecnologías

| Herramienta | Rol |
|-------------|-----|
| **OpenCode CLI** | Orquestador agéntico: genera escenas Phaser/TS, resuelve errores, mantiene `AGENTS.md` |
| **TypeScript** | Lenguaje core con tipado estricto |
| **Node.js & npm** | Runtime y gestión de paquetes |
| **Phaser 3** | Motor 2D: WebGL, físicas Arcade, audio, ciclo de render |
| **Vite** | Bundler + servidor dev con HMR; genera `/dist` para producción |
| **Supabase** | PostgreSQL en nube: progreso, habilidades y puntuaciones |
| **Git & GitHub** | Control de versiones; trigger del CI/CD de Vercel |
| **Vercel** | Hosting web + CI/CD automático desde GitHub |
| **CapacitorJS** | Convierte `/dist` en proyecto Android nativo |
| **Android Studio** | Compila el APK final |
| **Figma** | Ajuste de colores y exportación de assets PNG transparentes |
| **Kenney.nl** | Assets 2D gratuitos (sprites, fondos) |

---

## Pipeline Visual (Figma)

1. Descargar asset SVG de Kenney.nl
2. Importar en Figma; romper grupos con doble clic
3. Seleccionar capa → **Fill** → aplicar color de paleta
4. **Export** → PNG · escala 2x o 3x · fondo transparente
5. Guardar en `/public/assets/sprites/`

---

## Flujo de Desarrollo por Fase

### Fase 1 — Configuración
- OpenCode: `npm create vite@latest` + `/init` → genera `AGENTS.md`
- Supabase: crear proyecto, copiar credenciales a `.env.local`

### Fase 2 — Prototipado
- Assets: Kenney → Figma → `/public/assets/`
- Código: OpenCode crea escenas TypeScript en lenguaje natural
- Test local: `npm run dev` (Vite + HMR)

### Fase 3 — Deploy Web
```bash
git add . && git commit -m "feat: habilidad Kiki" && git push origin main
# Vercel detecta el push, ejecuta `npm run build` y publica automáticamente
```

### Fase 4 — Android
```bash
npm run build          # genera /dist
npx cap sync           # inyecta /dist en Android
# Abrir Android Studio → compilar APK → enviar por WhatsApp/Drive
```

> El APK carga gráficos localmente: **60 FPS sin conexión a internet**.
