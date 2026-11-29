import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react"
import {
    getDirectMessages as getDirectMessagesRequest,
    sendDirectMessage as sendDirectMessageRequest,
    updateDirectMessage as updateDirectMessageRequest,
    deleteDirectMessage as deleteDirectMessageRequest
} from "../services/directMessageService"
import { useWorkspace } from "./WorkspaceContext"
import { MESSAGE_POLL_INTERVAL_MS, haveMessagesChanged } from "../utils/messages"

/*
Este contexto vive dentro del WorkspaceProvider (ruta /workspace/:workspace_id).

Responsabilidades:
    - guardar el miembro seleccionado para mensajes directos (selected_dm_user_id)
    - cargar el historial de mensajes directos con ese miembro
      (GET /api/workspaces/:workspace_id/direct-messages/:user_id)
    - enviar mensajes directos a ese miembro
      (POST /api/workspaces/:workspace_id/direct-messages/:user_id)
*/

export const DirectMessageContext = createContext(null)

export function DirectMessageProvider({ children }) {

    const { workspace_id, members } = useWorkspace()

    const [selected_dm_user_id, setSelectedDmUserId] = useState(null)
    const [dm_messages_state, setDmMessagesState] = useState([])
    const [loaded_dm_key, setLoadedDmKey] = useState(null)

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const [sending, setSending] = useState(false)
    const [send_error, setSendError] = useState(null)

    const [reload_counter, setReloadCounter] = useState(0)

    //Evita que un poll viejo en vuelo pise un mensaje recien enviado, editado o eliminado
    const mutation_version_ref = useRef(0)

    //Al cambiar de workspace limpiamos el DM seleccionado
    useEffect(
        () => {
            setSelectedDmUserId(null)
            setDmMessagesState([])
            setLoadedDmKey(null)
            setError(null)
            setSendError(null)
        },
        [workspace_id]
    )

    //Si el miembro seleccionado deja de existir en el workspace, cerramos el DM
    const selected_dm_member = useMemo(
        () => {
            if (!selected_dm_user_id) {
                return null
            }

            return members.find(
                member => String(member.user_id) === String(selected_dm_user_id)
            ) ?? null
        },
        [members, selected_dm_user_id]
    )

    const current_dm_key = workspace_id && selected_dm_user_id
        ? `${workspace_id}:${selected_dm_user_id}`
        : null

    const direct_messages = useMemo(
        () => (
            current_dm_key && loaded_dm_key === current_dm_key
                ? dm_messages_state
                : []
        ),
        [current_dm_key, loaded_dm_key, dm_messages_state]
    )

    useEffect(
        () => {
            if (!workspace_id || !selected_dm_user_id) {
                setDmMessagesState([])
                setLoadedDmKey(null)
                setLoading(false)
                setError(null)
                setSendError(null)
                return
            }

            let cancelled = false
            const request_key = `${workspace_id}:${selected_dm_user_id}`

            async function loadDirectMessages() {
                setLoading(true)
                setError(null)
                setSendError(null)
                setLoadedDmKey(request_key)
                setDmMessagesState([])

                try {
                    const response = await getDirectMessagesRequest(
                        workspace_id,
                        selected_dm_user_id
                    )

                    if (cancelled) {
                        return
                    }

                    const message_list = response?.data?.messages

                    setDmMessagesState(
                        Array.isArray(message_list) ? message_list : []
                    )
                }
                catch (request_error) {
                    if (cancelled) {
                        return
                    }

                    setError(request_error.message)
                    setDmMessagesState([])
                }
                finally {
                    if (!cancelled) {
                        setLoading(false)
                    }
                }
            }

            loadDirectMessages()

            return () => {
                cancelled = true
            }
        },
        [workspace_id, selected_dm_user_id, reload_counter]
    )

    /*
    Polling silencioso de mensajes directos cada pocos segundos mientras
    haya una conversacion directa abierta y la pestana este visible.
    */
    useEffect(
        () => {
            if (!workspace_id || !selected_dm_user_id) {
                return
            }

            let cancelled = false
            let polling_in_flight = false
            let timeout_id = null

            function scheduleNextPoll() {
                if (cancelled) {
                    return
                }

                if (timeout_id) {
                    clearTimeout(timeout_id)
                }

                timeout_id = setTimeout(pollDirectMessages, MESSAGE_POLL_INTERVAL_MS)
            }

            async function pollDirectMessages() {
                if (cancelled || polling_in_flight) {
                    return
                }

                if (typeof document !== "undefined" && document.hidden) {
                    scheduleNextPoll()
                    return
                }

                polling_in_flight = true
                const version_before_poll = mutation_version_ref.current

                try {
                    const response = await getDirectMessagesRequest(
                        workspace_id,
                        selected_dm_user_id
                    )

                    if (
                        cancelled
                        || mutation_version_ref.current !== version_before_poll
                    ) {
                        return
                    }

                    const next_messages = Array.isArray(response?.data?.messages)
                        ? response.data.messages
                        : []

                    setError(null)
                    setDmMessagesState(
                        current_messages => (
                            haveMessagesChanged(current_messages, next_messages)
                                ? next_messages
                                : current_messages
                        )
                    )
                }
                catch {
                    //Ante un corte momentaneo de red mantenemos los mensajes visibles y reintentamos en el proximo ciclo
                }
                finally {
                    polling_in_flight = false

                    if (!cancelled) {
                        scheduleNextPoll()
                    }
                }
            }

            function handleVisibilityOrFocus() {
                if (
                    cancelled
                    || (typeof document !== "undefined" && document.hidden)
                ) {
                    return
                }

                if (timeout_id) {
                    clearTimeout(timeout_id)
                    timeout_id = null
                }

                pollDirectMessages()
            }

            document.addEventListener("visibilitychange", handleVisibilityOrFocus)
            window.addEventListener("focus", handleVisibilityOrFocus)
            scheduleNextPoll()

            return () => {
                cancelled = true

                if (timeout_id) {
                    clearTimeout(timeout_id)
                }

                document.removeEventListener("visibilitychange", handleVisibilityOrFocus)
                window.removeEventListener("focus", handleVisibilityOrFocus)
            }
        },
        [workspace_id, selected_dm_user_id, reload_counter]
    )

    function selectDmUser(user_id) {
        setSelectedDmUserId(user_id)
    }

    function clearSelectedDm() {
        setSelectedDmUserId(null)
        setSendError(null)
    }

    function reloadDirectMessages() {
        setReloadCounter(counter => counter + 1)
    }

    function clearSendDmError() {
        setSendError(null)
    }

    /*
    Envia un mensaje directo al miembro seleccionado y lo agrega al historial local.
    Devuelve el mensaje creado o null si hubo un error.
    */
    async function sendDirectMessage(content) {
        if (!workspace_id || !selected_dm_user_id) {
            return null
        }

        const target_user_id = selected_dm_user_id
        const request_key = `${workspace_id}:${target_user_id}`

        mutation_version_ref.current += 1
        setSending(true)
        setSendError(null)

        try {
            const response = await sendDirectMessageRequest(
                workspace_id,
                target_user_id,
                content
            )

            const message_created = response?.data?.message_created ?? null

            if (message_created) {
                mutation_version_ref.current += 1
                setLoadedDmKey(request_key)
                setDmMessagesState(
                    current_messages => (
                        current_messages.some(
                            message => message._id === message_created._id
                        )
                            ? current_messages
                            : [...current_messages, message_created]
                    )
                )
            }

            return message_created
        }
        catch (request_error) {
            setSendError(request_error.message)
            return null
        }
        finally {
            setSending(false)
        }
    }

    /*
    Edita un mensaje directo en el backend y actualiza el historial local.
    */
    async function updateDirectMessage(message_id, content) {
        if (!workspace_id || !selected_dm_user_id || !message_id) {
            return null
        }

        mutation_version_ref.current += 1

        const response = await updateDirectMessageRequest(
            workspace_id,
            selected_dm_user_id,
            message_id,
            content
        )

        const message_updated = response?.data?.message_updated ?? null

        if (message_updated) {
            mutation_version_ref.current += 1
            setDmMessagesState(
                current_messages => current_messages.map(
                    message => (
                        message._id === message_updated._id
                            ? message_updated
                            : message
                    )
                )
            )
        }

        return message_updated
    }

    /*
    Elimina un mensaje directo en el backend y lo quita del historial local.
    */
    async function deleteDirectMessage(message_id) {
        if (!workspace_id || !selected_dm_user_id || !message_id) {
            return false
        }

        mutation_version_ref.current += 1

        await deleteDirectMessageRequest(
            workspace_id,
            selected_dm_user_id,
            message_id
        )

        mutation_version_ref.current += 1
        setDmMessagesState(
            current_messages => current_messages.filter(
                message => message._id !== message_id
            )
        )

        return true
    }

    const value = {
        selected_dm_user_id,
        selected_dm_member,
        selectDmUser,
        clearSelectedDm,
        direct_messages,
        dm_loading: loading,
        dm_error: error,
        reloadDirectMessages,
        sendDirectMessage,
        sending_dm: sending,
        send_dm_error: send_error,
        clearSendDmError,
        updateDirectMessage,
        deleteDirectMessage
    }

    return (
        <DirectMessageContext.Provider value={value}>
            {children}
        </DirectMessageContext.Provider>
    )
}

export function useDirectMessages() {
    const context = useContext(DirectMessageContext)

    if (!context) {
        throw new Error('useDirectMessages debe usarse dentro de un DirectMessageProvider')
    }

    return context
}
