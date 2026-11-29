const API_URL = import.meta.env.VITE_APP_URL_BACKEND

/*
Historial de mensajes directos con un miembro del workspace:
GET /api/workspaces/:workspace_id/direct-messages/:user_id
*/
export async function getDirectMessages(workspace_id, target_user_id) {
    const auth_token = localStorage.getItem('auth_token')

    const response_http = await fetch(
        API_URL + `/api/workspaces/${workspace_id}/direct-messages/${target_user_id}`,
        {
            method: 'GET',
            headers: {
                'Authorization': `bearer ${auth_token}`
            }
        }
    )

    const response_body = await response_http.json()

    if (!response_body.ok) {
        throw new Error(response_body.message)
    }

    return response_body
}

/*
Enviar un mensaje directo a un miembro del workspace:
POST /api/workspaces/:workspace_id/direct-messages/:user_id
body: { content }
*/
export async function sendDirectMessage(workspace_id, target_user_id, content) {
    const auth_token = localStorage.getItem('auth_token')

    const response_http = await fetch(
        API_URL + `/api/workspaces/${workspace_id}/direct-messages/${target_user_id}`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `bearer ${auth_token}`
            },
            body: JSON.stringify({
                content: content
            })
        }
    )

    const response_body = await response_http.json()

    if (!response_body.ok) {
        throw new Error(response_body.message)
    }

    return response_body
}

/*
Editar un mensaje directo:
PUT /api/workspaces/:workspace_id/direct-messages/:user_id/:message_id
body: { content }
*/
export async function updateDirectMessage(workspace_id, target_user_id, message_id, content) {
    const auth_token = localStorage.getItem('auth_token')

    const response_http = await fetch(
        API_URL + `/api/workspaces/${workspace_id}/direct-messages/${target_user_id}/${message_id}`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `bearer ${auth_token}`
            },
            body: JSON.stringify({
                content: content
            })
        }
    )

    const response_body = await response_http.json()

    if (!response_body.ok) {
        throw new Error(response_body.message)
    }

    return response_body
}

/*
Eliminar un mensaje directo:
DELETE /api/workspaces/:workspace_id/direct-messages/:user_id/:message_id
*/
export async function deleteDirectMessage(workspace_id, target_user_id, message_id) {
    const auth_token = localStorage.getItem('auth_token')

    const response_http = await fetch(
        API_URL + `/api/workspaces/${workspace_id}/direct-messages/${target_user_id}/${message_id}`,
        {
            method: 'DELETE',
            headers: {
                'Authorization': `bearer ${auth_token}`
            }
        }
    )

    const response_body = await response_http.json()

    if (!response_body.ok) {
        throw new Error(response_body.message)
    }

    return response_body
}
