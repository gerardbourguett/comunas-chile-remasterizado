# CHILELE - Interface Design System

## Direction & Feel

**Domain:** Cartografía antigua chilena, expediciones territoriales, navegación por brújula, documentos históricos, sellos vintage

**Product World:** Juego educativo geográfico estilo Wordle que enseña sobre las comunas de Chile mediante un sistema de pistas progresivas (región, provincia, población, IDH, capital) + brújula GPS desbloqueada al acertar región y provincia.

**User:** Chilenos de 15-40 años, curiosos geográficamente, jugadores casuales que disfrutan aprender mientras juegan. Momento de uso: pausas de 5-10 minutos durante el día, desde móvil o desktop.

**Feel:** Cálido y nostálgico como mapas antiguos, educativo sin ser académico, celebratorio de la geografía chilena. Cada interacción debe sentirse como descubrir un territorio en un mapa antiguo.

**Signature Elements:**
1. **Sistema de temperatura cartográfica** (burning/hot/warm/cold/frozen) con colores vintage terracotta-gold-sepia
2. **Estampas circulares rotadas** en lugar de checkboxes modernas (stamp-check)
3. **Animación de sellado secuencial** que cuenta una narrativa (stagger delays)
4. **Confeti vintage** con símbolos ornamentales (✦ ❋ ✺) en lugar de círculos genéricos
5. **Sistema de brújula desbloqueada** con animación de revelación dramática

---

## Color System

### Primitives

**Foreground (Text Hierarchy):**
- Primary: `navy` (#1B2A4A) - Headlines, primary text
- Secondary: `ink` (#3B2F20) - Body text, labels
- Tertiary: `ink/60` - Supporting text
- Muted: `ink/30-40` - Placeholders, disabled states

**Background (Surface Elevation):**
- Base: `parchment` (#F2EBD9) - App canvas
- Elevated: `parchment-light` (#FAF6ED) - Cards, main container
- Inset: `parchment-dark` (#E8DFC8) - Input backgrounds, stat displays

**Border Progression:**
- Subtle: `sepia/30-40` - Internal divisions
- Default: `sepia/60` - Card borders
- Strong: `sepia` (#C8BBA8) - Interactive hover states
- Accent: `gold/50-60` - Focus rings, active states

**Brand & Semantic:**
- Brand Primary: `gold` (#C4943A) - CTAs, highlights, pistas
- Success: `forest` (#2D5F3E) - Correct checks, GPS unlocked
- Warning/Partial: `gold` - Arrows up/down, partial matches
- Destructive: `terracotta` (#B84C35) - Wrong checks, loss state

**Temperature Scale (Signature):**
- Burning (<20km): `terracotta` bg, `parchment-light` text
- Hot (20-80km): `gold` bg, `ink` text
- Warm (80-200km): `gold/40` bg, `navy` text
- Cold (200-500km): `navy/20` bg, `navy` text
- Frozen (>500km): `sepia/40` bg, `ink/50` text

---

## Typography

**Font Stack:**
- Display: Playfair Display (serif) - Headlines, títulos, UI labels
- Body: Lora (serif) - Textos de contenido, descripciones
- Mono: JetBrains Mono - Números, distancias, códigos CUT, stats

**Hierarchy:**
- H1 (Title): `font-display text-4xl md:text-6xl font-black tracking-tight`
- H2 (Modal Titles): `font-display text-3xl md:text-4xl font-black tracking-tight`
- Body: `font-body text-base`
- Labels/UI: `font-display text-xs uppercase tracking-wider font-bold`
- Data/Numbers: `font-mono font-bold tabular-nums`

---

## Spacing System

**Base Unit:** 4px (0.5 rem step)

**Scale Usage:**
- Micro (0.5-1): Icon gaps, stamp padding
- Component (2-4): Card padding, input padding
- Section (4-6): Between card sections, modal spacing
- Major (8+): Between main UI regions

**Consistent Patterns:**
- Card padding: `p-4 md:p-6`
- Input padding: `py-3 md:py-4 px-4 md:px-5`
- Button padding: `px-6 py-4` (CTAs), `px-3 py-1` (secondary)
- Gap between cards: `gap-2` (timeline), `gap-4` (sections)

---

## Depth & Elevation

**Strategy:** Subtle layered shadows + surface color shifts (vintage cartography approach)

**Elevation Scale:**
- Level 0 (Base): No shadow, `bg-parchment`
- Level 1 (Cards): `shadow-[0_2px_8px_rgba(139,119,86,0.1)]` + `bg-parchment-light`
- Level 2 (Modals): `shadow-[0_8px_40px_rgba(139,119,86,0.3)]` + `bg-parchment-light`
- Level 3 (Floating elements): Confetti, tooltips - full opacity

**Border Treatment:**
- Cards: `border border-sepia/60` → hover: `border-gold/60`
- Inputs: `border-2 border-sepia` → focus: `border-gold ring-2 ring-gold/20`
- Modals: `border border-sepia` + vintage-frame corners

**Vintage Frame Pattern:**
```css
.vintage-frame::before, ::after {
  /* Corner decorations with 2px borders */
  /* Applied to modals and overlays */
}
```

---

## Border Radius

**Scale:**
- Small (inputs, badges): `rounded-lg` (8px)
- Medium (buttons, cards): `rounded-xl` (12px)
- Large (modals): `rounded-2xl` (16px)
- Circular (icons, stamps): `rounded-full`

**Consistency:** Rounder corners = friendly, educational feel. Sharp corners avoided.

---

## Component Patterns

### GuessRow (Timeline Entry)
**Structure:** Header (comuna name + distance badge) + Grid (5 checks) + GPS footer

**Animations:**
- Entry: `initial={{ opacity: 0, x: -15 }}` → slide in from left
- Checks: Sequential stamp animation with `delay={0.1 * index}`, spring scale
- GPS Unlock: Shimmer effect + scale spring when `showDirection` true
- Hover: `scale: 1.01` + border color shift to gold

**Temperature Badge:**
- Pulsing animation when "burning"
- Font: mono bold
- Position: top-right in header

### GuessInput (Combobox)
**Structure:** Headless UI Combobox + filtered dropdown (max 5 results)

**States:**
- Default: `border-2 border-sepia`, inset shadow
- Hover: `border-gold/50`, warmer inset shadow
- Focus: `border-gold ring-2 ring-gold/20`
- Active typing: Small gold dot indicator in top-right

**Dropdown:**
- Staggered entry animation (delay: `index * 0.05`)
- Active item: `bg-gold/10`, left arrow indicator (›)
- Border between items: `border-sepia/30`

### Stats Display (Modal)
**Grid:** 4 columns for main stats (Jugadas, % Victoria, Racha, Mejor)

**Distribution Chart:**
- Horizontal bars with gradient `from-gold to-terracotta`
- Animated width reveal with stagger (`delay: num * 0.1`)
- Numbers inside/outside bars depending on count
- Background: `parchment/60`, border: `sepia/30`

**Streak Indicator:**
- Appears when `currentStreak > 0`
- Gold badge with fire emoji in header button
- Highlighted section in modal with `bg-gold/10 border-gold/30`

### VintageConfetti
**Trigger:** GPS unlock (first time) + burning distance (<20km)

**Symbols:** ✦ ❋ ✺ ✹ ※ ⁕ (ornamental)
**Colors:** Random from palette (gold, terracotta, forest, navy, sepia)
**Physics:** Random x offset, gravity fall, rotation + fade out

### Share Button
**Format:**
```
CHILELE DD/MM/YY ✅ 3/6

🟩🟩🧭🔥
⬛⬛🔒🟡
🟩⬛🔒🔵

https://chilele.cl
```

**Feedback:** Toast notification "✓ Copiado al portapapeles" con animación de aparición

---

## Animation Principles

**Timing:**
- Micro-interactions: 150-250ms
- Page load/modal: 400-600ms
- Celebrations: 800-2000ms

**Easing:**
- UI feedback: `ease-out`, `ease-in-out`
- Physics (stamps, confetti): `spring` with `stiffness: 150-200, damping: 12-22`

**Stagger Delays:**
- Checks in GuessRow: 0.1s increments (0.1, 0.2, 0.3, 0.4, 0.5)
- Dropdown items: 0.05s increments
- Stats distribution bars: 0.1s increments

**Signature Motions:**
1. Stamp rotation on entry: `rotate(-45deg)` → `rotate(-3deg)` with spring
2. GPS shimmer: Gradient sweep `x: ["-100%", "100%"]` over 0.8s
3. Pista button: Continuous shimmer every 2s
4. Burning badge: Pulse scale `[1, 1.1, 1]` every 1s

---

## Interaction States

**Buttons:**
- Default: Defined background + border
- Hover: `scale: 1.05-1.1`, darker/lighter bg, glow shadow
- Active/Tap: `scale: 0.95`
- Disabled: `opacity: 0.5`, `cursor-not-allowed`

**Cards:**
- Default: Subtle shadow
- Hover: `scale: 1.01`, gold border tint, enhanced shadow

**Inputs:**
- All states must show clear visual feedback
- Focus ring always `ring-2 ring-gold/20`

---

## Dark Mode

Not implemented - vintage parchment theme is inherently light. If needed:
- Invert surface progression (darker = elevated)
- Borders remain low-opacity overlays
- Temperature colors need desaturation testing

---

## Accessibility Notes

- All interactive elements have hover/focus states
- Stamp checks use symbols + color (not color alone)
- Focus rings visible and distinct (`ring-gold`)
- Text contrast meets WCAG AA on all backgrounds
- Font sizes responsive with md: breakpoint

---

## Patterns to Avoid

❌ Generic purple gradients
❌ Flat material design cards
❌ Sans-serif fonts (breaks vintage feel)
❌ Harsh black borders
❌ Pure white backgrounds
❌ Instant state changes without transition
❌ Emojis in place of vintage iconography (except confetti triggers)
❌ Overlapping shadows/borders creating visual noise

---

## Key Differentiators from Generic AI Output

✅ Temperature-based distance system with custom color scale
✅ Sequential stamp animation telling narrative
✅ Vintage ornamental confetti (not generic circles)
✅ Dramatic GPS unlock with shimmer
✅ Educational "Datos Curiosos" section on end
✅ LocalStorage stats with streak tracking
✅ Parchment + topographic texture backgrounds
✅ Serif typography throughout
✅ Share format with emoji visual representation
✅ Pulse animation on burning distance

---

## Future Enhancements (Not Implemented)

- Mapa interactivo real de Chile mostrando ubicación
- Sonidos vintage (sellado, papel)
- Modo desafío diario (1 comuna por día)
- Comparación de resultados entre jugadores
- Animación del SVG de la comuna al revelarla
