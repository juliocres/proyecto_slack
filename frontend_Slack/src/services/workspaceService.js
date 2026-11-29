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
