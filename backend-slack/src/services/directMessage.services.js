/*
SERVICES: capa de logica de negocio.

Los services NO conocen HTTP (no reciben request/response): reciben datos
planos, aplican las reglas de negocio (validaciones, verificaciones) y se
comunican con los repositories para acceder a la DB.
*/

import directMessage_repository from "../repositories/directMessage.repository.js"
import member_repository from "../repositories/member.repository.js"
import ServerError from "../utils/error.util.js"

const MAX_MESSAGE_LENGTH = 2000

/*
Obtener el historial de mensajes directos entre el usuario autenticado y otro
miembro dentro de un espacio de trabajo:
    - valida que ambos usuarios sean miembros del workspace
    - trae la conversacion ordenada del mensaje mas viejo al mas nuevo
*/
export async function getDirectMessages(workspace_id, current_user_id, target_user_id) {

    if (!target_user_id) {
        throw new ServerError('El user_id del destinatario es requerido', 400)
    }

    const sender_membership = await member_repository.getMembershipByUserAndWorkspace(
        current_user_id,
        workspace_id
    )

    if (!sender_membership) {
        throw new ServerError('No eres miembro de este espacio de trabajo', 403)
    }

    const recipient_membership = await member_repository.getMembershipByUserAndWorkspace(
        target_user_id,
        workspace_id
    )

    if (!recipient_membership) {
        throw new ServerError('El usuario destinatario no es miembro de este espacio de trabajo', 404)
    }

    const messages = await directMessage_repository.getConversation(
        workspace_id,
        current_user_id,
        target_user_id
    )

    return messages
}

/*
Enviar un mensaje directo a un miembro del mismo espacio de trabajo:
    - valida que el contenido venga y no supere los 2000 caracteres
    - valida que el remitente tenga una membresia activa en el workspace
    - valida que el destinatario pertenezca al workspace y este activo
    - guarda y devuelve el mensaje con remitente y destinatario populados
*/
export async function createDirectMessage(workspace_id, current_user_id, target_user_id, content) {

    if (!target_user_id) {
        throw new ServerError('El user_id del destinatario es requerido', 400)
    }

    if (typeof content !== 'string' || !content.trim()) {
        throw new ServerError('El contenido del mensaje es requerido', 400)
    }

    const message_content = content.trim()

    if (message_content.length > MAX_MESSAGE_LENGTH) {
        throw new ServerError('El mensaje no puede superar los 2000 caracteres', 400)
    }

    const sender_membership = await member_repository.getMembershipByUserAndWorkspace(
        current_user_id,
        workspace_id
    )

    if (!sender_membership) {
        throw new ServerError('No eres miembro de este espacio de trabajo', 403)
    }

    if (!sender_membership.invitacion_aceptada || !sender_membership.activo) {
        throw new ServerError('Debes ser un miembro activo del espacio de trabajo para enviar mensajes directos', 403)
    }

    const recipient_membership = await member_repository.getMembershipByUserAndWorkspace(
        target_user_id,
        workspace_id
    )

    if (!recipient_membership) {
        throw new ServerError('El usuario destinatario no es miembro de este espacio de trabajo', 404)
    }

    if (!recipient_membership.invitacion_aceptada || !recipient_membership.activo) {
        throw new ServerError('El usuario destinatario todavia no es un miembro activo de este espacio de trabajo', 400)
    }

    const message_created = await directMessage_repository.create(
        message_content,
        workspace_id,
        current_user_id,
        target_user_id
    )

    return message_created
}

/*
Verifica que el mensaje directo pertenezca al workspace y a la conversacion
entre current_user_id y target_user_id.
*/
function messageBelongsToConversation(message, workspace_id, user_a_id, user_b_id) {
    if (!message) {
        return false
    }

    if (message.fk_id_espacio_trabajo.toString() !== workspace_id.toString()) {
        return false
    }

    const sender_id = message.fk_id_remitente.toString()
    const recipient_id = message.fk_id_destinatario.toString()
    const a = user_a_id.toString()
    const b = user_b_id.toString()

    return (sender_id === a && recipient_id === b) || (sender_id === b && recipient_id === a)
}

/*
Editar un mensaje directo:
    - valida el contenido (requerido, max 2000 caracteres)
    - valida que el usuario sea miembro activo del workspace
    - valida que el mensaje exista y pertenezca a esta conversacion del workspace
    - solo el remitente del mensaje puede editarlo
*/
export async function updateDirectMessage(workspace_id, current_user_id, target_user_id, message_id, content) {

    if (!target_user_id) {
        throw new ServerError('El user_id del destinatario es requerido', 400)
    }

    if (!message_id) {
        throw new ServerError('El message_id es requerido', 400)
    }

    if (typeof content !== 'string' || !content.trim()) {
        throw new ServerError('El contenido del mensaje es requerido', 400)
    }

    const message_content = content.trim()

    if (message_content.length > MAX_MESSAGE_LENGTH) {
        throw new ServerError('El mensaje no puede superar los 2000 caracteres', 400)
    }

    const sender_membership = await member_repository.getMembershipByUserAndWorkspace(
        current_user_id,
        workspace_id
    )

    if (!sender_membership) {
        throw new ServerError('No eres miembro de este espacio de trabajo', 403)
    }

    if (!sender_membership.invitacion_aceptada || !sender_membership.activo) {
        throw new ServerError('Debes ser un miembro activo del espacio de trabajo para editar mensajes directos', 403)
    }

    const message_found = await directMessage_repository.getById(message_id)

    if (!messageBelongsToConversation(message_found, workspace_id, current_user_id, target_user_id)) {
        throw new ServerError('Mensaje directo no encontrado', 404)
    }

    if (message_found.fk_id_remitente.toString() !== current_user_id.toString()) {
        throw new ServerError('Solo puedes editar tus propios mensajes directos', 403)
    }

    const message_updated = await directMessage_repository.updateById(
        message_found._id,
        message_content
    )

    return message_updated
}

/*
Eliminar un mensaje directo:
    - valida que el usuario sea miembro activo del workspace
    - valida que el mensaje exista y pertenezca a esta conversacion del workspace
    - solo el remitente del mensaje puede eliminarlo
*/
export async function deleteDirectMessage(workspace_id, current_user_id, target_user_id, message_id) {

    if (!target_user_id) {
        throw new ServerError('El user_id del destinatario es requerido', 400)
    }

    if (!message_id) {
        throw new ServerError('El message_id es requerido', 400)
    }

    const sender_membership = await member_repository.getMembershipByUserAndWorkspace(
        current_user_id,
        workspace_id
    )

    if (!sender_membership) {
        throw new ServerError('No eres miembro de este espacio de trabajo', 403)
    }

    if (!sender_membership.invitacion_aceptada || !sender_membership.activo) {
        throw new ServerError('Debes ser un miembro activo del espacio de trabajo para eliminar mensajes directos', 403)
    }

    const message_found = await directMessage_repository.getById(message_id)

    if (!messageBelongsToConversation(message_found, workspace_id, current_user_id, target_user_id)) {
        throw new ServerError('Mensaje directo no encontrado', 404)
    }

    if (message_found.fk_id_remitente.toString() !== current_user_id.toString()) {
        throw new ServerError('Solo puedes eliminar tus propios mensajes directos', 403)
    }

    await directMessage_repository.deleteById(message_found._id)

    return message_found
}
