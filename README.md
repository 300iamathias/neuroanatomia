# 🧠 NeuroAtlas

**Versión 7.3.0** · listo para subir a GitHub y desplegar en Vercel (incluye `.gitignore`, `package-lock.json` y `.nvmrc`) · **nuevo en v7: rediseño profesional de los diagramas de pares craneales (base del encéfalo) y médula espinal — ilustración con gradientes, cordones nerviosos reales y cerebelo con folias — los dos temas de pares craneales se unen en UNA sola tarjeta con subselector I–VI / VII–XII (también en Quiz y Tarjetas: un solo botón I–XII), y **v7.1: menú lateral fija tipo dashboard profesional** (grupos Estudio/Práctica/Análisis, colapsable, mini-perfil de nivel; en móvil, menú deslizable + barra inferior estilo app nativa, perfecto para la PWA instalada), **v7.2: identidad visual «Calma»** (tema claro por defecto + design tokens centralizados) y **v7.3: textos y legibilidad de la sección Práctica** (título «Práctica», sin etiquetas de unidades, mejor contraste y tamaños mínimos de texto).

Aplicación web interactiva para estudiar **neuroanatomía**: sistema límbico, lóbulos cerebrales, surcos y giros, **los 6 temas de la parte práctica** con un simulador para practicar, un **banco de preguntas para estudio** y un sistema completo de **gamificación** (XP, niveles, racha diaria y logros). Diseñada como herramienta de repaso para la práctica experimental de anatomía (ubicación e identificación + límites/relaciones + características y funciones).

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![React](https://img.shields.io/badge/React-19-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-4-teal)

## 🧭 Navegación (v7.1)

- **Escritorio**: sidebar fija a la izquierda con los modos agrupados en **Estudio** (Explorar, Tarjetas, Banco de preguntas), **Práctica** (Quiz, Práctica) y **Análisis** (Estadísticas). El ítem activo lleva su color de acento y barra lateral; abajo vive el mini-perfil con nivel, XP, racha, logros y progreso del atlas. Se colapsa a un rail de iconos con el botón del header.
- **Móvil / PWA**: topbar compacta con hamburguesa que abre un drawer con todo el menú + barra inferior de 5 pestañas estilo app nativa (Explorar, Tarjetas, Quiz, Práctica, Más), con safe-areas respetadas para la PWA instalada.

## 🎨 Identidad visual v7.2 «Calma»

- **Tema claro por defecto** (blanco cálido `#FAFBFC` + secciones `#F1F5F9`) con **interruptor claro/oscuro** persistente (oscuro azul grisáceo `#1B2433`, nunca negro).
- **Design tokens centralizados** en `src/app/globals.css`: cambia TODOS los colores de la app editando un solo bloque (`--primary`, `--success`, `--warning`, `--lavender`, `--destructive`, `--topic-*`…).
- **Psicología del color**: azul sereno `#4F8EF7` (confianza), verde menta `#34C79A` (progreso), ámbar `#FFB340` solo en detalles (racha/XP/logros), coral suave `#F27C7C` para errores («aprende de esto»), tarjetas de tema en pastel (rosa/azul/lavanda/menta/durazno).
- **Pantalla de bienvenida**: saludo amable, botón grande **«Continuar donde quedaste»** (recuerda tu última vista) y **meta diaria** (3 de 5 estructuras → configurable en `DAILY_GOAL`).
- **Plus Jakarta Sans**, esquinas 16–24px, sombras suaves, transiciones 150–250ms, foco visible por teclado, áreas táctiles ≥44px y diagramas que se adaptan a ambos temas.

## ✨ Funcionalidades

### 🗺️ Modo Explorar
- **Diagramas SVG interactivos dibujados a mano** de las 3 regiones:
  - **Sistema Límbico** (corte sagital): hipocampo, amígdala, tálamo, hipotálamo, cuerpo calloso, ganglios basales, giro cingulado, fórnix, cuerpos mamilares, núcleo accumbens, septum y más.
  - **Lóbulos Cerebrales** (vista lateral): frontal, parietal, temporal, occipital e ínsula, más cerebelo y tronco encefálico.
  - **Surcos y Giros** (vista lateral + corte medial): Rolando, Silvio, calcarino, parieto-occipital, giros precentral/postcentral, frontales, temporales, supramarginal, angular, lobulillo parietal superior y córtex insular.
  - **Pares craneales** (base del encéfalo, rediseñado en v7): una sola tarjeta con subselector **I–VI** / **VII–XII**. Ilustración nueva de la base del encéfalo con corteza de gradientes cálidos, quiasma óptico con sus nervios convergiendo, tallo encefálico con pedúnculos, protuberancia con fibras transversales, bulbo con pirámides y olivas, y cerebelo con folias y vermis — cada par sale dibujado de su punto anatómico real. Olfatorio, óptico, oculomotor, troclear, trigémino y abducens (I–VI); facial, vestibulococlear, glosofaríngeo, vago, accesorio e hipogloso (VII–XII) con sus datos clínicos (Parálisis de Bell, desviación de la lengua…).
  - **Médula espinal** (morfología + corte transversal, rediseñado en v7): médula blanco-rosada con intumescencias, cono medular, filum terminal y abanico de cauda equina dentro del saco dural; banda segmentaria C-T-L-S-Co, raíces con ganglios, plexos, y un corte transversal grande con mariposa de sustancia gris con volumen, vías verde/azul con flechas y chips de síndromes (transección, Brown-Séquard, central).
- Clic en cualquier estructura para ver su **función, características, dato clave para repasar y mnemotecnia**.

### 🩺 Modo Práctica (nuevo · pestaña «Práctica»)
Los **6 temas clásicos de la parte práctica**, con una sección exclusiva de **Límites y relaciones anatómicas**:
- **División del Sistema Nervioso**: árbol SNC → SNP → somático/autónomo → simpático/parasimpático.
- **Meninges y LCR**: duramadre, aracnoides, piamadre, espacio subaracnoideo y granulaciones (corte interactivo con seno sagital).
- **Cortes y Planos Anatómicos**: sagital, coronal, horizontal/axial, vocabulario de orientación y lectura de RM/TAC.
- **Áreas Funcionales de la Corteza**: M1, S1, Broca, Wernicke, visual, auditiva y prefrontal (con sus lesiones clásicas).
- **Ventrículos y LCR**: laterales, III, IV, acueducto de Silvio, plexos coroides y la ruta completa del LCR.
- **Tallo Cerebral**: mesencéfalo, protuberancia, bulbo, formación reticular y los 12 pares craneales.

#### 🎯 Simulador de práctica
Practica a tu ritmo, como si estuvieras en la práctica:
- Se proyecta una **imagen con 5 estructuras numeradas** (pines pulsantes 1-5, sin nombres).
- **Cronómetro de 15 minutos** para entrenar la agilidad.
- Escribes el nombre y se revela la respuesta correcta con **límites/relaciones + funciones**.
- **Autocorrección guiada por niveles de dominio**: 3.0 Dominada / 2.0 Casi / 1.0 En proceso / 0.0 Por repasar (puntaje hasta **15 puntos**).
- Temas individuales o **mezcla aleatoria**; revisión final estructura por estructura y mejor puntaje guardado.
- **Visible al entrar en la pestaña Práctica** (no hace falta navegar a ningún otro modo): el simulador está arriba y los 6 temas de estudio debajo, en la misma pantalla.

### 🃏 Modo Tarjetas (Flashcards)
- Tarjetas con volteo 3D: la cara frontal muestra el nombre, la trasera la función.
- Mazos por tema o mezclados, con barajado aleatorio (pares craneales I–XII en un solo mazo).

### 📝 Modo Quiz
- Simulador de práctica de 10 preguntas al azar de un banco de **44 preguntas** (con filtro para los temas del práctico y un botón único de pares craneales I–XII).
- Feedback inmediato con explicación de cada respuesta.

### 📚 Banco de preguntas
Banco completo para estudio: **79 preguntas de opción múltiple**, cada una con su respuesta correcta y explicación.
- **Repasar**: lista de todas las preguntas con **buscador por palabra clave** (ignora acentos y busca también en opciones y explicaciones) y **filtro por tema**: Generalidades, Médula espinal, Vías y tractos, Tronco y pares craneales, Meninges y LCR, Corteza y hemisferios y Sistema límbico.
- Elige una opción y sabes al instante si acertaste, con la explicación; o usa "Ver respuesta" / "Mostrar todas las respuestas" para leerlo como hoja de repaso.
- **Practicar**: las preguntas del filtro actual una por una (en orden aleatorio o del banco), con resultado final y acceso directo a repasar las falladas.
- Las preguntas acertadas quedan como **dominadas** (progreso guardado en el navegador); filtro "Solo pendientes" para concentrarte en lo que falta.
- El progreso del banco es independiente de la XP y los logros.

### 🎮 Gamificación (nuevo)
- **XP y 10 niveles neuro-temáticos**: de 🌱 *Neurona novata* a 👑 *Neuroanatomista legendario*.
- **Racha diaria 🔥**: estudia cada día para mantenerla viva (estilo Duolingo).
- **12 logros desbloqueables** con notificaciones animadas: desde *Primer destello* hasta *Práctica legendaria* (15/15 en la práctica simulada).
- **🎉 Confetti** al desbloquear logros, sacar 10/10 o 15/15.
- **Fondo neuronal animado**: neuronas y sinapsis vivas que reaccionan a tu cursor (respeta `prefers-reduced-motion`).
- **🎨 Tema "noche índiga"**: fondo azul-violeta profundo con brillos de aurora (fucsia, cian, violeta) y acento de color propio por pestaña (Explorar ámbar, Tarjetas violeta, Quiz fucsia, Banco cian, Práctica esmeralda), pensado con psicología del color para estudiar con calma y enfoque.
- **Botón compartir 📤**: comparte tu progreso en WhatsApp en un clic (+10 XP).
- **Instalable como app (PWA)**: manifest + íconos (incluye ícono *maskable* para Android) + service worker con soporte offline básico. En el celular: menú del navegador → **"Añadir a pantalla de inicio"** / **"Instalar app"**; en ordenador: icono de instalación en la barra de direcciones.
- Todo persiste en el navegador (localStorage), sin cuenta ni base de datos.

### 📊 Estadísticas (nuevo en v4)
Dos capas de métricas, pensadas para no comprometer la privacidad de nadie:

**1. Tu panel personal (pestaña "Estadísticas")** — funciona siempre, sin configurar nada:
- **Visitas**: cuántas veces has entrado (sesión nueva si pasan 30 min sin actividad).
- **Tiempo total y tiempo de hoy** que dedicas a la app.
- **¿Dónde pasa tu tiempo?**: barras con el tiempo acumulado por pestaña (Explorar, Tarjetas, Quiz, Banco, Práctica).
- **Tus últimos 14 días**: calendario de constancia con los días que estudiaste.
- Todo se guarda **solo en tu navegador** (localStorage) y puedes borrarlo con un clic; no afecta a tu XP, logros ni progreso.

**2. Visitantes reales con Google Analytics 4 (opcional)** — para saber cuánta gente entra, cuánto se queda y qué pestañas usan:
1. Crea una cuenta gratis en [analytics.google.com](https://analytics.google.com) → **Admin → Crear propiedad** → nombre "NeuroAtlas", zona horaria, moneda.
2. Elige **Web** → crea el **flujo de datos** con la URL de tu web (ej. `https://neuroatlas.vercel.app`) → obtienes un **ID de medición** con formato `G-XXXXXXXXXX`.
3. En Vercel: **tu proyecto → Settings → Environment Variables → Add**:
   - Name: `NEXT_PUBLIC_GA_ID` · Value: `G-XXXXXXXXXX` · Environments: Production, Preview.
4. **Redespliega** (Deployments → ⋯ → Redeploy) para que la variable surta efecto.
5. En tu panel de GA4 verás (informes):
   - **Usuarios activos y sesiones** (cuánta gente entra) — Informes → Tiempo real / Adquisición.
   - **Duración media de la sesión** (cuánto se quedan) — Informes → Interacción → Descripción general.
   - **Qué pestañas usan** — Informes → Interacción → Eventos: el evento **`tab_view`** se dispara cada vez que alguien abre una pestaña (Explorar, Tarjetas, Quiz, Banco, Práctica, Estadísticas).
   - Consejo: en **Admin → Definiciones personalizadas** puedes marcar `tab` como dimensión para verlo desglosado como si fuera una página.
6. (Opcional) Para que las imágenes al compartir la web salgan con tu dominio real, añade también `NEXT_PUBLIC_SITE_URL = https://tu-dominio.vercel.app`.

Sin `NEXT_PUBLIC_GA_ID` la app **no carga ningún script de Google**: cero rastreo, cero cookies de terceros. GA4 funciona con IP anonimizada y no guarda datos personales ni las respuestas de los usuarios.

El progreso (71 estructuras estudiables) se guarda en el navegador (localStorage), no requiere cuenta ni base de datos.

## 🛠️ Tecnologías

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS 4** + shadcn/ui (New York)
- **Framer Motion** para animaciones + **canvas-confetti**
- Canvas 2D para el fondo neuronal
- SVG interactivo (accesible con teclado y ARIA)
- PWA manifest (instalable en el celular)

## 🚀 Ejecutar en local

```bash
npm install        # o: npm ci  (usa el package-lock incluido)
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Necesitas Node.js 20 o superior (el proyecto incluye `.nvmrc` con la versión 24).

## ☁️ Desplegar en Vercel (con GitHub)

Este paquete trae todo lo necesario para el flujo git → Vercel: `.gitignore` (evita subir `node_modules`), `package-lock.json` (instalación reproducible) y `.nvmrc` (versión de Node).

**1. Crea el repositorio y sube el código** (desde la carpeta del proyecto):

```bash
git init
git add .
git commit -m "NeuroAtlas v3"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/neuroatlas.git
git push -u origin main
```

> Con `git add .` el `.gitignore` excluye automáticamente `node_modules`, `.next`, `.env` y `.vercel`. Si quieres comprobarlo antes de subir: `git status` (no debe listar `node_modules/`).

**2. Conecta Vercel**:
1. Entra a [vercel.com](https://vercel.com) → **Add New → Project** → importa el repositorio.
2. Vercel detecta Next.js solo: **no toques nada** — no necesita variables de entorno ni base de datos (la app es estática y guarda el progreso en el navegador).
3. **Deploy** y en un minuto tienes la URL pública.

**3. Actualizar la web** cada vez que cambies algo:

```bash
git add .
git commit -m "lo que cambiaste"
git push
```

Vercel reconstruye y publica automáticamente con cada push a `main`.

## 📁 Estructura

```
src/
├── app/                  # Página principal (5 pestañas + header gamificado)
├── components/
│   ├── achievements-dialog.tsx  # Grid de logros (12 medallas)
│   ├── brain-diagrams.tsx    # Diagramas SVG (límbico, lóbulos, surcos/giros)
│   ├── extra-diagrams.tsx    # Diagramas SVG de los 6 temas del práctico + pines para la práctica
│   ├── explore-view.tsx      # Modo explorar
│   ├── flashcards-view.tsx   # Modo tarjetas
│   ├── neural-background.tsx # Fondo animado de neuronas y sinapsis
│   ├── question-bank-view.tsx # Banco de preguntas (repasar + practicar)
│   ├── quiz-view.tsx         # Modo quiz
│   ├── stats-view.tsx        # Pestaña Estadísticas (visitas, tiempo, modos)
│   └── units-view.tsx        # Modo práctico (estudiar + simular práctica)
└── lib/
    ├── anatomy-data.ts       # Contenido: 34 estructuras + 28 preguntas
    ├── analytics.ts          # Google Analytics 4 opcional (NEXT_PUBLIC_GA_ID)
    ├── confetti.ts           # Presets de confetti (burst / party)
    ├── gamification.ts       # Motor: XP, niveles, racha, logros
    ├── neuro-extra-data.ts   # Contenido: 37 estructuras de los 6 temas de la parte práctica + 16 preguntas
    ├── question-bank-data.ts # Banco de estudio: 79 preguntas con explicación, por tema
    └── usage-stats.ts        # Estadísticas de uso locales (sesiones, tiempo, pestañas)
```

---

Hecho con 🧠 y ❤️ por Mathias · acceso para compañeros: **1 dólar** 😄 (por ahora paguen con estudio).
