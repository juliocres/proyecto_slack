import { useEffect, useMemo, useRef, useState } from "react"
import { useWorkspace } from "../context/WorkspaceContext"
import { useChannel } from "../context/ChannelContext"
import { useMessages } from "../context/MessageContext"
import { getAvatarColor, getInitial } from "../utils/avatar"
import { getChannelMembers } from "../utils/channelMembers"
import MessageRow from "./MessageRow"
import DeleteMessageModal from "./DeleteMessageModal"
import ChannelMembersModal from "./ChannelMembersModal"
import AddChannelMemberModal from "./AddChannelMemberModal"
import "./ChannelMessages.css"

function UserPlusIcon() {
    return (
        <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
            <line x1="20" y1="8" x2="20" y2="14" />
            <line x1="23" y1="11" x2="17" y2="11" />
        </svg>
    )
}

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

function getAuthorId(message) {
    if (!message?.fk_id_usuario) {
        return null
    }

    if (typeof message.fk_id_usuario === "object") {
        return message.fk_id_usuario._id ?? null
    }

    return message.fk_id_usuario
}

function getAuthorName(message) {
    if (message?.fk_id_usuario && typeof message.fk_id_usuario === "object") {
        return message.fk_id_usuario.nombre || message.fk_id_usuario.email || "Usuario"
    }

    return "Usuario"
}

function ChannelMessages() {
    const { members, current_user, current_role } = useWorkspace()
    const { selected_channel } = useChannel()
    const {
        messages,
        messages_loading,
        messages_error,
        reloadMessages,
        updateMessage,
        deleteMessage
    } = useMessages()

    const [message_to_delete, setMessageToDelete] = useState(null)
    const [members_modal_open, setMembersModalOpen] = useState(false)
    const [invite_modal_open, setInviteModalOpen] = useState(false)

    const messages_end_ref = useRef(null)

    useEffect(
        () => {
            setMembersModalOpen(false)
            setInviteModalOpen(false)
        },
        [selected_channel?._id]
    )

    //Mapa de user_id -> rol en el workspace para mostrar roles (owner/admin) junto al autor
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

    const last_message_id = messages[messages.length - 1]?._id ?? null

    useEffect(
        () => {
            messages_end_ref.current?.scrollIntoView({ behavior: "smooth", block: "end" })
        },
        [selected_channel?._id, last_message_id]
    )

    if (!selected_channel) {
        return null
    }

    const channel_description = selected_channel.descripcion?.trim()
    const can_moderate_channel = current_role === "owner" || current_role === "admin"
    const channel_members = getChannelMembers(selected_channel, members)
    const visible_members = channel_members.slice(0, 5)
    const extra_members_count = Math.max(0, channel_members.length - visible_members.length)

    return (
        <div className="channel-messages">

            <div className="workspace-channel-welcome-hero">
                <span className="workspace-channel-welcome-icon" aria-hidden="true">#</span>
                <div className="workspace-channel-welcome-text">
                    <h2>
                        Todos están aquí en #{selected_channel.nombre}
                    </h2>
                    <p>
                        {
                            channel_description
                                ? channel_description
                                : `Este es el comienzo del canal #${selected_channel.nombre}.`
                        }
                    </p>

                    <div className="channel-welcome-members-bar">
                        <button
                            type="button"
                            className="channel-welcome-members-trigger"
                            onClick={() => setMembersModalOpen(true)}
                            aria-label={`Ver los ${channel_members.length} miembros de #${selected_channel.nombre}`}
                        >
                            <span className="channel-welcome-members-avatars" aria-hidden="true">
                                {
                                    visible_members.map(member => (
                                        <span
                                            key={member.member_id || member.user_id}
                                            className="channel-welcome-member-avatar"
                                            style={{ backgroundColor: getAvatarColor(member.nombre) }}
                                        >
                                            {getInitial(member.nombre)}
                                        </span>
                                    ))
                                }
                                {
                                    extra_members_count > 0
                                    &&
                                    <span className="channel-welcome-member-avatar channel-welcome-member-avatar--more">
                                        +{extra_members_count}
                                    </span>
                                }
                            </span>
                            <span className="channel-welcome-members-label">
                                {channel_members.length} {channel_members.length === 1 ? "miembro" : "miembros"} en este canal
                            </span>
                        </button>

                        <button
                            type="button"
                            className="channel-welcome-add-member-btn"
                            onClick={() => setInviteModalOpen(true)}
                        >
                            <UserPlusIcon />
                            <span>Agregar personas</span>
                        </button>
                    </div>
                </div>
            </div>

            {
                messages_loading
                &&
                <div className="channel-messages-state" aria-live="polite">
                    <span className="workspace-channel-spinner" aria-hidden="true" />
                    <p>Cargando mensajes...</p>
                </div>
            }

            {
                !messages_loading && messages_error
                &&
                <div className="channel-messages-state">
                    <span className="workspace-channel-feedback-icon" aria-hidden="true">!</span>
                    <h3>No pudimos cargar los mensajes</h3>
                    <p>{messages_error}</p>
                    <button
                        type="button"
                        className="workspace-channel-retry"
                        onClick={reloadMessages}
                    >
                        Reintentar
                    </button>
                </div>
            }

            {
                !messages_loading && !messages_error && messages.length === 0
                &&
                <div className="workspace-channel-start-card">
                    <span className="workspace-channel-start-icon" aria-hidden="true">💬</span>
                    <div>
                        <h3>Aún no hay mensajes</h3>
                        <p>
                            Escribí el primer mensaje abajo para iniciar la conversación en #{selected_channel.nombre}.
                        </p>
                    </div>
                </div>
            }

            {
                !messages_loading && !messages_error && messages.length > 0
                &&
                <ol className="channel-messages-list" aria-label={`Mensajes de #${selected_channel.nombre}`}>
                    {
                        messages.map((message, index) => {
                            const created_at = message.fecha_creacion
                                ? new Date(message.fecha_creacion)
                                : new Date()
                            const previous_message = index > 0 ? messages[index - 1] : null
                            const previous_date = previous_message?.fecha_creacion
                                ? new Date(previous_message.fecha_creacion)
                                : null

                            const current_day_key = getDayKey(created_at)
                            const show_day_divider = !previous_date
                                || getDayKey(previous_date) !== current_day_key

                            const author_id = getAuthorId(message)
                            const previous_author_id = getAuthorId(previous_message)
                            const author_name = getAuthorName(message)

                            const is_compact = !show_day_divider
                                && Boolean(author_id && previous_author_id)
                                && String(author_id) === String(previous_author_id)
                                && previous_date
                                && (created_at.getTime() - previous_date.getTime()) <= GROUP_WINDOW_MS

                            const member_role = author_id
                                ? member_role_by_user_id.get(String(author_id))
                                : null

                            const is_own_message = Boolean(
                                author_id
                                && current_user?.id
                                && String(author_id) === String(current_user.id)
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
                                        author_name={author_name}
                                        member_role={member_role}
                                        is_own_message={is_own_message}
                                        is_compact={is_compact}
                                        created_at={created_at}
                                        short_time={short_time}
                                        full_date={full_date}
                                        can_edit={is_own_message}
                                        can_delete={is_own_message || can_moderate_channel}
                                        onEditMessage={updateMessage}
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
                    author_name={getAuthorName(message_to_delete)}
                    onConfirmDelete={deleteMessage}
                    onClose={() => setMessageToDelete(null)}
                />
            }

            {
                members_modal_open
                &&
                <ChannelMembersModal
                    channel={selected_channel}
                    onClose={() => setMembersModalOpen(false)}
                />
            }

            {
                invite_modal_open
                &&
                <AddChannelMemberModal
                    channel={selected_channel}
                    onClose={() => setInviteModalOpen(false)}
                />
            }

        </div>
    )
}

export default ChannelMessages
