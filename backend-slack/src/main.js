import connectMongoDB from "./config/mongo.config.js";

//connectMongoDB()

import express from 'express'
import errorHandlerMiddleware from "./middlewares/error.middleware.js";
import auth_router from "./routes/auth.router.js";
import user_router from "./routes/user.router.js";
import workspace_router from "./routes/workspace.router.js";
import member_router from "./routes/member.router.js";
import channel_router from "./routes/channels.router.js";
import direct_message_router from "./routes/directMessages.router.js";
import cors from 'cors'
import ENVIRONMENT from "./config/environment.config.js";
import swagger_document from './docs/swagger.js'
import requestLoggerMiddleware from './middlewares/requestLogger.middleware.js'


const PORT = ENVIRONMENT.PORT

const SWAGGER_UI_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Slack API - Documentación</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css" />
  <style>
    html { box-sizing: border-box; overflow-y: scroll; }
    *, *:before, *:after { box-sizing: inherit; }
    body { margin: 0; background: #fafafa; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js"></script>
  <script src="https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: '/api/docs.json',
        dom_id: '#swagger-ui',
        deepLinking: true,
        persistAuthorization: true,
        displayRequestDuration: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        layout: 'StandaloneLayout'
      });
    };
  </script>
</body>
</html>`

const app = express()

/*
Confia en el proxy (Vercel, Nginx, etc.) para que request.ip devuelva la IP
real del cliente y no la del proxy.
*/
app.set('trust proxy', true)

app.use(cors())

/*
Logger de consultas: se monta antes de Swagger y de las rutas para registrar
todas las peticiones que recibe el servidor (incluidas 404 y /api/docs).
El body de POST, PUT y DELETE se guarda cifrado con LOGGER_PRIVATE_KEY, salvo
en login, registro y restablecimiento de contraseña (ver requestLogger.middleware.js).
*/
app.use(requestLoggerMiddleware)

app.use(express.json())

/*
Documentacion de la API (Swagger UI).

IMPORTANTE:
- Se monta ANTES del middleware que conecta a MongoDB para que la
  documentacion funcione aunque la base de datos este caida o lenta.
- Carga los assets de Swagger UI desde CDN apuntando a /api/docs.json para
  evitar pantallas en blanco en despliegues serverless como Vercel.
*/
app.get(
    ['/api/docs', '/api/docs/'],
    (request, response) => {
        response.setHeader('Content-Type', 'text/html; charset=utf-8')
        return response.status(200).send(SWAGGER_UI_HTML)
    }
)

//Especificacion OpenAPI cruda (util para Postman, Insomnia, Redoc, etc.)
app.get(
    '/api/docs.json',
    (request, response) => {
        return response.status(200).json(swagger_document)
    }
)

//Ruta raiz de estado/bienvenida para verificar rapidamente que la API esta online
app.get(
    '/',
    (request, response) => {
        return response.status(200).json({
            ok: true,
            status: 200,
            message: 'Slack API funcionando correctamente',
            docs: '/api/docs',
            openapi: '/api/docs.json'
        })
    }
)

app.use(async (req, res, next) => {
    try {
        await connectMongoDB()
        next()
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        return res.status(500).json({
            ok: false,
            status: 500,
            message: "Error connecting to MongoDB"
        });
    }
})

app.use('/api/auth', auth_router)

app.use('/api/users', user_router)

app.use('/api/workspaces', workspace_router)

app.use('/api/workspaces/:workspace_id/members', member_router)

app.use('/api/workspaces/:workspace_id/channels', channel_router)

app.use('/api/workspaces/:workspace_id/direct-messages', direct_message_router)

app.use(
    errorHandlerMiddleware
)

/*
En Vercel (serverless) NO se usa un servidor escuchando en un puerto: @vercel/node
toma el export por defecto de este archivo y lo usa como handler de la funcion.
Por eso solo hacemos app.listen() cuando NO estamos en Vercel (ej: en local).
*/
export default app

if (!process.env.VERCEL) {
    app.listen(
        PORT,
        () => {
            console.log(
                `El servidor se esta escuchando correctamente en http://localhost:${PORT}`
            )
        }
    )
}

