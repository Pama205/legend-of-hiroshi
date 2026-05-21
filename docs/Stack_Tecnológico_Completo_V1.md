🛠️ Descripción Detallada del Stack Tecnológico
Completo (Sin Omisiones)
Este es el ecosistema cerrado de punta a punta. Cada componente es obligatorio para que el
juego corra a 60 FPS, sea persistente y se actualice automáticamente:
1. Entorno de Desarrollo y Automatización Inteligente
• OpenCode CLI (Orquestador Agentico): La interfaz de terminal nativa (TUI)
donde trabajarás. Actúa como tu ingeniero de software senior automatizado. Usando
comandos de barra diagonal como /init, mantendrá actualizado el archivo
contextual AGENTS.md. OpenCode ejecutará herramientas del sistema, creará de
forma autónoma las escenas de Phaser en TypeScript, modularizará los
componentes y resolverá los errores de compilación directamente analizando el
espacio de trabajo local.
• TypeScript (Lenguaje Core): Superconjunto de JavaScript con tipado estático
estricto. Obliga a OpenCode y a ti a mantener contratos de código limpios. Define
estructuras inmutables para el inventario de Hiroshi, el estado de la invocación de
Kiki y las respuestas de los acertijos, detectando fallos de sintaxis en el entorno
OpenCode antes de compilar.
• Node.js & npm (Runtime y Paquetes): Infraestructura del sistema operativo
requerida para ejecutar los scripts de automatización de Vite, gestionar las librerías
del motor de juego y dar soporte al CLI de OpenCode.
2. Motor Gráfico y Compilación Estática
• Phaser v3 (Framework de Videojuegos 2D): El núcleo del videojuego. Controla
el ciclo continuo de pintado en pantalla mediante WebGL acelerado por hardware,
procesa el motor de físicas integradas (Arcade Physics) para saltos, gravedad y
plataformas, calcula las colisiones de Hiroshi y gestiona la mezcla de audio (música
ambiental y efectos).
• Vite (Bundler & Servidor de Desarrollo): Herramienta de construcción que
enlaza con OpenCode. Ejecuta un servidor local inmediato (npm run dev) con
recarga en caliente (Hot Module Replacement). Al compilar para producción (npm
run build), transpila todo el código TypeScript a archivos JavaScript puros
(ES6), HTML y CSS empaquetados herméticamente en la carpeta /dist.
3. Persistencia de Datos
• Supabase Client (@supabase/supabase-js): SDK de JavaScript/TypeScript
integrado directamente en las clases de Phaser. Realiza peticiones HTTPS
asíncronas hacia la base de datos PostgreSQL en la nube de Supabase para leer y
escribir el progreso de los 8 niveles, habilidades equipadas y puntuaciones máximas
obtenidos por tu hijo de manera instantánea.
4. Despliegue, Control de Versiones y Empaquetado Móvil
• Git & GitHub (Control de Versiones): Repositorio en la nube que resguarda el
código. OpenCode puede interactuar con él para subir tus cambios y es el disparador
(Trigger) del despliegue en la nube.
• Vercel (Plataforma CI/CD y Hosting Web): Conectado directamente al
repositorio de GitHub. Cuando haces un envío de código, Vercel compila la carpeta
/dist de Vite en la nube de forma automatizada y gratuita, ofreciendo el enlace
público (hiroshi-game.vercel.app) para que tu hijo juegue en el navegador
desde Venezuela.
• CapacitorJS (Contenedor Nativo): Capa de abstracción híbrida que envuelve los
archivos estáticos de la carpeta /dist generada por Vite y expone APIs nativas
para transformar el proyecto web en un proyecto móvil nativo de Android.
• Android Studio & SDK de Android (Compilador Nativo): Entorno de desarrollo
local que toma el proyecto generado por Capacitor y compila el archivo final
empaquetado para distribución local (.apk).
🎨 Flujo de Trabajo Gráfico Explicado al Detalle
Para construir la estética Vectorial/Cartoon sin ser un experto en diseño, el flujo exacto de
manipulación de assets externos se ejecuta de la siguiente manera:
1. Descarga de Assets en Kenney.nl
• Acción: Ingresas al portal Kenney.nl, sección Assets -> 2D. Buscas y descargas el
paquete específico de plataformas estilo Cartoon (por ejemplo, Abstract Platformer
o Toon Characters).
• Formato de origen: Descargarás un archivo comprimido .zip que contiene los
elementos por separado: el terreno en archivos vectoriales .svg y las secuencias de
poses del personaje (correr, saltar, estar quieto) en imágenes individuales.
2. Modificación de Colores en Figma (Paso a Paso)
• Paso 1 (Importación): Abres la herramienta web Figma.com en tu navegador
(gratuita). Creas un lienzo de diseño nuevo y arrastras el archivo .svg vectorial del
personaje de Kenney (u obstáculo del bosque/río) directamente a la pantalla. Al ser
un vector, conserva sus líneas matemáticas puras.
• Paso 2 (Selección de Capa): Haces doble clic consecutivo sobre el personaje para
romper los grupos de diseño y adentrarte en sus vectores internos. Haces clic
específico sobre la prenda de ropa de Hiroshi o la superficie del obstáculo que
deseas alterar.
• Paso 3 (Ajuste de Color): En la barra lateral derecha de Figma, localizas la sección
llamada "Fill" (Relleno). Haces clic sobre el cuadro cromático y seleccionas la
nueva tonalidad de la paleta de colores cartoon suaves y cálidos que deseas aplicar.
El vector cambiará de color instantáneamente.
• Paso 4 (Configuración de Exportación): Con el elemento modificado
seleccionado en el lienzo, bajas en la misma barra lateral derecha hasta la sección
"Export". Seleccionas obligatoriamente el formato PNG (puedes elegir escala 2x
o 3x para alta resolución en pantallas móviles Android) y te aseguras de que el
fondo de exportación sea transparente (sin color de fondo en el frame de Figma).
• Paso 5 (Guardado en el Proyecto): Haces clic en el botón Export y descargas el
archivo directamente en la ruta local de tu computadora que OpenCode lee:
/public/assets/sprites/hiroshi_vectorial.png.
📅 Intervención del Stack en cada Fase del Desarrollo
Así interactúan de forma secuencial y coordinada todas las tecnologías en las 4 fases de la
creación del videojuego:
🏁 Fase 1: Configuración Inicial e Infraestructura
1. En la Terminal (OpenCode): Inicializas el proyecto clonando la plantilla de
Phaser + Vite con TypeScript. Ejecutas el comando de OpenCode /init para que
el agente escanee el proyecto y cree el archivo AGENTS.md con las instrucciones
del stack técnico.
2. En la Nube (Supabase): Creas el proyecto PostgreSQL, obtienes las credenciales
API y las guardas en el archivo .env.local que OpenCode usará para aislar las
llaves del repositorio.
🕹️ Fase 2: Prototipado, Gráficos y Lógica de Juego
1. En el Diseño Visual: Descargas los bloques y personajes de Kenney.nl, adaptas los
colores vectoriales en la interfaz de Figma y guardas los archivos PNG
transparentes con alta fidelidad dentro de la carpeta
/public/assets/sprites/ y /backgrounds/.
2. En el Código (OpenCode + Phaser): Abres una sesión en OpenCode y le ordenas
mediante lenguaje natural: "Crea la escena RiverScene.ts en TypeScript
cargando las imágenes de las piedras del río y aplica el motor de físicas Arcade
para que Hiroshi pierda si toca el agua". OpenCode leerá tu AGENTS.md,
comprenderá el contexto de Phaser y escribirá los archivos TypeScript precisos.
3. En el Testeo Local (Vite): Al ejecutar npm run dev, Vite compila
instantáneamente el TypeScript a JavaScript y te provee un servidor web local para
verificar que los controles táctiles en pantalla y el movimiento parallax de las capas
del fondo respondan con fluidez absoluta.
🌐 Fase 3: Despliegue Web y Ciclo de Feedback (El Canal con tu Hijo)
1. En el Control de Versiones (GitHub): Una vez que un nivel o habilidad (como la
invocación de Kiki) queda lista en Panamá, haces un commit de Git. OpenCode
puede automatizar esto si se lo pides: !git add . && git commit -m
"feat: implementada habilidad Kiki" && git push origin
main.
2. En el Servidor de Integración (Vercel): Al recibir los cambios de GitHub, Vercel
despierta de inmediato en segundo plano. Ejecuta de manera autónoma el comando
npm run build de Vite, empaqueta la carpeta comprimida /dist y actualiza el
juego en la nube.
3. En las Pruebas de Campo (Supabase): Le avisas a tu hijo en Venezuela. Él abre
el link de Vercel en el navegador de su teléfono u ordenador de forma horizontal. A
medida que avanza y recolecta recompensas del dragón, el código de Phaser
interactúa de forma invisible con la base de datos de Supabase para registrar que el
progreso del jugador sea persistente.
📱 Fase 4: Compilación Nativa y Empaquetado para Android
1. En el Envoltorio Móvil (CapacitorJS): Cuando los 8 niveles de la historia han
sido validados por los tests web de tu hijo, ejecutas la compilación estática final de
Vite en OpenCode. Posteriormente, utilizas los comandos de Capacitor para
inyectar esa carpeta /dist optimizada de HTML/JS dentro del entorno nativo de
Android.
2. En la Compilación Final (Android Studio): Capacitor arranca la suite de Android
Studio en tu computadora. El compilador nativo lee los archivos web puros
empaquetados por Vite y genera el archivo ejecutable de Android de alta calidad
(.apk).
3. Entrega Offline: Le envías el archivo APK ligero a tu hijo por WhatsApp o Google
Drive. Debido a que Phaser cargará todos los gráficos vectoriales procesados
localmente desde el almacenamiento interno del teléfono, el juego correrá de
manera fluida a 60 FPS estables sin requerir conexión a internet para renderizar los
niveles.