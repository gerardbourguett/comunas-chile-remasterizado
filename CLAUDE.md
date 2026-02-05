# CHILELE - Adivina la Comuna

## Descripcion del Proyecto

Juego web estilo Wordle geografico donde el jugador debe adivinar una comuna de Chile.
Tras cada intento se revelan 5 indicadores (region, provincia, poblacion, IDH, capital)
y un sistema GPS con distancia y direccion que se desbloquea al acertar region + provincia.

## Stack Tecnologico

- **Framework:** React 19 + TypeScript (strict mode)
- **Build:** Vite 7 con HMR
- **Estilos:** Tailwind CSS 4 (utility-first, cartografia vintage theme)
- **Animaciones:** Framer Motion
- **UI Components:** Headless UI (Combobox accesible)
- **Utilidades CSS:** clsx + tailwind-merge
- **PWA:** vite-plugin-pwa (autoUpdate, standalone)
- **Package Manager:** Bun

## Comandos

```bash
bun dev          # Servidor de desarrollo
bun run build    # Build de produccion (tsc -b && vite build)
bun run lint     # Linting con ESLint
bun run preview  # Preview del build de produccion
```

## Arquitectura del Proyecto

```
src/
  components/      # Componentes React de UI
    ComunaImage    # Renderiza SVG del mapa de la comuna con animaciones
    GuessInput     # Combobox de busqueda con filtrado en tiempo real
    GuessRow       # Fila de intento con 5 indicadores + GPS
    HelpModal      # Modal con reglas del juego
  hooks/
    useGame        # Hook principal: estado del juego, logica de adivinanza
  utils/
    geography      # Haversine distance, bearing, escala de temperatura
  types.ts         # Interfaces: Comuna, Guess, GameStatus
  App.tsx          # Layout principal, orquesta componentes
  index.css        # Estilos globales + imports Tailwind

public/
  comunas/         # 347 SVGs vectoriales organizados por codigo CUT
  data/
    comunas.json   # Dataset principal (340+ comunas con metadatos)
```

## Convenciones de Codigo

### General
- Idioma del codigo: **Ingles** para variables, funciones y componentes
- Idioma del contenido/UI: **Espanol** (textos visibles al usuario)
- TypeScript strict mode habilitado
- Componentes funcionales con hooks
- No usar class components

### Estilos
- Usar Tailwind CSS utility classes directamente en JSX
- Usar `clsx()` + `twMerge()` para clases condicionales
- Theme cartografia vintage: fondo parchment (#F2EBD9), textos navy (#1B2A4A)
- Paleta: parchment, parchment-light, parchment-dark, navy, terracotta, gold, forest, sepia, ink
- Tipografia: Playfair Display (headers), Lora (body), JetBrains Mono (numeros)
- Tokens: `font-display`, `font-body`, `font-mono`
- Stamps CSS para checks (no emojis): `.stamp-correct`, `.stamp-wrong`, `.stamp-partial`
- Direcciones cardinales con texto: N, NE, E, SE, S, SO, O, NO (no emojis)

### Componentes
- Un componente por archivo
- Props tipadas con interfaces (no inline types)
- Animaciones con Framer Motion (`motion.div`)
- Componentes accesibles via Headless UI

### Datos
- Codigo CUT de 5 digitos: `RRPCC` (Region-Provincia-Comuna)
- RR = region (01-16), P = provincia, CC = comuna (01 = capital)
- Dataset en JSON, se carga via fetch en useGame

### Git
- Mensajes de commit en espanol
- Rama principal: `main`

## Logica del Juego

### Indicadores por intento
1. **Region:** match exacto del codigo de region (2 primeros digitos CUT)
2. **Provincia:** match exacto del codigo de provincia (3 primeros digitos CUT)
3. **Poblacion:** comparacion numerica (mayor/menor/igual)
4. **IDH:** match del nivel (Alto, Medio, Bajo)
5. **Capital:** si termina en "01" = capital regional

### Sistema GPS
- Se desbloquea cuando region Y provincia son correctas
- Muestra texto direccional (N, NE, E, SE, S, SO, O, NO) + distancia en km
- Escala de temperatura (colores vintage):
  - < 20 km = burning (terracotta)
  - 20-80 km = hot (gold)
  - 80-200 km = warm (gold/40)
  - 200-500 km = cold (navy/20)
  - > 500 km = frozen (sepia/40)

### Victoria
- Match exacto del codigo CUT completo
- Overlay "TERRITORIO DESCUBIERTO" con vintage-frame + boton "NUEVA EXPEDICION"
