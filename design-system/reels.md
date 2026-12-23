# Muvap Reels — Estilos de texto para video vertical (9:16)

Canvas: 1080 × 1920 px · 25 fps · Formato WhatsApp/Instagram Reels

---

## Flujo de producción oficial Muvap Reels

Cada herramienta en lo que hace mejor. **Empezar invideo solo cuando todos los assets están listos.**

| Paso | Herramienta | Qué hace |
|------|-------------|----------|
| 1. Guion | **Claude** | Estructura, hook, copy, CTA — a detalle |
| 2. Assets imagen | **ChatGPT / DALL-E** | Thumbnails, gráficos, infografías, fondos estáticos |
| 3. Assets video IA | **Higgsfield** | B-roll generado, fondos animados, intros/outros |
| 4. Grabación | **Tú** | A-roll — la cara, la voz, la autoridad |
| 5. Pre-proceso | **CapCut** | Background removal si se necesita → exportar WebM transparente |
| 6. Edición | **invideo + Claude Code** | Composición, captions automáticos, efectos, lower thirds, zoom |

### Por qué este orden

invideo cobra créditos por segundo de video procesado. Usarlo para preprocessing básico (bg removal, recorte) consume el plan Ultra (3,000 cr/mes) sin valor real. Las herramientas upstream hacen esas operaciones gratis y mejor.

Claude aparece en dos puntos del flujo — guion y edición vía CLI — lo que abre la puerta a automatizar: guion → brief de assets → edición final, con Claude coordinando el pipeline completo.

---

## Título (lower-third card)

Card azul Muvap con texto blanco centrado, posicionada en el tercio inferior del frame.

| Propiedad | Valor |
|-----------|-------|
| Fondo card | `#0574fd` (Muvap Blue) |
| Forma | Rectángulo, esquinas duras (`corner_radius: 0`) |
| Tamaño card | 820 × 195 px |
| Posición (centro) | x = −20, y = 290 (bajo el centro del canvas) |
| Fuente | Montserrat (f3) |
| Peso | 700 (Bold) |
| Color texto | `#ffffff` |
| Stroke | No |
| Alineación | Centro |
| Duración | Primeros ~11 segundos del video (frames 50–325) |

### Operaciones invideo CLI

```json
[
  {
    "op": "add_shape",
    "track": "V2",
    "preset": "rectangle",
    "at_f": 50,
    "duration_f": 275,
    "width": 820,
    "height": 195,
    "x": -20,
    "y": 290,
    "corner_radius": 0,
    "fill": "#0574fd"
  },
  {
    "op": "set_text_style",
    "clip": "t1",
    "style": {
      "font": "f3",
      "font_weight": 700,
      "font_size": 52,
      "color": "#ffffff",
      "align": "center",
      "stroke": false
    }
  },
  {
    "op": "set_position",
    "clip": "t1",
    "x": -20,
    "y": 290
  }
]
```

---

## Subtítulos (captions)

Texto blanco bold con stroke negro, sin fondo, sobre el video. Generados desde transcripción (4–5 palabras por slide, breaks en pausas > 0.4 s).

| Propiedad | Valor |
|-----------|-------|
| Fuente | Work Sans (f12) |
| Peso | 900 (Black) |
| Tamaño | 54 px |
| Color | `#ffffff` |
| Stroke | Sí · color `#000000` · ancho 5 px |
| Alineación | Centro |
| Posición (centro) | x = 0, y = 490 |
| Track | V4 (siguiente libre sobre V3) |

### Operación invideo CLI

```json
{
  "op": "set_text_style",
  "clip": "t2",
  "style": {
    "font": "f12",
    "font_weight": 900,
    "font_size": 54,
    "color": "#ffffff",
    "stroke": true,
    "stroke_color": "#000000",
    "stroke_width": 5,
    "align": "center"
  }
}
```

### add_captions (generación inicial)

```json
{
  "op": "add_captions",
  "track": "V3",
  "slides": [...],
  "style": {
    "font": "f12",
    "font_weight": 900,
    "font_size": 54,
    "color": "#ffffff",
    "stroke": true,
    "stroke_color": "#000000",
    "stroke_width": 5,
    "align": "center"
  }
}
```

---

## Efectos de video disponibles

### `dynamic_zoom` — Zoom progresivo

Efecto de cámara que acerca el encuadre de un punto inicial a uno final, con easing configurable. Ideal para el hook de apertura del video.

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `position_1` | [x, y] | Punto de inicio del zoom (0–1, relativo al clip). [0.5, 0.5] = centro |
| `position_2` | [x, y] | Punto de llegada del zoom. [0.5, 0.4] = ligeramente arriba (hacia la cara) |
| `scale_1` | float | Escala de inicio. 1.0 = sin zoom |
| `scale_2` | float | Escala final. 1.4 = zoom 40% (notorio). Más de 1.5 puede cropar mucho |
| `easing` | string | Curva de animación. `sine_in_out` = suave al inicio y al final |

**Cómo aplicarlo (secuencia de ops):**

```json
[
  { "op": "add_effect", "clip": "c1", "effect": "dynamic_zoom" },
  { "op": "set_effect_parameter", "clip": "c1", "effect": "ef126", "parameter": "position_1", "value": [0.5, 0.5] },
  { "op": "set_effect_parameter", "clip": "c1", "effect": "ef126", "parameter": "position_2", "value": [0.5, 0.4] },
  { "op": "set_effect_parameter", "clip": "c1", "effect": "ef126", "parameter": "scale_1", "value": 1.0 },
  { "op": "set_effect_parameter", "clip": "c1", "effect": "ef126", "parameter": "scale_2", "value": 1.4 },
  { "op": "set_effect_parameter", "clip": "c1", "effect": "ef126", "parameter": "easing", "value": "sine_in_out" }
]
```

> **Nota:** `add_effect` devuelve el ID del efecto creado (ej. `ef126`). Usar ese ID en los `set_effect_parameter` siguientes. El efecto corre durante **todo el clip**: para limitarlo a los primeros segundos, hacer `split_clip` antes de agregar el efecto.

**Preset para hook de apertura (3 s):**

```json
[
  { "op": "split_clip", "clip": "c1", "at_f": 75 },
  { "op": "add_effect", "clip": "c1", "effect": "dynamic_zoom" },
  { "op": "set_effect_parameter", "clip": "c1", "effect": "<ef_id>", "parameter": "position_1", "value": [0.5, 0.5] },
  { "op": "set_effect_parameter", "clip": "c1", "effect": "<ef_id>", "parameter": "position_2", "value": [0.5, 0.4] },
  { "op": "set_effect_parameter", "clip": "c1", "effect": "<ef_id>", "parameter": "scale_1", "value": 1.0 },
  { "op": "set_effect_parameter", "clip": "c1", "effect": "<ef_id>", "parameter": "scale_2", "value": 1.4 },
  { "op": "set_effect_parameter", "clip": "c1", "effect": "<ef_id>", "parameter": "easing", "value": "sine_in_out" }
]
```

> Split a frame 75 = ~3 s a 25 fps. Ajustar según fps real del clip.

---

## Animaciones como overlay (elementos encima del speaker)

Para que un elemento animado aparezca sobre el video del speaker con fondo transparente se necesita un archivo de video con **canal alpha** (WebM o MOV con transparencia).

### Rutas disponibles

| Ruta | Herramienta | Costo | Ideal para |
|------|------------|-------|-----------|
| **Lottie** | LottieFiles.com | Gratis | Animaciones genéricas — íconos, flechas, contadores |
| **CapCut stickers** | CapCut desktop | Gratis | Texto animado, elementos decorativos de librería |
| **Claude → WebM alpha** | Puppeteer + FFmpeg | Gratis (local) | Animaciones 100% branded Muvap generadas por IA |

### Pipeline Claude → WebM transparente (Ruta 3)

El flujo más poderoso para Muvap — Claude genera el asset animado con el brand system exacto:

1. **Claude** genera la animación como artifact HTML con `body { background: transparent }`
2. **Puppeteer** (Node.js) captura los frames del browser en PNG con canal alpha
3. **FFmpeg** combina los frames en un WebM transparente
4. El WebM se sube a invideo o CapCut como overlay sobre el A-roll

> Pipeline automatizable: Claude puede generar el HTML + el script de Puppeteer en una sola sesión.

### Tipos de animación útiles para reels

- **Lower third animado** — card azul que entra desde abajo con el tema del video
- **Kinetic typography** — palabras clave que aparecen mientras el speaker las dice
- **Contador / número grande** — "5x más rápido", el número sube animado
- **Flecha señalando** — apunta a algo en pantalla, entra con rebote
- **Step indicator** — "Paso 1 de 5", avanza en cada corte

---

## Background removal (separar speaker del fondo)

Necesario para poner fondo personalizado o elementos decorativos *detrás* del speaker. **No aplicar al video completo** — solo a los clips donde sea necesario (hook de apertura, transición, segmento específico).

### Modelos disponibles en invideo CLI

| Modelo | Créditos | Por | Recomendado para |
|--------|----------|-----|-----------------|
| `bria_video_bg_remove` | 2 cr | /s de video | Clips cortos en producción |
| `veed_video_bg_remove.veed_bg_fast` | 5 cr | /s | Balance calidad/precio |
| `veed_video_bg_remove.veed_bg_standard` | 10 cr | /s | Mayor calidad |
| `pixelcut_video_bg_remove` | 10 cr | /s | Alternativa |
| `ben_v2_video_bg_remove` | 29 cr | /s | Solo clips muy cortos (2–5 s) |

> **Regla de créditos:** Ultra tier = 3,000 cr/mes. BEN v2 en 188s = ~5,400 cr (imposible). Bria en 188s = ~376 cr (12% del plan). Aplicar solo donde se necesita: 5s con Bria = 10 cr.

### Flujo con invideo CLI (clips cortos)

1. Hacer `split_clip` para aislar el segmento donde se necesita el fondo transparente
2. Correr el modelo — siempre `--dry-run` primero:

```bash
# Dry-run para verificar precio
invideo gen run <page-url> --model bria_video_bg_remove \
  --dry-run \
  -i video=<sequence-url> \
  -i background_color=Transparent \
  -i preserve_audio=true
```

3. El output es un WebM transparente (el speaker sin fondo)
4. Usar ese asset en el track del speaker, con fondo/decoraciones en tracks debajo

### Workaround gratis para videos largos

Para videos de más de ~30s es más eficiente hacer el background removal **antes** de importar a invideo:

| Herramienta | Costo | Notas |
|-------------|-------|-------|
| **CapCut desktop/móvil** | Gratis | Background removal con un clic, exporta WebM transparente |
| **DaVinci Resolve** | Gratis | "Magic Mask" corre en GPU local, sin límite de duración, mayor control |
| **RunwayML** | Free tier limitado | Buena calidad, límite de segundos por mes |

Flujo: hacer bg removal en herramienta externa → exportar como WebM con canal alfa → `invideo asset add` para subirlo → usarlo como clip sobre el fondo deseado.

---

## IDs de fuentes disponibles en invideo

| ID | Fuente | Notas |
|----|--------|-------|
| f1 | Inter | Variable |
| f2 | Roboto | Variable |
| f3 | Montserrat | Variable — usar para títulos |
| f4 | Lato | Variable |
| f5 | Poppins | Solo Regular (no bold) |
| f6 | Oswald | Variable, condensada |
| f7 | Playfair Display | Variable |
| f8 | Merriweather | Variable |
| f9 | Nunito | Variable |
| f10 | Raleway | Variable |
| f11 | Source Sans 3 | Variable |
| f12 | Work Sans | Variable, ancha — usar para subtítulos |

---

## Notas técnicas

- **No existe op de ancho en text/caption clips.** Para dejar aire en los bordes, ajustar `font_size` (menor = menos ancho por línea) o usar `set_zoom` con x=y=0.85.
- **`font_weight` solo funciona en fuentes variables.** Poppins (f5) es Regular-only.
- **Canvas coordinates:** x=0, y=0 es el centro del canvas. Positivo y = abajo.
- **Créditos:** transcripción cuesta 0.6 créditos (~188 s). Exportación varía por duración/calidad. Siempre `--dry-run` antes de ops de pago.
