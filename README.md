# 🌱 EcoManager Pro — Plataforma Inteligente de Monitoreo Ambiental

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-blue" />
  <img src="https://img.shields.io/badge/status-en%20desarrollo-orange" />
  <img src="https://img.shields.io/badge/license-MIT-green" />
  <img src="https://img.shields.io/badge/backend-Node.js-informational" />
  <img src="https://img.shields.io/badge/frontend-React-blue" />
</p>

<p align="center">
  Plataforma integral para el monitoreo de calidad del aire, gestión de denuncias ambientales  
  y visualización de datos en tiempo real.
</p>

---

## 🚀 Overview

**EcoManager Pro** es un sistema completo diseñado para centralizar información ambiental y facilitar la toma de decisiones mediante datos.

Está enfocado en tres tipos de usuarios:

* 👤 Ciudadanos
* 🏭 Empresas
* 🏛️ Autoridades

📍 Aplicado a: **San Juan del Río, Querétaro**

---

## 🎯 Objetivos del Proyecto

* Monitorear calidad del aire en tiempo real
* Facilitar denuncias ambientales
* Proveer dashboards inteligentes por rol
* Centralizar información ambiental

---

## 🧠 Características Principales

### 🎨 Frontend

* ⚡ React + Vite (alto rendimiento)
* 🗺️ Mapas interactivos con Leaflet
* 🔐 Autenticación y control de rutas
* 📊 Dashboard dinámico
* 🔍 Búsqueda avanzada
* 🎯 UI moderna con Tailwind + Framer Motion

---

### ⚙️ Backend

* 🔐 Autenticación JWT
* 🧩 Arquitectura modular (MVC)
* 🗄️ Integración con Supabase (PostgreSQL)
* 🛡️ Middlewares de seguridad (Helmet, CORS)
* 📡 API REST estructurada
* 📧 Envío de correos (recuperación de contraseña)

---

## 🏗️ Arquitectura

```
Frontend (React)
      ↓
API REST (Express)
      ↓
Base de Datos (Supabase / PostgreSQL)
```

---

## 🛠️ Stack Tecnológico

| Área          | Tecnologías                                      |
| ------------- | ------------------------------------------------ |
| Frontend      | React, Vite, TailwindCSS, Framer Motion, Leaflet |
| Backend       | Node.js, Express, JWT, Bcrypt                    |
| Base de Datos | PostgreSQL (Supabase)                            |
| Seguridad     | Helmet, CORS                                     |
| Integraciones | n8n, Webhooks                                    |

---

## 📁 Estructura del Proyecto

> Estructura modular separada en backend y frontend

```
EcoManagerPro-full/
├── back/     # API REST (Node.js)
├── front/    # Aplicación cliente (React)
```

📌 Para ver el detalle completo: `estructura.txt`

---

## ⚡ Inicio Rápido

### 1. Clonar proyecto

```bash
git clone <URL>
cd EcoManagerPro-full
```

### 2. Instalar dependencias

```bash
# Backend
cd back
npm install

# Frontend
cd ../front
npm install
```

---

## 🔐 Configuración

### Backend `.env`

```env
PORT=3001
SUPABASE_URL=your_url
SUPABASE_SERVICE_ROLE_KEY=your_key
JWT_SECRET=your_secret
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:3001/api
```

---

## ▶️ Ejecución

### Backend

```bash
cd back
npm run dev
```

### Frontend

```bash
cd front
npm run dev
```

---

## 📡 API (Resumen)

| Método | Endpoint           | Descripción |
| ------ | ------------------ | ----------- |
| POST   | /api/auth/login    | Login       |
| POST   | /api/auth/register | Registro    |
| GET    | /api/dashboard     | Dashboard   |
| GET    | /api/search        | Búsqueda    |

---

## 🎨 Sistema de Diseño

**Colores principales:**

```css
Primary: #009985
Dark:    #005357
Light:   #8CEA79
Accent:  #00DD7B
```

**Tipografía:** Montserrat

---

## 🌐 Despliegue

| Servicio         | Uso           |
| ---------------- | ------------- |
| Vercel           | Frontend      |
| Render / Railway | Backend       |
| Supabase         | Base de datos |

---

## 🧪 Scripts

### Backend

```bash
npm run dev
npm start
```

### Frontend

```bash
npm run dev
npm run build
npm run preview
```

---

## 🗺️ Roadmap

* ✅ Autenticación completa
* ✅ Dashboard interactivo
* ✅ Sistema de denuncias
* 🔄 Gráficos en tiempo real
* 🔄 Reportes exportables
* 🔄 Optimización avanzada

---

## 👥 Equipo

| Rol      | Integrante      |
| -------- | --------------- |
| Frontend | Diana Margarita |
| UX/UI    | Ulises Eduardo  |
| Backend  | Eduardo Ochoa   |
| Backend  | Gerardo         |

---

## 📄 Licencia

MIT License — Uso académico

---

## 📬 Contacto

📧 [equipo@ecomanager.edu.mx](mailto:equipo@ecomanager.edu.mx)
🏫 Universidad Tecnológica de San Juan del Río

---

<p align="center">
  Hecho con 💚 para mejorar el medio ambiente
</p>
  