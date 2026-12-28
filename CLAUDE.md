# CLAUDE.md — mi-sitio (davidbervic.com)

> Carga automática al inicio de cada sesión en este directorio.
> Brand system completo en `~/.claude/CLAUDE.md` (global). Este archivo cubre solo lo específico de este proyecto.

---

## Sitio y CRM

**davidbervic.com** tiene DOS partes bajo el mismo repo y dominio:

| Parte | Ruta | Acceso |
|-------|------|--------|
| **Web pública** | todo lo que no es `/crm/` | Público, indexado |
| **CRM interno** | `/crm/login.html` + `/crm/app.html` | Privado, no indexado |

Nunca tocar el CRM sin que David lo pida explícitamente. Son sistemas separados aunque compartan repo.

---

## Stack técnico

- **Static HTML** — sin framework, sin build step
- **Deploy:** GitHub → Netlify auto-deploy (rama `main`)
- **Repo:** `davidbervic/mi-sitio`
- **Local server:** `python -m http.server 8081` en `C:\Users\David\Desktop\mi-sitio\`
- **Fuente local:** `fonts/ArchivoExpanded.woff2` — variable font 400–900. NO viene de Google Fonts.

---

## Mapa de páginas

### Públicas (root)
| Archivo | URL | Descripción |
|---------|-----|-------------|
| `index.html` | `/` | Home principal |
| `blog.html` | `/blog.html` | Índice de artículos |
| `tutorials.html` | `/tutorials.html` | Índice de tutoriales |
| `freebies.html` | `/freebies.html` | Índice de lead magnets / descargas gratuitas |
| `newsletter.html` | `/newsletter.html` | Página de newsletter |
| `crm-architecture.html` | `/crm-architecture.html` | Página de servicio CRM Architecture |
| `discovery.html` | `/discovery.html` | Formulario de diagnóstico / intake |
| `link.html` | `/link.html` | Link in bio |
| `thank-you-newsletter.html` | `/thank-you-newsletter.html` | Gracias newsletter |

### Blog articles — `blog/`
Todos viven en `blog/*.html`. Template en `blog/_template.html`.

### Tutorials — `tutorials/`
Todos viven en `tutorials/*.html`. Template en `tutorials/_template.html`.

### Downloads / Lead magnets — `downloads/`
| Archivo | Descripción |
|---------|-------------|
| `downloads/utm-generator.html` | Landing page del UTM Generator |
| `downloads/gracias.html` | Página de gracias post-form (entrega el .xlsx) |
| `downloads/lead-magnet-template.html` | Template reutilizable para nuevos lead magnets |
| `downloads/Muvap_UTM_Generator_Public.xlsx` | El archivo descargable |

### CRM interno — `crm/`
| Archivo | Descripción |
|---------|-------------|
| `crm/login.html` | Login con Supabase Auth (email + password) |
| `crm/app.html` | App del CRM — layout sidebar + main |

**Auth:** Supabase `signInWithPassword`. Si ya hay sesión activa, `login.html` redirige directamente a `app.html`.

**Módulos del CRM (sidebar):**

| Sección | View key | Función |
|---------|----------|---------|
| Principal | `today` | Dashboard "Mi día" — tareas, deals stale, actividad |
| Ventas | `pipeline` | Kanban de oportunidades por etapa |
| Ventas | `leads` | Tabla de leads con filtros y score bar |
| Ventas | `contacts` | Tabla de contactos con detalle en modal |
| Ventas | `companies` | Tabla de empresas |
| Ventas | `campaigns` | Campañas y secuencias |
| Análisis | `reports` | Reportes y métricas |
| Sistema | `settings` | Configuración del CRM |

**Librerías usadas:**
- `@supabase/supabase-js@2` — auth y base de datos
- `xlsx@0.18.5` — exportar datos a Excel

**Reglas:**
- El CRM es privado. No tiene link desde la web pública.
- No tiene `noindex` en el HTML pero tampoco está linkeado — no indexado de facto.
- No tocar `crm/` sin que David lo pida explícitamente. Es un sistema separado aunque comparta repo y fonts.

---

## Reglas de diseño

- **Fuente de verdad visual:** `design-rules.html` en la raíz del proyecto. Leer antes de cualquier cambio de UI.
- **Brand system global:** `~/.claude/CLAUDE.md` — tokens, tipografía, colores, voz.
- **Solo usar clases/tokens existentes.** Nunca inventar colores de fondo ni patrones nuevos.

### Ritmo de secciones (obligatorio)
1. Azul + grid (`nx-grid-bg`) — hero, CTAs
2. Blanco + grid (`blog-content` pattern) — contenido principal
3. Azul + grid (`nx-grid-bg`) — newsletter CTA / cierre

Nunca dos secciones blancas/grises seguidas sin break azul.

### Fonts — patrón anti-FOUT (ya implementado en index.html)
```html
<!-- En el <head>, antes de Google Fonts -->
<link rel="preload" href="fonts/ArchivoExpanded.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:...&display=fallback" rel="stylesheet">
```
```css
@font-face {
  font-family: "Archivo Expanded";
  src: url('fonts/ArchivoExpanded.woff2') format('woff2');
  font-weight: 400 900;
  font-display: fallback; /* NO swap — evita el flash de 3 fuentes */
}
```

---

## Menú de navegación — Resources dropdown

El menú Resources debe tener **siempre estos ítems en este orden** en todas las páginas:

```html
<a href="[ruta]blog.html">Blog</a>
<a href="[ruta]tutorials.html">Tutorials</a>
<a href="[ruta]newsletter.html">Newsletter</a>
<a href="[ruta]freebies.html">Freebies</a>
<a href="https://muvap.davidbervic.com" target="_blank" rel="noopener">Courses</a>
```

`[ruta]` = vacío en root, `../` en subdirectorios (`blog/`, `tutorials/`, `downloads/`).

Cuando se agrega una nueva página al menú, actualizar **todos** los archivos HTML del proyecto.

---

## Formularios Netlify

| Form name | Archivo | Destino tras submit |
|-----------|---------|---------------------|
| `discovery-intake` | `index.html`, `discovery.html` | inline confirmation |
| `newsletter` | `blog.html`, `freebies.html` | inline confirmation |
| `newsletter-subscribe` | `newsletter.html` | inline confirmation |
| `tutorials-newsletter` | `tutorials.html` | inline confirmation |
| `utm-generator` | `downloads/utm-generator.html` | `/downloads/gracias.html` |
| `[lead-magnet-name]` | `downloads/lead-magnet-template.html` | placeholder — definir por lead magnet |

**Importante:** los forms Netlify solo funcionan en el sitio deployado, no en localhost. El atributo `netlify` + el input hidden `form-name` son obligatorios.

---

## Git workflow

- **Nunca pushear automáticamente** sin que David lo pida explícitamente.
- Rama activa: `main` → auto-deploy en Netlify.
- Antes de cualquier `git add .`, revisar `git status` para evitar subir archivos sensibles.
