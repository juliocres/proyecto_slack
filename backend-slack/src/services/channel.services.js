/*
SERVICES: capa de logica de negocio.

Los services NO conocen HTTP (no reciben request/response): reciben datos
planos ya validados y normalizados por validation.middleware.js, aplican las
reglas de negocio y se comunican con los repositories para acceder a la DB.
*/

import channel_repository from "../repositories/channel.repository.js"
import channelMessage_repository from "../repositories/channelMessage.repository.js"
import member_repository from "../repositories/member.repository.js"
import ServerError from "../utils/error.util.js"

/*
Obtener la lista de canales de un espacio de trabajo:
    - trae todos los canales que pertenecen a ese workspace
*/
export async function getChannelsByWorkspace(workspace_id, user_id = null){

    const channels = await channel_repository.getAllChannelsByWorkpaceId(workspace_id, user_id)

    return channels
}

/*
Crear un canal dentro de un espacio de trabajo:
    - evita nombres duplicados dentro del mismo workspace
    - guarda el canal asociado al workspace con el creador como miembro inicial
*/
export async function createChannel(workspace_id, name, description = '', creator_user_id = null){

    const channel_exists = await channel_repository.getByNameAndWorkspace(name, workspace_id)

    if(channel_exists){
        throw new ServerError('Ya existe un canal con ese nombre en este espacio de trabajo', 409)
    }

    return await channel_repository.createChannel(
        name,
        description,
        workspace_id,
        creator_user_id
    )
}

/*
Obtener un canal especifico de un espacio de trabajo:
    - busca el canal, valida que exista
    - valida que el canal pertenezca al workspace de la URL
      (si no pertenece, responde 404 para no revelar la existencia del canal)
*/
export async function getChannelById(workspace_id, channel_id){

    const channel_found = await channel_repository.getById(channel_id)

    if(!channel_found){
        throw new ServerError('Canal no encontrado', 404)
    }

    const canal_pertenece_al_workspace =
        channel_found.fk_id_espacio_trabajo.toString() === workspace_id.toString()

    if(!canal_pertenece_al_workspace){
        throw new ServerError('Canal no encontrado', 404)
    }

    return channel_found
}

/*
Editar un canal (nombre y descripcion):
    - valida que el canal exista y sea del workspace
    - evita que el nuevo nombre choque con otro canal del workspace
*/
export async function updateChannel(workspace_id, channel_id, name, description = ''){

    const channel_found = await getChannelById(workspace_id, channel_id)

    const channel_exists = await channel_repository.getByNameAndWorkspace(
        name,
        workspace_id,
        channel_found._id
    )

    if(channel_exists){
        throw new ServerError('Ya existe un canal con ese nombre en este espacio de trabajo', 409)
    }

    return await channel_repository.updateById(
        channel_found._id,
        name,
        description
    )
}

/*
Eliminar un canal:
    - valida que el canal exista y sea del workspace
    - borra primero sus mensajes para no dejar registros huerfanos
    - borra el canal
*/
export async function deleteChannel(workspace_id, channel_id){

    const channel_found = await getChannelById(workspace_id, channel_id)

    await channelMessage_repository.deleteAllByChannelId(channel_found._id)

    await channel_repository.deleteById(channel_found._id)

    return channel_found
}

/*
Abandonar un canal (disponible para cualquier miembro del workspace):
    - valida que el canal exista y pertenezca al workspace
    - registra al usuario en usuarios_que_abandonaron para ocultarle el canal
      sin eliminarlo para los demas miembros
*/
export async function leaveChannel(workspace_id, channel_id, user_id){

    const channel_found = await getChannelById(workspace_id, channel_id)

    return await channel_repository.addUserToLeftChannel(
        channel_found._id,
        user_id
    )
}

/*
Agregar a un miembro del workspace a un canal:
    - valida que el canal exista y pertenezca al workspace
    - valida que el usuario destino sea miembro del mismo workspace
    - evita duplicados si ya forma parte del canal
    - lo suma a miembros (si el canal usa lista explicita) y lo quita de usuarios_que_abandonaron
*/
export async function addMemberToChannel({ workspace_id, channel_id, user_id }){

    const channel_found = await getChannelById(workspace_id, channel_id)

    const target_membership = await member_repository.getMembershipByUserAndWorkspace(
        user_id,
        workspace_id
    )

    if(!target_membership){
        throw new ServerError('El usuario no es miembro de este espacio de trabajo', 404)
    }

    const has_explicit_members = Array.isArray(channel_found.miembros)
    const user_had_left = (channel_found.usuarios_que_abandonaron || []).some(
        id => id.toString() === user_id.toString()
    )
    const already_in_members = has_explicit_members && channel_found.miembros.some(
        id => id.toString() === user_id.toString()
    )

    if((!has_explicit_members && !user_had_left) || (already_in_members && !user_had_left)){
        throw new ServerError('El usuario ya forma parte de este canal', 400)
    }

    return await channel_repository.addMemberToChannel(
        channel_found._id,
        user_id,
        has_explicit_members
    )
}
