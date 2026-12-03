# Slack Clone - Frontend (React + Vite)

Interfaz web responsiva (`2000px` a `320px`) inspirada en Slack, desarrollada con **React 19, Vite y React Router**, integrada por completo con la API REST del backend.

- **Aplicación desplegada (Vercel):** https://workchat-proyecto-final-utn.vercel.app
- **Backend conectado:** https://proyectoslack-backend-slack.vercel.app

---

## 1. Funcionalidades implementadas

### Autenticación y cuenta
- **Registro de usuarios** (`/register`) con aviso de verificación por correo.
- **Verificación de email** (`/verify-email?verification_token=...`) y **reenvío de verificación** (`/resend_email_verification`).
- **Inicio de sesión** (`/login`) guardando el JWT en `localStorage`.
- **Recuperación y restablecimiento de contraseña** (`/forgot-password` y `/reset-password`).
- **Visor de contraseña** (mostrar/ocultar con ícono de ojo) integrado en todos los campos de contraseña (`FormField`).
- **Protección de rutas privadas** (`AuthMiddleware`) con validación de expiración del token (`exp`) y redirección automática a `/login` al expirar o cerrar sesión.
- **Eliminación de la propia cuenta** desde el panel de perfil (`UserProfilePanel` + `DeleteAccountModal`), borrando en cascada membresías y espacios de trabajo propios, limpiando el token y redirigiendo a `/login`.

### Gestión de espacios de trabajo (Workspaces)
- **Listado y acceso** a los espacios de trabajo en `HomeScreen` (`/`).
- **Creación** de nuevos workspaces (`/workspaces/new`).
- **Selector estilo Slack + edición y eliminación** de workspaces desde el menú del rail izquierdo (`WorkspaceRailTeamMenu`) y desde el menú del encabezado del sidebar (`WorkspaceMenu`, accesible también en móvil `< 700px`).
- **Gestión de miembros:** invitación por email con selección de rol (`user` o `admin`, `InviteMemberModal`), pantalla de aceptación de invitación (`/accept-invite`, `AcceptInviteScreen`) y expulsión de miembros con confirmación (`ChannelMembersModal`) para owners y admins.

### Canales, mensajes y mensajes directos
- **CRUD completo de canales:** listar, filtrar por búsqueda, consultar detalle actualizado (`GET /channels/:channel_id`) y miembros (`ChannelMembersModal`), agregar miembros existentes del workspace al canal (`AddChannelMemberModal` → `POST /channels/:channel_id/members`), crear, editar (`owner`/`admin`), eliminar (`owner`/`admin`) y abandonar canal (`ChannelMenu` + `LeaveChannelModal`) para cualquier miembro.
- **CRUD completo de mensajes de canal:** leer historial agrupado por fecha y autor, enviar mensajes, editar inline (autor), eliminar con confirmación (autor o `owner`/`admin`) y botón **Actualizar chat** en la barra `.workspace-channel-tabs` para recargar mensajes nuevos sin parpadeo.
- **CRUD completo de mensajes directos (DM):** conversaciones 1 a 1 con cualquier miembro del workspace (enviar, editar, eliminar y actualizar mensajes).
- **Perfil de usuario:** menú de estado (`Disponible` / `Ausente`), panel lateral de perfil con datos actualizados desde la API (`GET /api/users/:user_id`), hora local en vivo y acceso a eliminación de cuenta.

### Diseño responsive (2000px a 320px)
- En escritorio (`>= 700px`): layout de tres columnas estilo Slack (rail izquierdo + sidebar de canales/miembros + área de chat de ancho completo).
- En móvil (`< 700px` hasta `320px`): el rail izquierdo (`.workspace-rail`) permanece siempre visible, navegación alternada entre sidebar y chat con botón de volver, menús desplegables, modales y panel de perfil escalados progresivamente hasta `320px`, y `HomeScreen` sin desborde horizontal.

---

## 2. Estructura del proyecto

```text
frontend_Slack/
├── src/
│   ├── Components/       UI modular (modales CRUD, menús, listas, mensajes, perfil, formularios)
│   ├── Middlewares/      AuthMiddleware (protección de rutas privadas + expiración JWT)
│   ├── context/          WorkspaceContext, ChannelContext, MessageContext, DirectMessageContext
│   ├── hooks/            useForm, useRequest, useWorkspaceList
│   ├── screens/          HomeScreen, WorkspaceScreen, WorkspaceNewScreen y pantallas de Auth/Invite
│   ├── services/         authService, userService, workspaceService, channelService, directMessageService
│   ├── utils/            authToken, avatar, channelMembers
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
