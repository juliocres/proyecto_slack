import { useEffect, useMemo, useRef, useState } from "react"
import { useWorkspace } from "../context/WorkspaceContext"
import { useDirectMessages } from "../context/DirectMessageContext"
import { getAvatarColor, getInitial } from "../utils/avatar"
import MessageRow from "./MessageRow"
import DeleteMessageModal from "./DeleteMessageModal"
import "./ChannelMessages.css"
import "./DirectMessages.css"

const GROUP_WINDOW_MS = 5 * 60 * 1000

const TIME_FORMATTER = new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit"
})

const FULL_DATE_FORMATTER = new Intl.DateTimeFormat("es-AR", {
    dateStyle: "medium",
    timeStyle: "short"
})

const DAY_FORMATTER = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
})

function getDayKey(date) {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

function formatDayLabel(date) {
    const today = new Date()
    const yesterday = new Date()
    yesterday.setDate(today.getDate() - 1)

    const target_key = getDayKey(date)

    if (target_key === getDayKey(today)) {
        return "Hoy"
    }

    if (target_key === getDayKey(yesterday)) {
        return "Ayer"
    }

    const formatted = DAY_FORMATTER.format(date)
    return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

function getSenderId(message) {
    if (!message?.fk_id_remitente) {
        return null
    }

    if (typeof message.fk_id_remitente === "object") {
        return message.fk_id_remitente._id ?? null
    }

    return message.fk_id_remitente
}

function getSenderName(message) {
    if (message?.fk_id_remitente && typeof message.fk_id_remitente === "object") {
        return message.fk_id_remitente.nombre || message.fk_id_remitente.email || "Usuario"
    }

    return "Usuario"
}

function DirectMessages() {
    const { members, current_user } = useWorkspace()
    const {
        selected_dm_member,
        direct_messages,
        dm_loading,
        dm_error,
        reloadDirectMessages,
        updateDirectMessage,
        deleteDirectMessage
    } = useDirectMessages()

    const [message_to_delete, setMessageToDelete] = useState(null)

    const messages_end_ref = useRef(null)

    const member_role_by_user_id = useMemo(
        () => {
            const role_map = new Map()

            for (const member of members) {
                if (member?.user_id) {
                    role_map.set(String(member.user_id), member.member_rol)
                }
            }

            return role_map
        },
        [members]
    )

    const last_message_id = direct_messages[direct_messages.length - 1]?._id ?? null

    useEffect(
        () => {
            messages_end_ref.current?.scrollIntoView({ behavior: "smooth", block: "end" })
        },
        [selected_dm_member?.user_id, last_message_id]
    )

    if (!selected_dm_member) {
        return null
    }

    const is_self_chat = Boolean(
        current_user?.id
        && selected_dm_member.user_id
        && String(current_user.id) === String(selected_dm_member.user_id)
    )

    return (
        <div className="channel-messages">

            <div className="dm-welcome-hero">
                <span
                    className="dm-welcome-avatar"
                    style={{ backgroundColor: getAvatarColor(selected_dm_member.nombre) }}
                    aria-hidden="true"
                >
                    {getInitial(selected_dm_member.nombre)}
                </span>
                <div className="dm-welcome-text">
                    <h2>
                        {selected_dm_member.nombre}
                        {is_self_chat && <span className="dm-welcome-self"> (tú)</span>}
                    </h2>
                    <p className="dm-welcome-email">{selected_dm_member.email}</p>
                    <p className="dm-welcome-subtitle">
                        {
                            is_self_chat
                                ? "Este es tu espacio personal dentro del workspace. Podés escribirte notas o borradores acá."
                                : `Esta conversación directa es solo entre tú y ${selected_dm_member.nombre}.`
                        }
                    </p>
                </div>
            </div>

            {
                dm_loading
                &&
                <div className="channel-messages-state" aria-live="polite">
                    <span className="workspace-channel-spinner" aria-hidden="true" />
                    <p>Cargando mensajes directos...</p>
                </div>
            }

            {
                !dm_loading && dm_error
                &&
                <div className="channel-messages-state">
                    <span className="workspace-channel-feedback-icon" aria-hidden="true">!</span>
                    <h3>No pudimos cargar los mensajes directos</h3>
                    <p>{dm_error}</p>
                    <button
                        type="button"
                        className="workspace-channel-retry"
                        onClick={reloadDirectMessages}
                    >
                        Reintentar
                    </button>
                </div>
            }

            {
                !dm_loading && !dm_error && direct_messages.length === 0
                &&
                <div className="workspace-channel-start-card">
                    <span className="workspace-channel-start-icon" aria-hidden="true">✉️</span>
                    <div>
                        <h3>Aún no hay mensajes directos</h3>
                        <p>
                            {
                                is_self_chat
                                    ? "Escribí tu primera nota abajo."
                                    : `Escribí un mensaje abajo para iniciar la conversación con ${selected_dm_member.nombre}.`
                            }
                        </p>
                    </div>
                </div>
            }

            {
                !dm_loading && !dm_error && direct_messages.length > 0
                &&
                <ol
                    className="channel-messages-list"
                    aria-label={`Mensajes directos con ${selected_dm_member.nombre}`}
                >
                    {
                        direct_messages.map((message, index) => {
                            const created_at = message.fecha_creacion
                                ? new Date(message.fecha_creacion)
                                : new Date()
                            const previous_message = index > 0 ? direct_messages[index - 1] : null
                            const previous_date = previous_message?.fecha_creacion
                                ? new Date(previous_message.fecha_creacion)
                                : null

                            const current_day_key = getDayKey(created_at)
                            const show_day_divider = !previous_date
                                || getDayKey(previous_date) !== current_day_key

                            const sender_id = getSenderId(message)
                            const previous_sender_id = getSenderId(previous_message)
                            const sender_name = getSenderName(message)

                            const is_compact = !show_day_divider
                                && Boolean(sender_id && previous_sender_id)
                                && String(sender_id) === String(previous_sender_id)
                                && previous_date
                                && (created_at.getTime() - previous_date.getTime()) <= GROUP_WINDOW_MS

                            const member_role = sender_id
                                ? member_role_by_user_id.get(String(sender_id))
                                : null

                            const is_own_message = Boolean(
                                sender_id
                                && current_user?.id
                                && String(sender_id) === String(current_user.id)
                            )

                            const short_time = TIME_FORMATTER.format(created_at)
                            const full_date = FULL_DATE_FORMATTER.format(created_at)

                            return (
                                <li
                                    key={message._id || `${index}-${created_at.getTime()}`}
                                    className="channel-message-wrapper"
                                >
                                    {
                                        show_day_divider
                                        &&
                                        <div className="channel-messages-day-divider" role="separator">
                                            <span>{formatDayLabel(created_at)}</span>
                                        </div>
                                    }

                                    <MessageRow
                                        message={message}
                                        author_name={sender_name}
                                        member_role={member_role}
                                        is_own_message={is_own_message}
                                        is_compact={is_compact}
                                        created_at={created_at}
                                        short_time={short_time}
                                        full_date={full_date}
                                        can_edit={is_own_message}
                                        can_delete={is_own_message}
                                        onEditMessage={updateDirectMessage}
                                        onRequestDelete={setMessageToDelete}
                                    />
                                </li>
                            )
                        })
                    }
                </ol>
            }

            <div ref={messages_end_ref} />

            {
                message_to_delete
                &&
                <DeleteMessageModal
                    message={message_to_delete}
                    author_name={getSenderName(message_to_delete)}
                    onConfirmDelete={deleteDirectMessage}
                    onClose={() => setMessageToDelete(null)}
                />
            }

        </div>
    )
}

export default DirectMessages
