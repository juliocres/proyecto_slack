# Proyecto Integrador Final — Slack Clone (Full-Stack: React + Express)

Aplicación web Full-Stack de colaboración en equipo inspirada en **Slack**, desarrollada con **React + Vite** en el frontend y **Node.js + Express + MongoDB (Mongoose)** en el backend.

Implementa autenticación segura (hash con `bcrypt`, JWT Bearer con expiración y verificación por correo electrónico con `nodemailer`), arquitectura en capas (`routes → controllers → services → repositories`), validación de inputs mediante middleware, manejo centralizado de errores y CRUD completo de múltiples entidades relacionadas.

---

## Enlaces de despliegue público

- **Frontend (React + Vite):** https://workchat-proyecto-final-utn.vercel.app
- **Backend (Express API):** https://proyectoslack-backend-slack.vercel.app
- **Documentación interactiva (Swagger UI):** https://proyectoslack-backend-slack.vercel.app/api/docs
- **Colección de Postman:** [backend-slack/docs/Slack-API.postman_collection.json](./backend-slack/docs/Slack-API.postman_collection.json)

---

## Estructura del repositorio

```text
.
├── backend-slack/          API REST (Express 5 + MongoDB + Mongoose + JWT + Nodemailer)
│   ├── docs/
│   │   └── Slack-API.postman_collection.json
│   ├── src/
│   │   ├── config/         Variables de entorno (dotenv), MongoDB y Nodemailer
│   │   ├── controllers/    Capa HTTP (request / response)
│   │   ├── docs/           Configuración OpenAPI 3.0 / Swagger UI
│   │   ├── middlewares/    CORS, auth JWT, validación de inputs, workspace, logger, errores
│   │   ├── models/         Schemas Mongoose con relaciones (ref)
│   │   ├── repositories/   Consultas a MongoDB (con populate)
│   │   ├── routes/         Endpoints y anotaciones OpenAPI
│   │   ├── services/       Lógica de negocio
│   │   └── utils/          bcrypt, crypto, ServerError y plantillas HTML de emails
│   ├── .env.example
│   ├── README.md
│   └── vercel.json
│
├── frontend_Slack/         Aplicación SPA responsiva (React 19 + Vite + React Router)
│   ├── src/
│   │   ├── Components/     Modales CRUD, menús, listas, mensajes, perfil
│   │   ├── Middlewares/    Protección de rutas privadas + verificación de expiración JWT
│   │   ├── context/        Workspace, Channel, Message y DirectMessage contexts
│   │   ├── hooks/          useForm, useRequest, useWorkspaceList
│   │   ├── screens/        Auth, HomeScreen, WorkspaceNewScreen, WorkspaceScreen
│   │   └── services/       Integración HTTP con la API
│   ├── .env.example
│   ├── README.md
│   └── vercel.json
│
└── README.md               Documentación general del proyecto
```

---

## Funcionalidades principales y entidades relacionadas

### Modelo de datos y relaciones (`ref` + `populate`)
- **Usuario (`User`)**: credenciales hasheadas con `bcrypt`, estado de cuenta y verificación por email.
- **Espacio de trabajo (`Workspace`)**: entidad principal con CRUD completo (`GET`, `POST`, `PUT`, `DELETE`).
- **Membresía (`Member`)**: relaciona `User` ↔ `Workspace` con rol (`owner`, `admin`, `user`) e invitaciones por email con token firmado.
- **Canal (`Channel`)**: relacionado a `Workspace` (`fk_id_espacio_trabajo`), con CRUD completo, gestión de miembros del canal (`miembros`, agregar miembros del workspace al canal) y opción de abandonar canal.
- **Mensaje de canal (`ChannelMessage`)**: relacionado a `Channel` y `User` (`populate` de autor), con CRUD completo.
- **Mensaje directo (`DirectMessage`)**: relacionado a `Workspace` y dos `User` (`remitente` / `destinatario`), con CRUD completo.

### Seguridad y middlewares del backend
- **CORS** habilitado (`cors`).
- **Validación de inputs** centralizada en [validation.middleware.js](./backend-slack/src/middlewares/validation.middleware.js) para `body`, `query` y `params` (incluyendo formato `ObjectId`).
- **Autenticación JWT** ([auth.middleware.js](./backend-slack/src/middlewares/auth.middleware.js)) con Bearer token y expiración configurable (`JWT_EXPIRES_IN`, por defecto `24h`).
- **Control de membresía y roles** ([workspace.middleware.js](./backend-slack/src/middlewares/workspace.middleware.js)) para operaciones sensibles (`owner`, `admin`, `user`).
- **Manejo centralizado de errores** ([error.middleware.js](./backend-slack/src/middlewares/error.middleware.js)).
- **Verificación de email y recuperación de contraseña** enviadas por correo real con **Nodemailer**.
- **Protección de datos sensibles**: `/api/users` requiere JWT y excluye el campo `password` de todas las respuestas.

### Frontend responsivo (`2000px` a `320px`)
- Pantallas de **registro, verificación de email, aceptación de invitaciones (`/accept-invite`), reenvío, login y forgot/reset password** (con visor para mostrar/ocultar contraseñas).
- **HomeScreen**: listado de espacios de trabajo, creación de workspaces y cierre de sesión.
- **WorkspaceScreen**: diseño de 3 columnas en escritorio y navegación adaptada a móvil (`< 700px` hasta `320px`) manteniendo el rail izquierdo siempre visible y escalando menús desplegables, modales y el panel de perfil hasta `320px`. Incluye CRUD completo de workspaces (editar/eliminar/cambiar desde el rail y desde `WorkspaceMenu`), canales (crear, editar, eliminar, agregar miembros del workspace desde `AddChannelMemberModal` y abandonar), miembros (invitación por email y expulsión), mensajes de canal y mensajes directos (con botón **Actualizar chat** en `.workspace-channel-tabs`), además de eliminación de la propia cuenta desde el panel de perfil.

---

## Instalación y ejecución local

### Requisitos previos
- Node.js `>= 18`
- Instancia de MongoDB (local o MongoDB Atlas)
- Cuenta de Gmail con contraseña de aplicación para Nodemailer

### 1. Levantar el Backend

```bash
cd backend-slack
cp .env.example .env
# Completar las variables en backend-slack/.env
npm install
npm run dev
```

El servidor quedará escuchando en `http://localhost:8080` (Swagger en `http://localhost:8080/api/docs`).

### 2. Levantar el Frontend

```bash
cd frontend_Slack
cp .env.example .env
# Verificar VITE_APP_URL_BACKEND='http://localhost:8080'
npm install
npm run dev
```

La aplicación abrirá en `http://localhost:5173`.

---

## Documentación detallada

- **Backend:** ver [backend-slack/README.md](./backend-slack/README.md)
- **Frontend:** ver [frontend_Slack/README.md](./frontend_Slack/README.md)
- **Postman Collection:** importar [backend-slack/docs/Slack-API.postman_collection.json](./backend-slack/docs/Slack-API.postman_collection.json) en Postman (incluye variables de colección y scripts que guardan automáticamente `auth_token`, `workspace_id`, `channel_id`, `message_id` y `dm_message_id`).
