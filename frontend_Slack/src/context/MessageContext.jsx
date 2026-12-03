import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react"
import {
    getChannelMessages as getChannelMessagesRequest,
    sendChannelMessage as sendChannelMessageRequest,
    updateChannelMessage as updateChannelMessageRequest,
    deleteChannelMessage as deleteChannelMessageRequest
} from "../services/channelService"
import { useChannel } from "./ChannelContext"

/*
Este contexto vive dentro del ChannelProvider (ruta /workspace/:workspace_id).

Responsabilidades:
    - cargar el historial de mensajes del canal seleccionado
      (GET /api/workspaces/:workspace_id/channels/:channel_id/messages)
    - enviar nuevos mensajes en el canal seleccionado
      (POST /api/workspaces/:workspace_id/channels/:channel_id/messages)
    - exponer loading, error y recarga para la UI del chat
*/

export const MessageContext = createContext(null)

export function MessageProvider({ children }) {

    const { workspace_id, selected_channel_id } = useChannel()

    //Lista de mensajes que devolvio el backend para el canal seleccionado
    const [messages_state, setMessagesState] = useState([])

    //Sirve para no mostrar mensajes de un canal viejo mientras se carga otro
    const [loaded_channel_id, setLoadedChannelId] = useState(null)

    const [loading, setLoading] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState(null)

    //Estado del envio de un mensaje (POST /channels/:id/messages)
    const [sending, setSending] = useState(false)
    const [send_error, setSendError] = useState(null)

    //Cambiar este contador vuelve a disparar el useEffect de carga
    const [reload_counter, setReloadCounter] = useState(0)

    const active_channel_key_ref = useRef(null)
    active_channel_key_ref.current = workspace_id && selected_channel_id
        ? `${workspace_id}:${selected_channel_id}`
        : null

    const messages = useMemo(
        () => (
            loaded_channel_id === selected_channel_id
                ? messages_state
                : []
        ),
        [loaded_channel_id, selected_channel_id, messages_state]
    )

    useEffect(
        () => {
            setRefreshing(false)

            if (!workspace_id || !selected_channel_id) {
                setMessagesState([])
                setLoadedChannelId(null)
                setLoading(false)
                setError(null)
                setSendError(null)
                return
            }

            let cancelled = false

            async function loadMessages() {
                setLoading(true)
                setError(null)
                setSendError(null)
                setLoadedChannelId(selected_channel_id)
                setMessagesState([])

                try {
                    const response = await getChannelMessagesRequest(
                        workspace_id,
                        selected_channel_id
                    )

                    if (cancelled) {
                        return
                    }

                    const message_list = response?.data?.messages

                    setMessagesState(
                        Array.isArray(message_list) ? message_list : []
                    )
                }
                catch (request_error) {
                    if (cancelled) {
                        return
                    }

                    setError(request_error.message)
                    setMessagesState([])
                }
                finally {
                    if (!cancelled) {
                        setLoading(false)
                    }
                }
            }

            loadMessages()

            //Si el canal o workspace cambia antes de que termine la request, ignoramos la respuesta vieja
            return () => {
                cancelled = true
            }
        },
        [workspace_id, selected_channel_id, reload_counter]
    )

    function reloadMessages() {
        setReloadCounter(counter => counter + 1)
    }

    /*
    Actualiza el historial del canal actual sin borrar los mensajes en pantalla.
    */
    async function refreshMessages() {
        if (!workspace_id || !selected_channel_id || loading || refreshing) {
            return
        }

        const request_key = `${workspace_id}:${selected_channel_id}`
        const target_channel_id = selected_channel_id

        setRefreshing(true)
        setError(null)

        try {
            const response = await getChannelMessagesRequest(
                workspace_id,
                target_channel_id
            )

            if (active_channel_key_ref.current !== request_key) {
                return
            }

            const message_list = response?.data?.messages

            setLoadedChannelId(target_channel_id)
            setMessagesState(
                Array.isArray(message_list) ? message_list : []
            )
        }
        catch (request_error) {
            if (active_channel_key_ref.current !== request_key) {
                return
            }

            setError(request_error.message)
        }
        finally {
            if (active_channel_key_ref.current === request_key) {
                setRefreshing(false)
            }
        }
    }

    function clearSendMessageError() {
        setSendError(null)
    }

    /*
    Envia un mensaje al backend y, si sale bien, lo agrega al historial local.
    Devuelve el mensaje creado o null si hubo un error.
    */
    async function sendMessage(content) {
        if (!workspace_id || !selected_channel_id) {
            return null
        }

        const target_channel_id = selected_channel_id

        setSending(true)
        setSendError(null)

        try {
            const response = await sendChannelMessageRequest(
                workspace_id,
                target_channel_id,
                content
            )

            const message_created = response?.data?.message_created ?? null

            if (message_created) {
                setLoadedChannelId(target_channel_id)
                setMessagesState(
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
    Edita un mensaje en el backend y actualiza el historial local.
    Lanza el error si falla para que el editor inline lo muestre.
    */
    async function updateMessage(message_id, content) {
        if (!workspace_id || !selected_channel_id || !message_id) {
            return null
        }

        const response = await updateChannelMessageRequest(
            workspace_id,
            selected_channel_id,
            message_id,
            content
        )

        const message_updated = response?.data?.message_updated ?? null

        if (message_updated) {
            setMessagesState(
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
    Elimina un mensaje en el backend y lo quita del historial local.
    Lanza el error si falla para que el modal de confirmacion lo muestre.
    */
    async function deleteMessage(message_id) {
        if (!workspace_id || !selected_channel_id || !message_id) {
            return false
        }

        await deleteChannelMessageRequest(
            workspace_id,
            selected_channel_id,
            message_id
        )

        setMessagesState(
            current_messages => current_messages.filter(
                message => message._id !== message_id
            )
        )

        return true
    }

    const value = {
        messages,
        messages_loading: loading,
        messages_refreshing: refreshing,
        messages_error: error,
        reloadMessages,
        refreshMessages,
        sendMessage,
        sending_message: sending,
        send_message_error: send_error,
        clearSendMessageError,
        updateMessage,
        deleteMessage
    }

    return (
        <MessageContext.Provider value={value}>
            {children}
        </MessageContext.Provider>
    )
}

export function useMessages() {
    const context = useContext(MessageContext)

    if (!context) {
        throw new Error('useMessages debe usarse dentro de un MessageProvider')
    }

    return context
}
