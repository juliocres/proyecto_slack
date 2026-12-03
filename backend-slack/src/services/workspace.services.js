/*
SERVICES: capa de logica de negocio.

Los services NO conocen HTTP (no reciben request/response): reciben datos
planos ya validados por validation.middleware.js, aplican las reglas de negocio
y se comunican con los repositories para acceder a la DB.
*/

import workspace_repository from "../repositories/workspace.repository.js"
import member_repository from "../repositories/member.repository.js"
import directMessage_repository from "../repositories/directMessage.repository.js"

/*
GET ALL WORKSPACES (logica del endpoint GET /api/workspaces)
1. busca todas las membresias del usuario (sus espacios de trabajo y su rol en cada uno)
2. para cada espacio de trabajo busca su lista de miembros (nombre y rol)
*/
export async function getAllWorkspacesByUserId(user_id) {
    const workspaces_obtenidos = await member_repository.getAllWorkspaceByUserId(user_id)

    //Buscamos los miembros de cada workspace en paralelo
    const workspaces_con_miembros = await Promise.all(
        workspaces_obtenidos.map(async workspace => {
            const members = await member_repository.getAllMembershipsByWorkspaceId(workspace.workspace_id)
            return {
                ...workspace,
                members: members
            }
        })
    )

    return workspaces_con_miembros
}

/*
CREATE WORKSPACE (logica del endpoint POST /api/workspaces)
1. crea el workspace
2. crea la membresia 'owner' para el usuario que lo creo
*/
export async function createWorkspaceWithOwner(name, description, user_id) {
    const workspace_created = await workspace_repository.createWorkspace(name, description)

    const owner_membership = await member_repository.create(
        user_id,
        workspace_created._id,
        'owner'
    )

    return {
        workspace_created,
        owner_membership
    }
}

/*
GET MEMBERS (logica del endpoint GET /api/workspaces/:workspace_id/members)
trae la lista de miembros (membresias) asociadas a un espacio de trabajo
*/
export async function getMembersByWorkspaceId(workspace_id) {
    return await member_repository.getAllMembershipsByWorkspaceId(workspace_id)
}

/*
DELETE WORKSPACE (logica del endpoint DELETE /api/workspaces/:workspace_id)
1. elimina los mensajes directos del workspace
2. elimina el workspace
3. elimina todas las membresias asociadas a ese workspace
*/
export async function deleteWorkspaceWithMemberships(workspace_id) {
    await directMessage_repository.deleteAllByWorkspaceId(workspace_id)
    await workspace_repository.deleteById(workspace_id)
    await member_repository.deleteAllMembershipsByWorkspaceId(workspace_id)
}

/*
UPDATE WORKSPACE (logica del endpoint PUT /api/workspaces/:workspace_id)
actualiza nombre/descripcion del workspace
*/
export async function updateWorkspace(workspace_id, name, description) {
    return await workspace_repository.updateById(
        workspace_id,
        { nombre: name, description }
    )
}
