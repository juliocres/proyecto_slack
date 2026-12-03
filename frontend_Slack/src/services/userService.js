const API_URL = import.meta.env.VITE_APP_URL_BACKEND

/*
Detalle del usuario por ID:
GET /api/users/:user_id
Devuelve el usuario autenticado/solicitado sin el campo password.
*/
export async function getUserById(user_id) {
    const auth_token = localStorage.getItem('auth_token')

    const response_http = await fetch(
        API_URL + `/api/users/${user_id}`,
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
Eliminar la propia cuenta del usuario autenticado:
DELETE /api/users/:user_id
El backend valida que user_id coincida con el usuario del token y realiza
borrado ordenado (membresias -> workspaces propios -> usuario).
*/
export async function deleteUserAccount(user_id) {
    const auth_token = localStorage.getItem('auth_token')

    const response_http = await fetch(
        API_URL + `/api/users/${user_id}`,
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
