import {
    getChannelMessages as getChannelMessagesService,
    createChannelMessage as createChannelMessageService,
    updateChannelMessage as updateChannelMessageService,
    deleteChannelMessage as deleteChannelMessageService
} from '../services/message.services.js'

/*
Los controllers son una capa delgada: solo manejan HTTP.
Extraen los datos del request, delegan la logica de negocio al service
correspondiente y arman la response con el status code apropiado.
*/

/*
(Todos los miembros) GET /api/workspaces/:workspace_id/channels/:channel_id/messages
Trae el historial de mensajes de ese canal especifico.
*/
export async function getChannelMessages(request, response) {

    const { workspace_id, channel_id } = request.params

    const messages = await getChannelMessagesService(workspace_id, channel_id)

    return response.status(200).send({
        ok: true,
        message: "Mensajes obtenidos correctamente",
        status: 200,
        data: {
            messages: messages
        }
    })
}

/*
(Todos los miembros activos) POST /api/workspaces/:workspace_id/channels/:channel_id/messages
body: { content }
Envia un mensaje en el canal en nombre del miembro autenticado del workspace.
*/
export async function createChannelMessage(request, response) {

    const { workspace_id, channel_id } = request.params
    const content = request.body?.content ?? request.body?.contenido
    const user_id = request.user.id

    const message_created = await createChannelMessageService(
        workspace_id,
        channel_id,
        user_id,
        content
    )

    return response.status(201).send({
        ok: true,
        message: "Mensaje enviado correctamente",
        status: 201,
        data: {
            message_created: message_created
        }
    })
}

/*
(Autor del mensaje) PUT /api/workspaces/:workspace_id/channels/:channel_id/messages/:message_id
body: { content }
Edita el contenido de un mensaje del canal.
*/
export async function updateChannelMessage(request, response) {

    const { workspace_id, channel_id, message_id } = request.params
    const content = request.body?.content ?? request.body?.contenido
    const user_id = request.user.id

    const message_updated = await updateChannelMessageService(
        workspace_id,
        channel_id,
        message_id,
        user_id,
        content
    )

    return response.status(200).send({
        ok: true,
        message: "Mensaje actualizado correctamente",
        status: 200,
        data: {
            message_updated: message_updated
        }
    })
}

/*
(Autor o owner/admin) DELETE /api/workspaces/:workspace_id/channels/:channel_id/messages/:message_id
Elimina un mensaje del canal.
*/
export async function deleteChannelMessage(request, response) {

    const { workspace_id, channel_id, message_id } = request.params
    const user_id = request.user.id

    const message_deleted = await deleteChannelMessageService(
        workspace_id,
        channel_id,
        message_id,
        user_id
    )

    return response.status(200).send({
        ok: true,
        message: "Mensaje eliminado correctamente",
        status: 200,
        data: {
            message_deleted: message_deleted
        }
    })
}
