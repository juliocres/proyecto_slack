# Slack API - Documentación del Backend

API REST construida con **Node.js, Express 5 y MongoDB (Mongoose)** para una plataforma de colaboración tipo Slack.

### Despliegue público, documentación interactiva y pruebas
- **API en producción (Vercel):** https://proyectoslack-backend-slack.vercel.app
- **Swagger UI:** https://proyectoslack-backend-slack.vercel.app/api/docs (`GET /api/docs`)
- **Especificación OpenAPI (JSON):** https://proyectoslack-backend-slack.vercel.app/api/docs.json (`GET /api/docs.json`)
- **Colección de Postman:** [docs/Slack-API.postman_collection.json](./docs/Slack-API.postman_collection.json)

---

## 1. Alcance y funcionalidades implementadas

| Área | Funcionalidades | Estado |
| --- | --- | --- |
| **Autenticación** | Registro con hash `bcrypt`, verificación de email por enlace (`nodemailer`), reenvío de verificación, login con JWT con expiración (`JWT_EXPIRES_IN`), `forgot-password` y `reset-password` | ✅ Implementado |
| **Usuarios** | Listado, detalle (protegidos con JWT y sin exponer `password`) y eliminación de la propia cuenta en cascada | ✅ Implementado |
| **Workspaces** | CRUD completo (`GET`, `POST`, `PUT`, `DELETE`) y consulta de miembros | ✅ Implementado |
| **Miembros** | Invitación por email con token firmado (7 días), aceptación por link y expulsión de miembros con control de roles (`owner`, `admin`, `user`) | ✅ Implementado |
| **Canales** | CRUD completo dentro del workspace (`GET`, `POST`, `PUT`, `DELETE`), agregar miembros del workspace al canal (`POST .../members`) y abandonar canal (`POST .../leave`) | ✅ Implementado |
| **Mensajes de canal** | CRUD completo (`GET`, `POST`, `PUT`, `DELETE`) con marca de edición y permisos por autor/rol | ✅ Implementado |
| **Mensajes directos** | CRUD completo (`GET`, `POST`, `PUT`, `DELETE`) entre miembros activos del mismo workspace | ✅ Implementado |
| **Middlewares** | CORS, validación de inputs (`validation.middleware.js`), autenticación JWT (`auth.middleware.js`), permisos de workspace (`workspace.middleware.js`), logger con body cifrado (`requestLogger.middleware.js`) y manejo centralizado de errores (`error.middleware.js`) | ✅ Implementado |
| **Documentación** | Swagger UI (`/api/docs`) + Postman Collection | ✅ Implementado |

---

## 2. Stack y arquitectura en capas

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express 5
- **Base de datos:** MongoDB + Mongoose (`ref` + `populate`)
- **Seguridad:** `bcrypt`, `jsonwebtoken` (Bearer tokens con expiración), `dotenv`, `cors`
- **Emails:** `nodemailer` (Gmail SMTP) + plantillas HTML
- **Documentación:** `swagger-jsdoc`, `swagger-ui-express` y Postman Collection v2.1
- **Despliegue:** Serverless compatible con Vercel (`vercel.json` + `@vercel/node`); en local ejecuta `app.listen`.

```text
backend-slack/
├── docs/
│   └── Slack-API.postman_collection.json
├── src/
│   ├── config/          Variables de entorno (dotenv), conexión MongoDB y mailer
│   ├── controllers/     Capa HTTP delgada: leen request y arman response
│   ├── docs/            Definición OpenAPI/Swagger
│   ├── middlewares/     auth, validation, workspace, requestLogger y errorHandler
│   ├── models/          Schemas Mongoose con relaciones (ref)
│   ├── repositories/    Acceso a datos en MongoDB (incluye populate)
│   ├── routes/          Definición de rutas, middlewares y anotaciones OpenAPI
│   ├── services/        Lógica de negocio pura (sin conocer HTTP)
│   ├── utils/           bcrypt, crypto, ServerError y plantillas de email
│   └── main.js          Punto de entrada Express
├── .env.example
├── package.json
└── vercel.json
```

Flujo de cada request:

```text
Request → CORS → Logger → express.json → Router → Middlewares (Auth / Validation / Workspace)
       → Controller → Service → Repository → MongoDB
       ↘ errorHandlerMiddleware (ante cualquier error)
```

---

## 3. Configuración y ejecución local

### Variables de entorno

Crear `backend-slack/.env` tomando como base `.env.example`:

| Variable | Descripción |
| --- | --- |
| `MONGO_DB_URI` | URI de conexión a MongoDB (local o Atlas) |
| `MONGO_DB_NAME` | Nombre de la base de datos |
| `JWT_SECRET` | Secreto para firmar los JWT |
| `JWT_EXPIRES_IN` | Duración del JWT de sesión (por defecto `24h`, ej: `1h`, `24h`, `7d`) |
| `GMAIL_USER` | Cuenta de Gmail para envío de correos con Nodemailer |
| `GMAIL_PASSWORD` | Contraseña de aplicación de Gmail |
| `URL_BACKEND` | URL pública o local del backend |
| `URL_FRONTEND` | URL pública o local del frontend (usada en links de emails) |
| `PORT` | Puerto local (ej. `8080`) |
| `LOGGER_PRIVATE_KEY` | Clave para cifrar con AES-256-GCM el body de `POST/PUT/DELETE` en el logger |

### Comandos

```bash
cd backend-slack
npm install
npm run dev     # desarrollo con node --watch ./src/main.js
npm start       # producción con node ./src/main.js
```

Con el servidor levantado en local:
- API base: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/api/docs`
- OpenAPI JSON: `http://localhost:8080/api/docs.json`

---

## 4. Autenticación, seguridad y roles

- **Header esperado en rutas protegidas:**
  ```http
  Authorization: Bearer <auth_token>
  ```
- **Expiración de tokens:**
  - Token de sesión (login): `JWT_EXPIRES_IN` (por defecto `24h`).
  - Token de verificación de email: `7d`.
  - Token de invitación a workspace: `7d`.
  - Token de restablecimiento de contraseña: `15m`.
- **Errores de autenticación:**
  - Header ausente o malformado → `401` (`Auth header is required` / `Auth header is malformed`).
  - Token expirado → `401` (`Auth token has expired`).
  - Token inválido → `401` (`Auth token is invalid!`).
- **Roles dentro de cada workspace:**
  - `owner`: acceso total (editar y eliminar workspace, invitar/expulsar miembros, administrar canales y moderar mensajes).
  - `admin`: editar workspace, invitar/expulsar miembros (salvo `owner`), editar/eliminar canales y moderar mensajes.
  - `user`: consultar workspace/miembros, crear y abandonar canales, enviar/editar/eliminar sus propios mensajes y mensajes directos.

---

## 5. Formato estándar de respuestas

### Éxito (`2xx`)
```json
{
  "ok": true,
  "status": 200,
  "message": "Mensaje descriptivo",
  "data": {}
}
```

### Error (`4xx` / `5xx`)
```json
{
  "ok": false,
  "status": 400,
  "message": "Descripción del error"
}
```

---

## 6. Resumen de endpoints (33 rutas)

| # | Método | Ruta | Acceso |
| --- | --- | --- | --- |
| 1 | `POST` | `/api/auth/register` | Público |
| 2 | `POST` | `/api/auth/login` | Público |
| 3 | `GET` | `/api/auth/verify-email?verification_token=...` | Público |
| 4 | `GET` | `/api/auth/verify-email/:email/resend` | Público |
| 5 | `POST` | `/api/auth/forgot-password` | Público |
| 6 | `POST` | `/api/auth/reset-password` | Público |
| 7 | `GET` | `/api/users` | Bearer |
| 8 | `GET` | `/api/users/:user_id` | Bearer |
| 9 | `DELETE` | `/api/users/:user_id` | Bearer (propia cuenta) |
| 10 | `GET` | `/api/workspaces` | Bearer |
| 11 | `POST` | `/api/workspaces` | Bearer |
| 12 | `GET` | `/api/workspaces/:workspace_id` | Miembro |
| 13 | `GET` | `/api/workspaces/:workspace_id/members` | Miembro |
| 14 | `PUT` | `/api/workspaces/:workspace_id` | Owner / Admin |
| 15 | `DELETE` | `/api/workspaces/:workspace_id` | Owner |
| 16 | `POST` | `/api/workspaces/:workspace_id/members/invite` | Owner / Admin |
| 17 | `GET` | `/api/workspaces/:workspace_id/members/accept-invite/:invitation_token` | Público (token firmado) |
| 18 | `DELETE` | `/api/workspaces/:workspace_id/members/:member_id` | Owner / Admin |
| 19 | `GET` | `/api/workspaces/:workspace_id/channels` | Miembro |
| 20 | `POST` | `/api/workspaces/:workspace_id/channels` | Miembro |
| 21 | `GET` | `/api/workspaces/:workspace_id/channels/:channel_id` | Miembro |
| 22 | `PUT` | `/api/workspaces/:workspace_id/channels/:channel_id` | Owner / Admin |
| 23 | `DELETE` | `/api/workspaces/:workspace_id/channels/:channel_id` | Owner / Admin |
| 24 | `POST` | `/api/workspaces/:workspace_id/channels/:channel_id/members` | Miembro |
| 25 | `POST` | `/api/workspaces/:workspace_id/channels/:channel_id/leave` | Miembro |
| 26 | `GET` | `/api/workspaces/:workspace_id/channels/:channel_id/messages` | Miembro |
| 27 | `POST` | `/api/workspaces/:workspace_id/channels/:channel_id/messages` | Miembro activo |
| 28 | `PUT` | `/api/workspaces/:workspace_id/channels/:channel_id/messages/:message_id` | Autor |
| 29 | `DELETE` | `/api/workspaces/:workspace_id/channels/:channel_id/messages/:message_id` | Autor / Owner / Admin |
| 30 | `GET` | `/api/workspaces/:workspace_id/direct-messages/:user_id` | Miembro |
| 31 | `POST` | `/api/workspaces/:workspace_id/direct-messages/:user_id` | Miembro activo |
| 32 | `PUT` | `/api/workspaces/:workspace_id/direct-messages/:user_id/:message_id` | Remitente |
| 33 | `DELETE` | `/api/workspaces/:workspace_id/direct-messages/:user_id/:message_id` | Remitente |

Para ver ejemplos completos de payloads y respuestas, importá [docs/Slack-API.postman_collection.json](./docs/Slack-API.postman_collection.json) en Postman o visitá `/api/docs`.
