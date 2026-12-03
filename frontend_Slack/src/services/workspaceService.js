const API_URL = import.meta.env.VITE_APP_URL_BACKEND

export async function getAllWorkspaces(){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + '/api/workspaces',
            {
                method: 'GET',
                headers: {
                    'Authorization': `bearer ${auth_token}`
                }
            }
        )
    const response_body = await response_http.json()
    if(!response_body.ok){
        throw new Error(response_body.message)
    }
    return response_body
}

export async function getWorkspaceById(workspace_id){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `bearer ${auth_token}`
                }
            }
        )
    const response_body = await response_http.json()
    if(!response_body.ok){
        throw new Error(response_body.message)
    }
    return response_body
}

export async function getWorkspaceMembers(workspace_id){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}/members`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `bearer ${auth_token}`
                }
            }
        )
    const response_body = await response_http.json()
    if(!response_body.ok){
        throw new Error(response_body.message)
    }
    return response_body
}

export async function createWorkspace(name, description){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + '/api/workspaces',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `bearer ${auth_token}`
                },
                body: JSON.stringify({
                    name: name,
                    description: description
                })
            }
        )
    const response_body = await response_http.json()
    if(!response_body.ok){
        throw new Error(response_body.message)
    }
    return response_body
}

/*
Invitar a una persona al espacio de trabajo:
POST /api/workspaces/:workspace_id/members/invite
body: { email, rol } ('user' | 'admin')
Requiere rol owner o admin.
*/
export async function inviteMemberToWorkspace(workspace_id, email, rol){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}/members/invite`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `bearer ${auth_token}`
                },
                body: JSON.stringify({
                    email: email,
                    rol: rol
                })
            }
        )
    const response_body = await response_http.json()
    if(!response_body.ok){
        throw new Error(response_body.message)
    }
    return response_body
}

/*
Actualizar nombre y descripcion de un espacio de trabajo:
PUT /api/workspaces/:workspace_id
body: { name, description }
Requiere rol owner o admin.
*/
export async function updateWorkspace(workspace_id, name, description){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `bearer ${auth_token}`
                },
                body: JSON.stringify({
                    name: name,
                    description: description
                })
            }
        )
    const response_body = await response_http.json()
    if(!response_body.ok){
        throw new Error(response_body.message)
    }
    return response_body
}

/*
Eliminar un espacio de trabajo y sus membresias:
DELETE /api/workspaces/:workspace_id
Requiere rol owner.
*/
export async function deleteWorkspace(workspace_id){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}`,
            {
                method: 'DELETE',
                headers: {
                    'Authorization': `bearer ${auth_token}`
                }
            }
        )
    const response_body = await response_http.json()
    if(!response_body.ok){
        throw new Error(response_body.message)
    }
    return response_body
}

/*
Expulsar a un miembro del espacio de trabajo (no borra al usuario):
DELETE /api/workspaces/:workspace_id/members/:member_id
Requiere rol owner o admin. No se puede eliminar al owner.
*/
export async function removeMemberFromWorkspace(workspace_id, member_id){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}/members/${member_id}`,
            {
                method: 'DELETE',
                headers: {
                    'Authorization': `bearer ${auth_token}`
                }
            }
        )
    const response_body = await response_http.json()
    if(!response_body.ok){
        throw new Error(response_body.message)
    }
    return response_body
}


/*
Aceptar una invitacion a un espacio de trabajo:
GET /api/workspaces/:workspace_id/members/accept-invite/:invitation_token
Endpoint publico: el token firmado del enlace actua como credencial.
*/
export async function acceptWorkspaceInvitation(workspace_id, invitation_token){
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}/members/accept-invite/${invitation_token}`,
            {
                method: 'GET'
            }
        )
    const response_body = await response_http.json()
    if(!response_body.ok){
        throw new Error(response_body.message)
    }
    return response_body
}
