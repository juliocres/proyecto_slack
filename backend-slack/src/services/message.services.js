/*
SERVICES: capa de logica de negocio.

Los services NO conocen HTTP (no reciben request/response): reciben datos
planos, aplican las reglas de negocio (validaciones, verificaciones) y se
comunican con los repositories para acceder a la DB.
*/

import channelMessage_repository from "../repositories/channelMessage.repository.js"
import member_repository from "../repositories/member.repository.js"
import ServerError from "../utils/error.util.js"
import { getChannelById } from "./channel.services.js"

const MAX_MESSAGE_LENGTH = 2000

/*
Obtener el historial de mensajes de un canal:
    - valida que el canal exista y pertenezca al workspace (reutiliza la
      logica del service de canales)
    - trae los mensajes del canal con los datos del autor
*/
export async function getChannelMessages(workspace_id, channel_id){

    await getChannelById(workspace_id, channel_id)

    const messages = await channelMessage_repository.getAllByChannelId(channel_id)

    return messages
}

/*
Enviar un mensaje en un canal:
    - valida que el contenido venga y no supere los 2000 caracteres
    - valida que el autor tenga una membresia activa (con invitacion aceptada)
      en el workspace del canal
    - valida que el canal exista y pertenezca al workspace
    - guarda el mensaje asociado al canal y al usuario autor
*/
export async function createChannelMessage(workspace_id, channel_id, user_id, content){

    if(typeof content !== 'string' || !content.trim()){
        throw new ServerError('El contenido del mensaje es requerido', 400)
    }

    const message_content = content.trim()

    if(message_content.length > MAX_MESSAGE_LENGTH){
        throw new ServerError('El mensaje no puede superar los 2000 caracteres', 400)
    }

    const membership = await member_repository.getMembershipByUserAndWorkspace(
        user_id,
        workspace_id
    )

    if(!membership){
        throw new ServerError('No eres miembro de este espacio de trabajo', 403)
    }

    if(!membership.invitacion_aceptada || !membership.activo){
        throw new ServerError('Debes ser un miembro activo del espacio de trabajo para enviar mensajes', 403)
    }

    const channel_found = await getChannelById(workspace_id, channel_id)

    const message_created = await channelMessage_repository.create(
        message_content,
        channel_found._id,
        user_id
    )

    return message_created
}

/*
Editar un mensaje de un canal:
    - valida que el contenido venga y no supere los 2000 caracteres
    - valida que el usuario sea miembro activo del workspace
    - valida que el canal pertenezca al workspace y que el mensaje pertenezca al canal
    - solo el autor del mensaje puede editarlo
*/
export async function updateChannelMessage(workspace_id, channel_id, message_id, user_id, content){

    if(!message_id){
        throw new ServerError('El message_id es requerido', 400)
    }

    if(typeof content !== 'string' || !content.trim()){
        throw new ServerError('El contenido del mensaje es requerido', 400)
    }

    const message_content = content.trim()

    if(message_content.length > MAX_MESSAGE_LENGTH){
        throw new ServerError('El mensaje no puede superar los 2000 caracteres', 400)
    }

    const membership = await member_repository.getMembershipByUserAndWorkspace(
        user_id,
        workspace_id
    )

    if(!membership){
        throw new ServerError('No eres miembro de este espacio de trabajo', 403)
    }

    if(!membership.invitacion_aceptada || !membership.activo){
        throw new ServerError('Debes ser un miembro activo del espacio de trabajo para editar mensajes', 403)
    }

    const channel_found = await getChannelById(workspace_id, channel_id)
    const message_found = await channelMessage_repository.getById(message_id)

    if(!message_found || message_found.fk_id_canal.toString() !== channel_found._id.toString()){
        throw new ServerError('Mensaje no encontrado', 404)
    }

    if(message_found.fk_id_usuario.toString() !== user_id.toString()){
        throw new ServerError('Solo puedes editar tus propios mensajes', 403)
    }

    const message_updated = await channelMessage_repository.updateById(
        message_found._id,
        message_content
    )

    return message_updated
}

/*
Eliminar un mensaje de un canal:
    - valida que el usuario sea miembro activo del workspace
    - valida que el canal pertenezca al workspace y que el mensaje pertenezca al canal
    - puede eliminarlo el autor del mensaje o un owner/admin del workspace
*/
export async function deleteChannelMessage(workspace_id, channel_id, message_id, user_id){

    if(!message_id){
        throw new ServerError('El message_id es requerido', 400)
    }

    const membership = await member_repository.getMembershipByUserAndWorkspace(
        user_id,
        workspace_id
    )

    if(!membership){
        throw new ServerError('No eres miembro de este espacio de trabajo', 403)
    }

    if(!membership.invitacion_aceptada || !membership.activo){
        throw new ServerError('Debes ser un miembro activo del espacio de trabajo para eliminar mensajes', 403)
    }

    const channel_found = await getChannelById(workspace_id, channel_id)
    const message_found = await channelMessage_repository.getById(message_id)

    if(!message_found || message_found.fk_id_canal.toString() !== channel_found._id.toString()){
        throw new ServerError('Mensaje no encontrado', 404)
    }

    const is_author = message_found.fk_id_usuario.toString() === user_id.toString()
    const can_moderate = membership.rol === 'owner' || membership.rol === 'admin'

    if(!is_author && !can_moderate){
        throw new ServerError('No tienes permisos para eliminar este mensaje', 403)
    }

    await channelMessage_repository.deleteById(message_found._id)

    return message_found
}
