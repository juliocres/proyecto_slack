import {
    getDirectMessages as getDirectMessagesService,
    createDirectMessage as createDirectMessageService,
    updateDirectMessage as updateDirectMessageService,
    deleteDirectMessage as deleteDirectMessageService
} from '../services/directMessage.services.js'

/*
Los controllers son una capa delgada: solo manejan HTTP.
Extraen los datos del request, delegan la logica de negocio al service
correspondiente y arman la response con el status code apropiado.
*/

/*
(Todos los miembros) GET /api/workspaces/:workspace_id/direct-messages/:user_id
Trae el historial de mensajes directos entre el usuario autenticado y :user_id
dentro del espacio de trabajo.
*/
export async function getDirectMessages(request, response) {

    const { workspace_id, user_id: target_user_id } = request.params
    const current_user_id = request.user.id

    const messages = await getDirectMessagesService(
        workspace_id,
        current_user_id,
        target_user_id
    )

    return response.status(200).send({
        ok: true,
        message: "Mensajes directos obtenidos correctamente",
        status: 200,
        data: {
            messages: messages
        }
    })
}

/*
(Todos los miembros activos) POST /api/workspaces/:workspace_id/direct-messages/:user_id
body: { content }
Envia un mensaje directo al miembro :user_id del mismo workspace.
*/
export async function createDirectMessage(request, response) {

    const { workspace_id, user_id: target_user_id } = request.params
    const current_user_id = request.user.id
    const content = request.body?.content ?? request.body?.contenido

    const message_created = await createDirectMessageService(
        workspace_id,
        current_user_id,
        target_user_id,
        content
    )

    return response.status(201).send({
        ok: true,
        message: "Mensaje directo enviado correctamente",
        status: 201,
        data: {
            message_created: message_created
        }
    })
}

/*
(Remitente del mensaje) PUT /api/workspaces/:workspace_id/direct-messages/:user_id/:message_id
body: { content }
Edita un mensaje directo enviado por el usuario autenticado.
*/
export async function updateDirectMessage(request, response) {

    const { workspace_id, user_id: target_user_id, message_id } = request.params
    const current_user_id = request.user.id
    const content = request.body?.content ?? request.body?.contenido

    const message_updated = await updateDirectMessageService(
        workspace_id,
        current_user_id,
        target_user_id,
        message_id,
        content
    )

    return response.status(200).send({
        ok: true,
        message: "Mensaje directo actualizado correctamente",
        status: 200,
        data: {
            message_updated: message_updated
        }
    })
}

/*
(Remitente del mensaje) DELETE /api/workspaces/:workspace_id/direct-messages/:user_id/:message_id
Elimina un mensaje directo enviado por el usuario autenticado.
*/
export async function deleteDirectMessage(request, response) {

    const { workspace_id, user_id: target_user_id, message_id } = request.params
    const current_user_id = request.user.id

    const message_deleted = await deleteDirectMessageService(
        workspace_id,
        current_user_id,
        target_user_id,
        message_id
    )

    return response.status(200).send({
        ok: true,
        message: "Mensaje directo eliminado correctamente",
        status: 200,
        data: {
            message_deleted: message_deleted
        }
    })
}
