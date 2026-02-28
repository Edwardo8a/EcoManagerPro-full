# 🌱 EcoManager - Sistema de Monitoreo Ambiental

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

Sistema completo de monitoreo de calidad del aire con autenticación de usuarios, dashboard interactivo y buscador avanzado. Desarrollado como proyecto académico para la **Universidad Tecnológica de Querétaro**.

---

## 📋 Tabla de Contenidos

- [Descripción General](#-descripción-general)
- [Características](#-características)
- [Tecnologías](#️-tecnologías)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Inicio Rápido](#-inicio-rápido)
- [Configuración Detallada](#️-configuración-detallada)
- [Ejecución](#-ejecución)
- [API Endpoints](#-api-endpoints)
- [Sistema de Diseño](#-sistema-de-diseño)
- [Scripts Disponibles](#️-scripts-disponibles)
- [Despliegue](#-despliegue)
- [Solución de Problemas](#-solución-de-problemas)
- [Roadmap](#️-roadmap)
- [Equipo](#-equipo)
- [Licencia](#-licencia)

---

## 📝 Descripción General

**EcoManager** es una plataforma integral para el monitoreo inteligente de calidad del aire en San Juan del Río, Querétaro. El sistema permite a ciudadanos, empresas y autoridades:

- 📊 Visualizar datos ambientales en tiempo real
- 🚨 Reportar incidentes ambientales
- 🧩 Acceder a dashboards personalizados según el rol
- 🔍 Realizar búsquedas avanzadas de información

---

## ✨ Características

### Frontend (React + Vite)

| Feature | Descripción |
|---|---|
| ✅ Landing Page Informativa | Diseño responsive con animaciones suaves |
| ✅ Dashboard Interactivo | Mapas con Leaflet y visualizaciones de datos |
| ✅ Autenticación Completa | Login/Register con JWT |
| ✅ Buscador Avanzado | Filtros por ubicación, fecha y tipo |
| ✅ Sistema de Diseño | Componentes reutilizables con Tailwind CSS |
| ✅ Accesibilidad WCAG AA | Contraste y semántica HTML5 |
| ✅ Protección de Rutas | Según rol de usuario |

### Backend (Node.js + Express)

| Feature | Descripción |
|---|---|
| ✅ Autenticación JWT | Registro, login, logout |
| ✅ Roles de Usuario | Ciudadano, empresa, autoridad |
| ✅ Base de Datos PostgreSQL | Conexión con Supabase |
| ✅ Endpoints Protegidos | Middleware de autenticación |
| ✅ Validación de Datos | Con express-validator |
| ✅ Seguridad | Helmet y CORS configurado |

---

## 🛠️ Tecnologías

| Área | Tecnologías |
|---|---|
| **Backend** | Node.js, Express, JWT, Bcrypt, Supabase, Helmet, CORS |
| **Frontend** | React 18, Vite, TailwindCSS, Framer Motion, React Leaflet, React Router DOM |
| **Base de Datos** | PostgreSQL (Supabase) |
| **Autenticación** | JWT + Supabase Auth |

---

## 📁 Estructura del Proyecto

```
EcoManager-full/
│
├── 🖥️ back/                                    # Backend Node.js
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js                    # Conexión a Supabase
│   │   │
│   │   ├── controllers/
│   │   │   ├── authController.js              # Lógica de autenticación
│   │   │   ├── contaminanteController.js      # CRUD contaminantes
│   │   │   ├── dashboardController.js         # Datos del dashboard
│   │   │   ├── denunciaController.js          # Gestión de denuncias
│   │   │   ├── empresaController.js           # CRUD empresas
│   │   │   ├── medicionController.js          # Datos de mediciones
│   │   │   ├── searchController.js            # Búsqueda avanzada
│   │   │   ├── sensorController.js            # CRUD sensores
│   │   │   └── zonaController.js              # CRUD zonas
│   │   │
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.js              # Verificar JWT
│   │   │   ├── denunciaMiddleware.js          # Validar denuncias
│   │   │   ├── timingMiddleware.js            # Medición de tiempo
│   │   │   └── validationMiddleware.js        # Validar datos
│   │   │
│   │   ├── models/
│   │   │   ├── ContaminanteModel.js
│   │   │   ├── denunciaConstants.js
│   │   │   ├── denunciaModel.js
│   │   │   ├── EmpresaModel.js
│   │   │   ├── MedicionModel.js
│   │   │   ├── SensorModel.js
│   │   │   ├── SesionModel.js
│   │   │   ├── UsuarioModel.js
│   │   │   └── ZonaModel.js
│   │   │
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── contaminanteRoutes.js
│   │   │   ├── dashboardRoutes.js
│   │   │   ├── denunciaRoutes.js
│   │   │   ├── empresaRoutes.js
│   │   │   ├── index.js                       # Centralizador de rutas
│   │   │   ├── medicionRoutes.js
│   │   │   ├── searchRoutes.js
│   │   │   ├── sensorRoutes.js
│   │   │   └── zonaRoutes.js
│   │   │
│   │   ├── utils/
│   │   │   ├── hashUtils.js                   # Encriptación
│   │   │   └── tokenUtils.js                  # Manejo de JWT
│   │   │
│   │   └── app.js                             # Configuración Express
│   │
│   ├── .env                                   # Variables de entorno
│   ├── package.json
│   └── server.js                              # Punto de entrada
│
├── 🎨 front/                                   # Frontend React + Vite
│   ├── src/
│   │   ├── assets/
│   │   │   ├── EMPV.gif                       # GIF animado
│   │   │   └── mapa_interactivo.png
│   │   │
│   │   ├── components/
│   │   │   ├── sections/                      # Secciones de la landing
│   │   │   │   ├── Beneficios.jsx
│   │   │   │   ├── CTA.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── Header.jsx
│   │   │   │   ├── Hero.jsx
│   │   │   │   ├── Indicadores.jsx
│   │   │   │   ├── Problema.jsx
│   │   │   │   └── Solucion.jsx
│   │   │   │
│   │   │   ├── ui/                            # Componentes UI
│   │   │   │   ├── custom-markers.jsx         # Marcadores del mapa
│   │   │   │   └── map.jsx                    # Componente mapa
│   │   │   │
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── PrivateRoute.jsx               # Rutas privadas
│   │   │   └── PublicRoute.jsx                # Rutas públicas
│   │   │
│   │   ├── config/
│   │   │   └── api.js                         # Configuración API
│   │   │
│   │   ├── context/
│   │   │   └── AuthContext.jsx                # Contexto de auth
│   │   │
│   │   ├── hooks/
│   │   │   └── useAuth.js                     # Custom hook de auth
│   │   │
│   │   ├── lib/
│   │   │   └── utils.js                       # Utilidades
│   │   │
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx              # Mapa y datos
│   │   │   ├── DenunciaPage.jsx               # Formulario denuncias
│   │   │   ├── LandingPage.jsx                # Página principal
│   │   │   ├── LoginPage.jsx                  # Inicio de sesión
│   │   │   ├── RegisterPage.jsx               # Registro de usuarios
│   │   │   └── SearchPage.jsx                 # Búsqueda avanzada
│   │   │
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── denunciaService.js
│   │   │   ├── searchData.js
│   │   │   ├── searchService.js
│   │   │   └── sensorService.js
│   │   │
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── vite.config.js
│
├── Actualización.md                           # Documentación de cambios
├── estructura.txt                             # Backup de estructura
└── README.md                                  # Este archivo
```

---

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+
- npm o yarn
- Cuenta en [Supabase](https://supabase.com) (gratuita)
- Git

### Instalación en 5 Pasos

```bash
# 1. Clonar o descomprimir el proyecto
git clone <URL_DEL_REPOSITORIO>
cd EcoManager-full

# 2. Instalar dependencias del backend
cd back
npm install

# 3. Instalar dependencias del frontend
cd ../front
npm install --legacy-peer-deps

# 4. Configurar variables de entorno (ver sección Configuración)
# 5. ¡Listo para ejecutar!
```

---

## ⚙️ Configuración Detallada

### Backend (`.env` en `/back`)

Crea un archivo `.env` basado en `.env.example`:

```env
# Supabase Configuration
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key

# JWT Configuration
JWT_SECRET=tu_secreto_jwt_super_seguro

# Server Configuration
PORT=3001
```

### Frontend (`.env` en `/front`)

Crea un archivo `.env` basado en `.env.example`:

```env
VITE_API_URL=http://localhost:3001/api
```

---

## 🏃 Ejecución

**Terminal 1 — Backend:**

```bash
cd back
npm run dev
# Servidor API: http://localhost:3001
# Verificar: http://localhost:3001/api/health
```

**Terminal 2 — Frontend:**

```bash
cd front
npm run dev
# App: http://localhost:3000
```

### Credenciales de Prueba

```
Email:     eduardooa.ti23@utsjr.edu.mx
Contraseña: admin123
```

---

## 📡 API Endpoints

| Método | Endpoint | Descripción | Acceso |
|---|---|---|---|
| `POST` | `/api/auth/register` | Registro de usuario | Público |
| `POST` | `/api/auth/login` | Inicio de sesión | Público |
| `POST` | `/api/auth/logout` | Cerrar sesión | 🔒 Requiere token |
| `GET` | `/api/auth/me` | Obtener usuario actual | 🔒 Requiere token |
| `GET` | `/api/health` | Estado del servidor | Público |
| `GET` | `/api/dashboard` | Datos del dashboard | 🔒 Requiere token |
| `GET` | `/api/search` | Búsqueda avanzada | 🔒 Requiere token |
| `GET` | `/api/sensors` | Lista de sensores | 🔒 Requiere token |

---

## 🎨 Sistema de Diseño

### Paleta de Colores

```js
Primary:  #009985  // Verde principal
Dark:     #005357  // Verde oscuro
Light:    #8CEA79  // Verde claro
Accent:   #00DD7B  // Verde acento
```

### Tipografía

- **Familia:** Montserrat (Google Fonts)
- **Pesos:** 300, 400, 600, 700, 800

### Componentes Base

```jsx
<Button variant="primary|secondary|accent" />
<Card />        // Contenedor con sombra
<Map />         // Mapas interactivos con Leaflet
```

---

## 🛠️ Scripts Disponibles

**Backend:**

```bash
npm run dev    # Desarrollo con nodemon
npm start      # Producción
```

**Frontend:**

```bash
npm run dev      # Servidor de desarrollo (puerto 3000)
npm run build    # Build de producción
npm run preview  # Preview del build
npm run lint     # Ejecutar ESLint
```

---

## 🌐 Despliegue

### Backend (Render / Railway)

1. Crear proyecto en Render/Railway
2. Conectar repositorio
3. Configurar variables de entorno
4. Comando de inicio: `npm start`

### Frontend (Vercel / Netlify)

```bash
# 1. Build
cd front
npm run build

# 2. Subir carpeta dist/ a Vercel/Netlify
# O usando CLI:
npm install -g vercel
vercel
```

---

## 🐛 Solución de Problemas

**Error: `node: command not found`**  
→ Instala Node.js desde [nodejs.org](https://nodejs.org)

**Error en `npm install`:**

```bash
npm cache clean --force
npm install
```

**El puerto 3000 ya está en uso:**  
En `vite.config.js`:

```js
server: {
  port: 3001,  // Cambia a otro puerto
  open: true,
}
```

**Las animaciones no funcionan:**

```bash
cd front
npm install framer-motion
```

---

## 🗺️ Roadmap

- [x] **Sprint 1** — Landing Page *(COMPLETADO)*
  - Estructura base del proyecto y sistema de diseño
  - Secciones: Hero, Beneficios, Indicadores, Problema, Solución, CTA, Footer
  - Responsive design con Tailwind CSS y animaciones con Framer Motion
  - Deploy inicial

- [x] **Sprint 2** — Sistema de Autenticación *(COMPLETADO)*
  - Backend con autenticación JWT completo
  - Login y Register funcionales con validación
  - Protección de rutas (PrivateRoute / PublicRoute)
  - Roles de usuario: Ciudadano, Empresa, Autoridad
  - Middlewares de seguridad (Helmet, CORS)

- [x] **Sprint 3** — Dashboard, Denuncias y Búsqueda *(COMPLETADO)*
  - Dashboard con mapa interactivo (React Leaflet + marcadores personalizados)
  - Página de denuncias con formulario completo
  - Buscador avanzado (SearchPage) con filtros
  - API completa: sensores, mediciones, zonas, empresas, contaminantes
  - Modelos y controladores para todas las entidades

- [ ] **Sprint 4** — Mejoras y Finalización
  - Integración de gráficos en tiempo real (Recharts)
  - Reportes descargables
  - Optimización de rendimiento
  - Pruebas y corrección de bugs

---

## 👥 Equipo

| Rol | Nombre |
|---|---|
| 🎨 Frontend | Diana Margarita |
| 🎨 UX/UI | Ulises Eduardo |
| ⚙️ Backend | Eduardo Ochoa |
| ⚙️ Backend | Gerardo |
| 🗄️ Administrador de BD | Gerardo |

---

## 📄 Licencia

**Proyecto Académico** — Universidad Tecnológica de San Juan del Río (UTSjr) © 2026

---

## 📞 Contacto

Para más información sobre EcoManager:

- 📧 **Email:** equipo@ecomanager.edu.mx
- 🏫 **Universidad:** UTSjr — San Juan del Río
- 💻 **Repositorio:** [GitHub](#)

> **Nota:** Este proyecto está en desarrollo activo. Consulta el [roadmap](#️-roadmap) para ver el progreso de los próximos sprints.