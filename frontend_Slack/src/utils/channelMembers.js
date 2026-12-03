/*
Utilidades para determinar que miembros del workspace pertenecen a un canal.
Compatibilidad hacia atras:
    - Si el canal tiene el array `miembros` (canales nuevos), solo pertenecen
      los usuarios listados alli (y que no esten en `usuarios_que_abandonaron`).
    - Si el canal es anterior y no tiene `miembros`, pertenecen todos los
      miembros del workspace excepto quienes figuren en `usuarios_que_abandonaron`.
*/

export function isMemberInChannel(channel, user_id) {
    if (!channel || !user_id) {
        return false
    }

    const target_id = String(user_id)
    const left_ids = Array.isArray(channel.usuarios_que_abandonaron)
        ? channel.usuarios_que_abandonaron.map(id => String(id))
        : []

    if (left_ids.includes(target_id)) {
        return false
    }

    if (Array.isArray(channel.miembros)) {
        return channel.miembros.some(id => String(id) === target_id)
    }

    return true
}

export function getChannelMembers(channel, workspace_members = []) {
    if (!channel || !Array.isArray(workspace_members)) {
        return []
    }

    return workspace_members.filter(member => isMemberInChannel(channel, member?.user_id))
}
