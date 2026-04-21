# CLAUDE.md — EcoManagerPro

## Project Overview
Environmental air quality monitoring platform for San Juan del Río, Querétaro.
Academic project — UTSjr (T.S.U. Ingeniería en Desarrollo y Gestión de Software).
Three roles: **ciudadano**, **empresa**, **gobierno** — each with dedicated dashboard and restricted routes.

Monorepo:
- `back/` — Node.js + Express REST API (ES Modules, Supabase/PostgreSQL)
- `front/` — React 18 + Vite SPA ← primary workspace

---

## Commands

### Backend (`back/`)
```bash
cd back && npm install && npm run dev   # http://localhost:3001
# Health check: http://localhost:3001/api/health
```

### Frontend (`front/`)
```bash
cd front
npm install --legacy-peer-deps   # required — peer dep conflicts
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

---

## Environment Variables

**`back/.env`**
```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<key>
JWT_SECRET=<secret>
PORT=3001
```

**`front/.env`**
```
VITE_API_URL=http://localhost:3001/api
```

---

## Architecture

### Backend
- Entry: `server.js` → `src/app.js` (Helmet + CORS) → `src/routes/index.js` (`/api`)
- Pattern: Routes → Controllers → Models (Supabase queries)
- Auth: JWT via `src/utils/tokenUtils.js` + `src/middlewares/authMiddleware.js`
- DB: PostgreSQL via Supabase (`src/config/database.js`)
- ES Modules (`"type": "module"`)

### Frontend

**Auth toggle** — `front/src/context/authContext.jsx` has `USE_REAL_API` flag:
- `false` → mock users in `MOCK_USERS`, stored in `localStorage` as `ecomanager_user`
- `true` → `authService.js` + JWT in `localStorage` as `token`

**Routing** (`App.jsx`):
- `/` → LandingPage (public)
- `/login`, `/register` → public
- `/dashboard` → `SmartDashboardRedirect` (redirect by role)
- `/dashboard/ciudadano|empresa|gobierno` → `ProtectedRoute`
- `/admin/empresas`, `/admin/denuncias` → gobierno only
- `/mapa`, `/search` → any authenticated role

**Services** — `front/src/services/`: `authService.js`, `denunciaService.js`, `searchService.js`, `sensorService.js`

---

## Design System

### Colores del brand
| Token | Hex | Uso |
|---|---|---|
| primary | `#009985` | Botones, headers, highlights |
| dark | `#005357` | Texto oscuro, fondos |
| light | `#8CEA79` | Badges, estados buenos |
| accent | `#00DD7B` | Acentos, CTAs |

- Font: **Montserrat**
- Animations: **Framer Motion**
- Maps: **React Leaflet** con custom markers en `front/src/components/ui/`
- Charts: **Recharts** via `ChartComponents.jsx`

### Iconos Lucide — regla absoluta
**CERO emojis en toda la app.** Solo `lucide-react`.

**Excepción:** `SearchPage.jsx` — emojis permitidos por decisión de diseño.

| Tamaño | Clase | Contexto |
|---|---|---|
| XS | `w-3 h-3` | Badges inline |
| S | `w-4 h-4` | Botones, menú |
| M | `w-5 h-5` / `w-6 h-6` | Tarjetas, títulos |
| L | `w-8 h-8` | StatCards, headers |
| XL | `w-12 h-12` / `w-16 h-16` | Placeholders, empty states |

---

## Code Conventions

- Componentes: `PascalCase.jsx`
- Utilidades: `camelCase.js`
- Estilos: `kebab-case.css`
- Orden de imports: React → librerías → context/hooks → componentes → iconos Lucide
- Código limpio y comentado (entrega académica)
- Responsive obligatorio: `sm:` `md:` `lg:` donde corresponda
- Accesibilidad básica: `aria-label` en iconos, `label` en todos los inputs

---

## Mock Credentials (USE_REAL_API = false)

| Role | Email | Password |
|---|---|---|
| ciudadano | ciudadano@test.com | ciudadano123 |
| empresa | empresa@automotriz.com | empresa123 |
| gobierno | gobierno@sjr.gob.mx | gobierno123 |

---

## Pending Work (Sprint context)

### Alta prioridad — terminar frontend profesional
- [ ] Migración emojis → Lucide: `Hero.jsx`, `Problema.jsx`, `Beneficios.jsx`, `Indicadores.jsx`, `CTA.jsx`, `Footer.jsx`
- [ ] Branding en mapa: marcadores custom, pop-ups estilizados, leyenda
- [ ] Panel Admin de Usuarios (CRUD completo)

### Media prioridad — requiere backend
- [ ] Reemplazar mock data en dashboards con API real
- [ ] Loading states y error handling
- [ ] RBAC granular (middleware de permisos)

### Conocido: issue Breadcrumbs
Archivo físico: `BreadCrumbs.jsx` (C mayúscula) — imports lo buscan como `Breadcrumbs.jsx`.
Solución: renombrar en dos pasos o usar `AppBreadcrumbs.jsx`.