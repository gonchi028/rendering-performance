# Rendering Performance Demo

Comparativa de rendimiento entre estrategias de rendering de React: **CSR**, **SSR**, **RSC** y **RSC + Streaming**, implementadas como variantes dentro de una única aplicación Next.js App Router.

Basado en el artículo ["React Server Components: Do They Really Improve Performance?"](https://www.developerway.com/posts/react-server-components-performance) de Nadia Makarevich (developerway.com).

---

## Descripción del Proyecto

Este proyecto reemplaza la configuración original del artículo (3 proyectos separados con distintos build systems) con una **única aplicación Next.js** que utiliza route groups para alojar todas las variantes lado a lado. Cada variante es accesible mediante una URL diferente, sin necesidad de cambiar código para alternar entre ellas:

```
http://localhost:3000/csr/inbox        → Client-Side Rendering
http://localhost:3000/ssr/inbox        → Server-Side Rendering (props)
http://localhost:3000/ssg/inbox        → Static Site Generation
http://localhost:3000/ssg-isr/inbox    → SSG + Incremental Static Regeneration
http://localhost:3000/rsc/inbox        → React Server Components
http://localhost:3000/rsc-stream/inbox → RSC + Suspense Streaming
```

### ¿Por qué esta arquitectura?

| Proyecto original | Este proyecto |
|---|---|
| 3 proyectos separados con 3 build systems (Vite, Next Pages, Next App Router) | 1 proyecto Next.js, 1 build system |
| Dashboard JSX copiado en 4 archivos | 1 componente compartido `DashboardContent` |
| Sidebar triplicado | 1 componente compartido `SidebarContent` |
| Cambio de modo SSR via comment/uncomment | Diferentes rutas URL, cero cambios de código |
| Routing implementado 3 formas distintas | 1 App Router unificado |
| `"use client"` esparcido en librería compartida | Separación limpia server/client por ubicación de archivo |
| API URLs harcodeadas | Variable de entorno centralizada `NEXT_PUBLIC_API_URL` |
| `<Suspense>` streaming comentado en el original | Streaming como variante de primera clase |

---

## Stack Tecnológico

- **Next.js 16.2** (App Router, Turbopack)
- **React 19.2**
- **Tailwind CSS 4**
- **Radix UI** (checkbox, collapsible, dialog, dropdown-menu, switch, tabs, toast, tooltip)
- **date-fns** (formateo de fechas)
- **Puppeteer** (tests de rendimiento automatizados)

---

## Estructura del Proyecto

```
src/
  app/
    layout.tsx                              # Root layout
    page.tsx                                # Landing page con links a todas las variantes

    api/                                    # API routes (reemplaza el backend Hono separado)
      sidebar/route.ts                      # GET /api/sidebar (100ms delay)
      statistics/route.ts                   # GET /api/statistics (700ms delay)
      messages/route.ts                     # GET /api/messages (1000ms delay)

    csr/                                    # Client-Side Rendering
      layout.tsx                            # "use client" wrapper
      page.tsx                              # Dashboard
      inbox/page.tsx                        # Inbox
      settings/page.tsx                     # Settings
      login/page.tsx                        # Login

    ssr/                                    # Server-Side Rendering (props)
      layout.tsx                            # Server component, fetch sidebar, pasa via props
      page.tsx                              # Dashboard (fetch server-side)
      inbox/page.tsx                        # Inbox
      settings/page.tsx                     # Settings
      login/page.tsx                        # Login

    ssg/                                    # Static Site Generation
      layout.tsx                            # Sidebar importado directamente (sin fetch)
      page.tsx                              # Dashboard (data importada, sin async)
      inbox/page.tsx                        # Inbox (data importada, sin async)
      settings/page.tsx                     # Settings
      login/page.tsx                        # Login

    ssg-isr/                                # SSG + Incremental Static Regeneration
      layout.tsx                            # Sidebar con fetch + revalidate (60s)
      page.tsx                              # Dashboard (fetch con revalidate)
      inbox/page.tsx                        # Inbox (fetch con revalidate)
      settings/page.tsx                     # Settings
      login/page.tsx                        # Login

    rsc/                                    # React Server Components (sin streaming)
      layout.tsx                            # Async server component
      page.tsx                              # Dashboard (async fetch)
      inbox/page.tsx                        # Inbox
      settings/page.tsx                     # Settings
      login/page.tsx                        # Login

    rsc-stream/                             # RSC + Suspense Streaming
      layout.tsx                            # Shell inmediato, sidebar en <Suspense>
      page.tsx                              # Dashboard con <Suspense> boundaries
      inbox/page.tsx                        # Inbox (sidebar & messages stream independientes)
      settings/page.tsx                     # Settings
      login/page.tsx                        # Login

  components/
    content/                                # Componentes de contenido compartidos
      dashboard-content.tsx                 # Grid de cards + tabla de estadísticas
      sidebar-content.tsx                   # Items de navegación del sidebar
      message-list-content.tsx              # Lista de mensajes interactiva
      settings-content.tsx                  # Tabs de configuración
      login-content.tsx                     # Formulario de login
      skeletons/                            # Skeleton loaders para cada sección
        skeletons.tsx

    data-fetching/                          # Hooks de data fetching (CSR)
      use-sidebar.ts                        # useState + useEffect + fetch
      use-messages.ts                       # useState + useEffect + fetch
      use-statistics.ts                     # useState + useEffect + fetch

    sidebar/                                # Variantes de sidebar
      sidebar-csr.tsx                       # "use client" — usa hook use-sidebar
      sidebar-ssr-props.tsx                 # "use client" — recibe data via props
      sidebar-server.tsx                    # Server Component — async fetch
      sidebar-streaming.tsx                 # Server Component — wrapper con Suspense
      sidebar-static.tsx                    # Server Component — importa data directamente (SSG)
      sidebar-isr.tsx                       # Server Component — fetch con revalidate (ISR)

    layouts/
      app-layout.tsx                        # Layout shell compartido (sidebar + header + content)

    ui/
      cn.ts                                 # Utility para clases CSS
      icons.tsx                             # Iconos SVG inline
      toggle.tsx                            # Toggle switch interactivo

  data/
    sidebar.ts                              # Datos del sidebar
    statistics.ts                           # Datos de estadísticas (40 filas)
    messages.ts                             # Datos de mensajes (8 items)

  lib/
    isr-fetch.ts                            # Helper de fetch para ISR (fallback a datos locales en build time)

scripts/
  perf-test.mjs                             # Script de tests de rendimiento automatizado (LCP, FCP, TTFB, CLS, INP)
```

---

## Cómo Funciona Cada Variante

### 1. CSR — Client-Side Rendering

- Layout y páginas usan `"use client"`
- Data fetching via `useEffect` + `fetch` después de que JS carga
- Skeleton loaders mientras carga la data
- Equivalente al comportamiento del `client-fetch` original (Vite SPA)

### 2. SSR — Server-Side Rendering (props)

- Layout es server component, fetch data del sidebar en servidor
- Cada página es async server component que hace fetch y pasa data como props a componentes client
- `export const dynamic = "force-dynamic"` para simular `getServerSideProps`
- Data embebida en HTML para hydration
- Equivalente al comportamiento del `next-pages` original

### 3. SSG — Static Site Generation

- Layout y páginas son server components sincrónicos (no async)
- Data importada directamente desde `src/data/` (sin fetch, sin delay)
- No hay `force-dynamic` — las páginas se generan estáticamente en build time
- TTFB mínimo: el servidor devuelve HTML estático sin procesamiento
- Ideal para contenido que no cambia entre requests

### 4. SSG-ISR — Incremental Static Regeneration

- Páginas prerenderizadas en build time (`○ Static, Revalidate 1m` en la salida de `next build`)
- `export const revalidate = 60` (sin `force-dynamic`, que anularía el prerender)
- Fetch con `next: { revalidate: 60 }` vía `src/lib/isr-fetch.ts`, que en build time (servidor no disponible) cae al módulo de datos local para que el prerender tenga éxito, y en runtime sirve data fresca desde la API
- La primera request sirve la página estática prerenderizada (TTFB ~0-10ms)
- En background, Next.js regenera la página si pasaron más de 60s desde la última generación
- Balance entre velocidad de SSG y frescura de datos de SSR

> **Nota sobre la validez del benchmark:** una versión anterior usaba `export const dynamic = "force-dynamic"` junto a `revalidate`, lo que hacía que las páginas ISR se marcaran como `ƒ Dynamic` (renderizadas bajo demanda, no prerenderizadas). Es decir, la variante "ISR" en realidad se comportaba como SSR con caché de fetch. El `force-dynamic` fue removido y las páginas ahora prerenderizan correctamente como `○ Static`.

### 5. RSC — React Server Components (sin streaming)

- Componentes async server que hacen fetch directamente
- Sin Suspense boundaries — espera toda la data antes de enviar
- Client components solo donde hay interactividad
- Equivalente al `next-app-router` original (non-streaming)

### 6. RSC + Streaming — Suspense Streaming

- Shell HTML inmediato (TTFB rápido ~9ms)
- Cada sección envuelta en su propio `<Suspense>`:
  - Sidebar: carga en ~100ms, stream independiente
  - Content: carga en 700-1000ms, stream independiente
- Skeleton loaders como fallback
- Máxima performance percibida: el usuario ve el shell de inmediato y el contenido llega progresivamente
- Variante nueva, no testeada adecuadamente en el proyecto original

---

## Instalación y Uso

### Prerequisitos

- Node.js 18+
- pnpm

### Instalación

```bash
pnpm install
```

### Desarrollo

```bash
pnpm dev
```

Navegar a `http://localhost:3000` para ver la landing page con links a todas las variantes.

### Build

```bash
pnpm build
```

> **Nota:** La build genera las páginas SSG estáticas en build time. Las variantes SSR, RSC y SSG-ISR usan `force-dynamic` y se generan bajo demanda en cada request. No se necesita un servidor corriendo durante la build.

### Run de producción

```bash
pnpm start
```

Esto inicia el servidor de producción en `http://localhost:3000`.

### Para acceder via HTTPS (requerido para medir rendimiento con HTTP/2)

```bash
# Instalar Caddy si no está instalado
brew install caddy

# Iniciar reverse proxy (en otro terminal)
caddy reverse-proxy --to :3000
```

Luego acceder via `https://localhost`.

### Flujo completo para tests de rendimiento

```bash
# 1. Build de producción
pnpm build

# 2. Iniciar servidor de producción
pnpm start &

# 3. (Opcional) Iniciar Caddy para HTTPS/HTTP2
caddy reverse-proxy --to :3000 &

# 4. Ejecutar tests
pnpm perf:4g
```

---

## Tests de Rendimiento

### Configuración Manual (Chrome DevTools)

1. Abrir Chrome DevTools → tab Performance
2. CPU: **6x slowdown**
3. Network: **Slow 4G**
4. Usar proxy HTTP/2: `caddy reverse-proxy --to :3000`
5. Acceder via `https://localhost/{variant}/{page}`
6. Grabar: **LCP**, **Sidebar visible**, **Messages visible**, **Toggle interactive**
7. Tomar mediana de 3-5 grabaciones

### Script Automatizado

El proyecto incluye un script de Puppeteer que automatiza todo el proceso:

```bash
# Test completo (Slow 4G, 6x CPU, 3 runs, mediana)
pnpm perf:4g

# Con Slow 3G (más agresivo)
pnpm perf:3g

# Debug rápido (sin throttling, 1 run)
pnpm perf:debug
```

#### Opciones del script

```bash
node scripts/perf-test.mjs [opciones]

Opciones:
  --url <url>          URL base (default: https://localhost)
  --runs <n>           Cantidad de runs por página (default: 3, usa mediana)
  --cpu <rate>         Multiplicador de CPU throttle (default: 6)
  --network <preset>   Preset de red: Slow3G | Slow4G | Fast3G (default: Slow4G)
  --no-throttle        Desactivar todo throttling
  --timeout <secs>     Timeout de navegación por página (default: 60)
  --help               Mostrar ayuda
```

#### Qué mide el script

Para cada una de las 12 páginas (6 variantes × 2 páginas):

| Métrica | Descripción |
|---|---|
| **LCP** | Largest Contentful Paint — cuando el contenido principal es visible |
| **FCP** | First Contentful Paint — cuando el primer contenido es visible |
| **TTFB** | Time to First Byte — tiempo hasta recibir el primer byte del servidor |
| **CLS** | Cumulative Layout Shift — estabilidad visual del layout |
| **INP** | Interaction to Next Paint — peor latencia de interacción (click → paint). Se mide clickeando el toggle del header 3 veces y registrando la latencia click-to-paint vía doble `requestAnimationFrame` |
| **DCL** | DOMContentLoaded — cuando el HTML fue parseado completamente |
| **Load** | Load event — cuando todos los recursos terminaron de cargar |
| **DOMInteractive** | Cuando el DOM está listo para interacción |

> **Nota sobre INP:** Chrome headless no emite entradas `event` del PerformanceObserver para input sintetizado por Puppeteer (solo input de hardware real las genera). Por eso INP se mide como latencia click-to-paint: un listener en el toggle registra el tiempo desde el click hasta el siguiente frame pintado (doble RAF), lo que captura la misma cantidad que INP (input delay + procesamiento + presentación). El valor reportado es el peor de 3 interacciones por run.

El script genera 7 tablas de resultados:

1. **Primera Visita** — métricas Core Web Vitals sin cache
2. **Visitante Recurrente** — métricas Core Web Vitals con cache
3. **Cache Impact** — comparación directa Δ% primera visita vs recurrente
4. **Variant Comparison (primera visita)** — promedios agregados por variante
5. **Variant Comparison (recurrente)** — promedios agregados por variante
6. **LCP Breakdown** — desglose TTFB vs Render Delay
7. **Resource Breakdown** — archivos JS, CSS, fetches y tamaños

> **Nota sobre tamaños de recursos:** el flag `--disable-web-security` zeroa los campos `transferSize`/`encodedBodySize` de recursos cross-origin (los que pasan por el proxy de Caddy) en el Performance Timeline, haciendo que todos los tamaños reporten 0. Por eso se omitió ese flag y se usa `--ignore-certificate-errors` por sí solo, que es suficiente para el proxy con certificado self-signed. Los tamaños ahora se reportan correctamente (con fallback a `encodedBodySize` cuando `transferSize` es 0).

Los resultados crudos se exportan a `perf-results.json` (contiene `uncached` y `cached` como arrays separados, e incluye `INP`, `interactionCount`, `cssTransferSize` y `totalTransferSize` además de las métricas anteriores).

---

## Endpoints de API (latencia simulada)

Todos los endpoints simulan latencia con `setTimeout`:

| Endpoint | Delay | Descripción |
|---|---|---|
| `GET /api/sidebar` | 100ms | Items de navegación del sidebar |
| `GET /api/statistics` | 700ms | Tabla de estadísticas del dashboard (40 filas) |
| `GET /api/messages` | 1000ms | Mensajes del inbox (8 items) |

---

## Resultados de Referencia

Los siguientes resultados fueron obtenidos con **CPU 6x slowdown**, **Slow 4G**, **HTTP/2 via Caddy**, **Next.js 16.2.6**, **React 19.2.4**, mediana de 3 runs, Puppeteer headless.

El script ejecuta automáticamente cada página en dos modos: **primera visita** (cache deshabilitado) y **visitante recurrente** (cache habilitado, warmup navigation previa). Además de LCP/FCP/TTFB/CLS, se mide **INP** (latencia click→paint del toggle del header, peor de 3 interacciones por run).

### Primera Visita (sin cache)

| Variante | Avg LCP | Avg TTFB | TTFB % | Render % | Avg INP | Avg DCL | Avg Load |
|---|---|---|---|---|---|---|---|
| CSR | 0.82s | 0.02s | 3% | 97% | 0.03s | 0.68s | 1.54s |
| SSR | 1.50s | 0.88s | 59% | 41% | 0.03s | 1.41s | 2.24s |
| **SSG** | **0.81s** | **0.02s** | **3%** | **97%** | 0.03s | **0.67s** | 1.53s |
| SSG-ISR | 0.82s | 0.02s | 3% | 97% | 0.02s | 0.67s | 1.53s |
| RSC | 1.51s | 0.88s | 58% | 42% | 0.03s | 1.41s | 2.24s |
| **RSC+Stream** | **0.86s** | **0.03s** | **3%** | **97%** | 0.02s | 1.07s | 1.57s |

### Visitante Recurrente (con cache)

| Variante | Avg LCP | Avg TTFB | Avg INP | Avg DCL | Avg Load |
|---|---|---|---|---|---|
| CSR | 0.26s | 0.00s | 0.03s | 0.19s | 0.26s |
| SSR | 0.98s | 0.86s | 0.02s | 0.99s | 0.99s |
| **SSG** | 0.30s | 0.00s | 0.02s | 0.25s | 0.29s |
| SSG-ISR | 0.29s | 0.00s | 0.03s | 0.25s | 0.29s |
| RSC | 0.98s | 0.86s | 0.02s | 0.99s | 0.99s |
| **RSC+Stream** | **0.24s** | **0.01s** | 0.03s | 0.90s | 0.90s |

### Impacto del Cache (Δ% primera visita → recurrente)

| Variante | Δ LCP | Δ TTFB | Interpretación |
|---|---|---|---|
| CSR | **-68%** | -90% | JS/CSS en cache elimina la mayor parte del render delay |
| SSR | -34% | -2% | Cache ayuda con assets pero servidor debe fetchear data cada vez |
| SSG | -64% | -90% | Assets estáticos en cache, HTML ya es rápido |
| SSG-ISR | -64% | -88% | Similar a SSG — ISR cache del servidor + browser cache |
| RSC | -35% | -2% | Idéntico a SSR — servidor fetchea data en cada request |
| RSC+Stream | **-72%** | -79% | JS en cache + shell inmediato = mejor LCP con cache |

### Desglose LCP: TTFB vs Render Delay (primera visita)

| Variante | Dashboard LCP | Dashboard TTFB | Inbox LCP | Inbox TTFB |
|---|---|---|---|---|
| CSR | 0.80s (TTFB 3%) | 0.02s | 0.83s (TTFB 3%) | 0.02s |
| SSR | 1.36s (TTFB 54%) | 0.73s | 1.64s (TTFB 63%) | 1.03s |
| SSG | 0.80s (TTFB 3%) | 0.02s | 0.82s (TTFB 3%) | 0.02s |
| SSG-ISR | 0.80s (TTFB 3%) | 0.02s | 0.83s (TTFB 3%) | 0.02s |
| RSC | 1.36s (TTFB 54%) | 0.73s | 1.65s (TTFB 62%) | 1.03s |
| RSC+Stream | 0.85s (TTFB 3%) | 0.03s | 0.86s (TTFB 3%) | 0.03s |

### Recursos por Variante (primera visita)

| Variante | JS Files | JS Size | CSS Files | Fetches | HTML Size | Total Recursos |
|---|---|---|---|---|---|---|
| CSR | 11 | 161KB | 4 | 18 | 3.5KB | 33 |
| SSR | 8 | 154KB | 4 | 7 | 11.4KB | 20 |
| SSG | 10 | 158KB | 4 | 16 | 8.2KB | 30 |
| SSG-ISR | 10 | 158KB | 4 | 16 | 8.1KB | 30 |
| RSC | 8 | 153KB | 4 | 7 | 13.1KB | 20 |
| RSC+Stream | 8 | 153KB | 4 | 7 | 15.2KB | 20 |

### Interpretación

- **SSG**: LCP más bajo en primera visita (0.81s). No hay fetch, no hay delay del servidor — HTML estático servido directamente. Ideal para contenido que no cambia frecuentemente.
- **RSC+Stream**: Segundo mejor LCP (0.86s) con TTFB bajo (0.03s). El shell HTML se envía inmediatamente con skeleton loaders, y el contenido real llega progresivamente via streaming. Con cache, obtiene el mejor LCP absoluto (0.24s).
- **CSR**: TTFB rápido (shell vacío) pero render delay alto (97%). El browser debe descargar JS, ejecutarlo, y hacer fetch de la API. Sin embargo, con cache el LCP baja 68% (0.82s → 0.26s).
- **SSR/RSC**: TTFB alto (~0.73-1.03s) porque el servidor espera la data antes de enviar HTML. Sin streaming, ambos son idénticos en rendimiento. El cache apenas reduce el TTFB (2%) porque el servidor debe procesar cada request.
- **SSG-ISR**: Comportamiento prácticamente idéntico a SSG (prerenderizado en build time, TTFB ~0.02s). Con `revalidate = 60s`, la página se regenera en background si pasaron más de 60s. Las páginas se sirven como archivos estáticos prerenderizados (`○ Static, Revalidate 1m` en `next build`), no como renders bajo demanda.
- **INP**: Todas las variantes presentan INP entre 0.02s y 0.03s, muy por debajo del umbral "bueno" de 200ms de Core Web Vitals. No se observan diferencias significativas entre estrategias porque la interactividad medida (toggle del header) es trivial y se hidrata rápido en todos los casos. Para detectar diferencias reales en INP sería necesario un escenario con hidratación pesada o interacciones más complejas.
- **Bundle size**: CSR envía el bundle más grande (161KB de JS), mientras que RSC/RSC+Stream envían ~153KB (-5%). La diferencia es modesta porque la mayoría de los componentes son compartidos y solo el código server-only se elimina del cliente.

### Comparación con el artículo original (Next.js 15, React 18)

| Variante | Artículo LCP (1st visit) | Este proyecto LCP (1st visit) | Diferencia |
|---|---|---|---|
| CSR | 4.1s | 0.82s | **-80%** |
| SSR (server data) | 1.78s | 1.50s | **-16%** |
| RSC+Stream | 1.28s | 0.86s | **-33%** |

La mejora se debe a [Next.js 16.2](https://nextjs.org/blog/next-16-2) (Turbopack, optimizaciones de rendimiento) + React 19 (mejor bundling, hydration más rápida). Los **patrones arquitectónicos relativos se mantienen idénticos**: SSG más rápido, RSC+Stream mejor rendimiento percibido para contenido dinámico, SSR/RSC sin streaming penalizados por TTFB alto.

---

## Créditos

- Artículo original y repo base: [artículo](https://www.developerway.com/posts/react-server-components-performance), [repo](https://github.com/developerway/react-server-components) por Nadia Makarevich
