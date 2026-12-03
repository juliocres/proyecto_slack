# Slack Clone - Frontend (React + Vite)

Interfaz web responsiva (`2000px` a `320px`) inspirada en Slack, desarrollada con **React 19, Vite y React Router**, integrada por completo con la API REST del backend.

- **Aplicación desplegada (Vercel):** https://proyecto-slack-8918.vercel.app
- **Backend conectado:** https://proyectoslack-backend-slack.vercel.app

---

## 1. Funcionalidades implementadas

### Autenticación y cuenta
- **Registro de usuarios** (`/register`) con aviso de verificación por correo.
- **Verificación de email** (`/verify-email?verification_token=...`) y **reenvío de verificación** (`/resend_email_verification`).
- **Inicio de sesión** (`/login`) guardando el JWT en `localStorage`.
- **Recuperación y restablecimiento de contraseña** (`/forgot-password` y `/reset-password`).
- **Protección de rutas privadas** (`AuthMiddleware`) con validación de expiración del token (`exp`) y redirección automática a `/login` al expirar o cerrar sesión.

### Gestión de espacios de trabajo (Workspaces)
- **Listado y acceso** a los espacios de trabajo en `HomeScreen` (`/`).
- **Creación** de nuevos workspaces (`/workspaces/new`).
- **Selector estilo Slack + edición y eliminación** de workspaces desde el menú del rail izquierdo (`WorkspaceRailTeamMenu`) y desde el menú del encabezado del sidebar (`WorkspaceMenu`, accesible también en móvil `< 700px`).
- **Invitación de miembros** por email con selección de rol (`user` o `admin`) para owners y admins (`InviteMemberModal`).

### Canales, mensajes y mensajes directos
- **CRUD completo de canales:** listar, filtrar por búsqueda, ver detalle, crear, editar (`owner`/`admin`), eliminar (`owner`/`admin`) y abandonar canal.
- **CRUD completo de mensajes de canal:** leer historial agrupado por fecha y autor, enviar mensajes, editar inline (autor) y eliminar con confirmación (autor o `owner`/`admin`).
- **CRUD completo de mensajes directos (DM):** conversaciones 1 a 1 con cualquier miembro del workspace (enviar, editar y eliminar mensajes).
- **Perfil de usuario:** menú de estado (`Disponible` / `Ausente`) y panel lateral de perfil con hora local en vivo.

### Diseño responsive (2000px a 320px)
- En escritorio (`>= 700px`): layout de tres columnas estilo Slack (rail izquierdo + sidebar de canales/miembros + área de chat de ancho completo).
- En móvil (`< 700px` hasta `320px`): navegación alternada entre sidebar y chat con botón de volver, hero compacto en canales/DM, y `HomeScreen` sin desborde horizontal.

---

## 2. Estructura del proyecto

```text
frontend_Slack/
├── src/
│   ├── Components/       UI modular (modales CRUD, menús, listas, mensajes, formularios)
│   ├── Middlewares/      AuthMiddleware (protección de rutas privadas + expiración JWT)
│   ├── context/          WorkspaceContext, ChannelContext, MessageContext, DirectMessageContext
│   ├── hooks/            useForm, useRequest, useWorkspaceList
│   ├── screens/          HomeScreen, WorkspaceScreen, WorkspaceNewScreen y pantallas de Auth
│   ├── services/         authService, workspaceService, channelService, directMessageService
│   ├── utils/            authToken, avatar
│   ├── App.jsx           Definición de rutas
│   ├── globals.css       Variables CSS y estilos base
│   └── main.jsx          Punto de entrada React
├── .env.example
├── package.json
├── vercel.json           Rewrite SPA para React Router en Vercel
└── vite.config.js
```

---

## 3. Configuración y ejecución local

### Variables de entorno

Crear `frontend_Slack/.env` a partir de `.env.example`:

```env
VITE_APP_URL_BACKEND='http://localhost:8080'
```

*(En producción/Vercel configurar `VITE_APP_URL_BACKEND` apuntando a la URL pública del backend desplegado.)*

### Comandos

```bash
cd frontend_Slack
npm install
npm run dev      # servidor de desarrollo Vite (http://localhost:5173)
npm run build    # compilación de producción en dist/
npm run preview  # vista previa local del build de producción
npm run lint     # verificación con ESLint
```
