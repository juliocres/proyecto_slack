import express from 'express'
import authMiddleware from '../middlewares/auth.middleware.js'
import workspaceMiddleware from '../middlewares/workspace.middleware.js'
import {
    validateObjectIdParams,
    validateMessageInput
} from '../middlewares/validation.middleware.js'
import {
    getDirectMessages,
    createDirectMessage,
    updateDirectMessage,
    deleteDirectMessage
} from '../controllers/directMessage.controller.js'

//Este router se monta en main.js con:
//app.use('/api/workspaces/:workspace_id/direct-messages', direct_message_router)
//mergeParams hace que request.params incluya el :workspace_id del path padre
const direct_message_router = express.Router({ mergeParams: true })

/*
(Todos los miembros) GET /api/workspaces/:workspace_id/direct-messages/:user_id
Trae el historial de mensajes directos con un miembro del workspace.
*/
/**
 * @openapi
 * /api/workspaces/{workspace_id}/direct-messages/{user_id}:
 *   get:
 *     tags:
 *       - DirectMessages
 *     summary: Listar mensajes directos con un miembro del workspace
 *     description: |
 *       Devuelve el historial de mensajes directos entre el usuario autenticado
 *       y el miembro indicado por `user_id` dentro del workspace, ordenado del
 *       mas viejo al mas nuevo, con remitente y destinatario populados.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WorkspaceId'
 *       - $ref: '#/components/parameters/UserId'
 *     responses:
 *       '200':
 *         description: Historial de mensajes directos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DirectMessagesListResponse'
 *       '400':
 *         description: Header Authorization invalido o algun id con formato incorrecto.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         description: El usuario autenticado no es miembro del workspace.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               ok: false
 *               status: 403
 *               message: No eres miembro de este espacio de trabajo
 *       '404':
 *         description: El workspace no existe o el destinatario no es miembro del workspace.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               workspace_no_encontrado:
 *                 summary: El workspace no existe
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   message: Workspace no encontrado
 *               destinatario_no_es_miembro:
 *                 summary: El destinatario no pertenece al workspace
 *                 value:
 *                   ok: false
 *                   status: 404
 *                   message: El usuario destinatario no es miembro de este espacio de trabajo
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
direct_message_router.get(
    '/:user_id',
    authMiddleware,
    validateObjectIdParams('workspace_id', 'user_id'),
    workspaceMiddleware([]),
    getDirectMessages
)

/*
(Todos los miembros activos) POST /api/workspaces/:workspace_id/direct-messages/:user_id
body: { content }
Envia un mensaje directo a un miembro del mismo espacio de trabajo.
*/
/**
 * @openapi
 * /api/workspaces/{workspace_id}/direct-messages/{user_id}:
 *   post:
 *     tags:
 *       - DirectMessages
 *     summary: Enviar un mensaje directo a un miembro del workspace
 *     description: |
 *       Crea y guarda un mensaje directo entre el usuario autenticado y otro
 *       miembro del mismo workspace. Ambos deben tener una membresia activa
 *       (con invitacion aceptada) en el workspace.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WorkspaceId'
 *       - $ref: '#/components/parameters/UserId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content:
 *                 type: string
 *                 maxLength: 2000
 *                 description: Texto del mensaje directo (tambien se acepta el campo `contenido`).
 *                 example: Hola, tenes un minuto para revisar el PR?
 *     responses:
 *       '201':
 *         description: Mensaje directo enviado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DirectMessageCreatedResponse'
 *       '400':
 *         description: Contenido invalido, destinatario inactivo o id con formato incorrecto.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               contenido_requerido:
 *                 summary: No se envio contenido o esta vacio
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   message: El contenido del mensaje es requerido
 *               contenido_largo:
 *                 summary: El mensaje supera los 2000 caracteres
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   message: El mensaje no puede superar los 2000 caracteres
 *               destinatario_inactivo:
 *                 summary: El destinatario todavia no acepto la invitacion
 *                 value:
 *                   ok: false
 *                   status: 400
 *                   message: El usuario destinatario todavia no es un miembro activo de este espacio de trabajo
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         description: El remitente no es miembro o su membresia no esta activa.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               no_es_miembro:
 *                 summary: No tiene membresia en el workspace
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   message: No eres miembro de este espacio de trabajo
 *               membresia_inactiva:
 *                 summary: Tiene invitacion pendiente o membresia inactiva
 *                 value:
 *                   ok: false
 *                   status: 403
 *                   message: Debes ser un miembro activo del espacio de trabajo para enviar mensajes directos
 *       '404':
 *         description: El workspace no existe o el destinatario no es miembro del workspace.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
direct_message_router.post(
    '/:user_id',
    authMiddleware,
    validateObjectIdParams('workspace_id', 'user_id'),
    workspaceMiddleware([]),
    validateMessageInput,
    createDirectMessage
)

/*
(Remitente del mensaje) PUT /api/workspaces/:workspace_id/direct-messages/:user_id/:message_id
body: { content }
Edita un mensaje directo enviado por el usuario autenticado.
*/
/**
 * @openapi
 * /api/workspaces/{workspace_id}/direct-messages/{user_id}/{message_id}:
 *   put:
 *     tags:
 *       - DirectMessages
 *     summary: Editar un mensaje directo
 *     description: |
 *       Actualiza el contenido de un mensaje directo y lo marca como editado.
 *       Solo el remitente del mensaje puede editarlo.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WorkspaceId'
 *       - $ref: '#/components/parameters/UserId'
 *       - $ref: '#/components/parameters/MessageId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content:
 *                 type: string
 *                 maxLength: 2000
 *                 example: Hola, ya actualice el PR!
 *     responses:
 *       '200':
 *         description: Mensaje directo actualizado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DirectMessageUpdatedResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
direct_message_router.put(
    '/:user_id/:message_id',
    authMiddleware,
    validateObjectIdParams('workspace_id', 'user_id', 'message_id'),
    workspaceMiddleware([]),
    validateMessageInput,
    updateDirectMessage
)

/*
(Remitente del mensaje) DELETE /api/workspaces/:workspace_id/direct-messages/:user_id/:message_id
Elimina un mensaje directo enviado por el usuario autenticado.
*/
/**
 * @openapi
 * /api/workspaces/{workspace_id}/direct-messages/{user_id}/{message_id}:
 *   delete:
 *     tags:
 *       - DirectMessages
 *     summary: Eliminar un mensaje directo
 *     description: |
 *       Elimina un mensaje directo. Solo el remitente del mensaje puede
 *       eliminarlo.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/WorkspaceId'
 *       - $ref: '#/components/parameters/UserId'
 *       - $ref: '#/components/parameters/MessageId'
 *     responses:
 *       '200':
 *         description: Mensaje directo eliminado correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DirectMessageDeletedResponse'
 *       '400':
 *         $ref: '#/components/responses/BadRequest'
 *       '401':
 *         $ref: '#/components/responses/Unauthorized'
 *       '403':
 *         $ref: '#/components/responses/Forbidden'
 *       '404':
 *         $ref: '#/components/responses/NotFound'
 *       '500':
 *         $ref: '#/components/responses/InternalServerError'
 */
direct_message_router.delete(
    '/:user_id/:message_id',
    authMiddleware,
    validateObjectIdParams('workspace_id', 'user_id', 'message_id'),
    workspaceMiddleware([]),
    deleteDirectMessage
)

export default direct_message_router
