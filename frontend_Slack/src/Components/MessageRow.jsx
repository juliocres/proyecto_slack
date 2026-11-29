import { useEffect, useRef, useState } from "react"
import { getAvatarColor, getInitial } from "../utils/avatar"

const MAX_MESSAGE_LENGTH = 2000

function EditIcon() {
    return (
        <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
    )
}

function TrashIcon() {
    return (
        <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M3 6h18" />
            <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
            <path d="M19 6l-1 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 6" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
        </svg>
    )
}

/*
Fila de mensaje reutilizable para canales y mensajes directos.
Al pasar el cursor por encima despliega el menu flotante estilo Slack con los
botones de editar y eliminar segun los permisos del usuario.
*/
export default function MessageRow({
    message,
    author_name,
    member_role,
    is_own_message,
    is_compact,
    created_at,
    short_time,
    full_date,
    can_edit,
    can_delete,
    onEditMessage,
    onRequestDelete
}) {
    const [is_editing, setIsEditing] = useState(false)
    const [edit_draft, setEditDraft] = useState(message.contenido ?? "")
    const [saving, setSaving] = useState(false)
    const [edit_error, setEditError] = useState(null)

    const textarea_ref = useRef(null)

    useEffect(
        () => {
            if (is_editing) {
                const input = textarea_ref.current
                if (input) {
                    input.focus()
                    input.setSelectionRange(input.value.length, input.value.length)
                }
            }
        },
        [is_editing]
    )

    function startEditing() {
        setEditDraft(message.contenido ?? "")
        setEditError(null)
        setIsEditing(true)
    }

    function cancelEditing() {
        if (saving) {
            return
        }

        setIsEditing(false)
        setEditDraft(message.contenido ?? "")
        setEditError(null)
    }

    async function saveEdit() {
        const trimmed = edit_draft.trim()

        if (!trimmed) {
            setEditError("El contenido del mensaje es requerido")
            return
        }

        if (trimmed === (message.contenido ?? "").trim()) {
            setIsEditing(false)
            setEditError(null)
            return
        }

        setSaving(true)
        setEditError(null)

        try {
            await onEditMessage(message._id, trimmed)
            setIsEditing(false)
        }
        catch (request_error) {
            setEditError(request_error.message || "No se pudo editar el mensaje")
        }
        finally {
            setSaving(false)
        }
    }

    function handleEditSubmit(event) {
        event.preventDefault()
        saveEdit()
    }

    function handleEditKeyDown(event) {
        if (event.key === "Escape") {
            event.preventDefault()
            cancelEditing()
            return
        }

        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault()
            saveEdit()
        }
    }

    const show_hover_menu = !is_editing && (can_edit || can_delete)

    const row_class_name = [
        "channel-message-row",
        is_compact ? "channel-message-row--compact" : "",
        is_editing ? "channel-message-row--editing" : ""
    ].filter(Boolean).join(" ")

    return (
        <article className={row_class_name}>

            {
                show_hover_menu
                &&
                <div
                    className="message-hover-menu"
                    role="toolbar"
                    aria-label="Acciones del mensaje"
                >
                    {
                        can_edit
                        &&
                        <button
                            type="button"
                            className="message-hover-action"
                            onClick={startEditing}
                            title="Editar mensaje"
                            aria-label="Editar mensaje"
                        >
                            <EditIcon />
                            <span className="message-hover-action-label">Editar</span>
                        </button>
                    }

                    {
                        can_delete
                        &&
                        <button
                            type="button"
                            className="message-hover-action message-hover-action--danger"
                            onClick={() => onRequestDelete(message)}
                            title="Eliminar mensaje"
                            aria-label="Eliminar mensaje"
                        >
                            <TrashIcon />
                            <span className="message-hover-action-label">Eliminar</span>
                        </button>
                    }
                </div>
            }

            {
                is_compact
                    ? (
                        <span
                            className="channel-message-compact-time"
                            title={full_date}
                        >
                            {short_time}
                        </span>
                    )
                    : (
                        <span
                            className="channel-message-avatar"
                            style={{ backgroundColor: getAvatarColor(author_name) }}
                            aria-hidden="true"
                        >
                            {getInitial(author_name)}
                        </span>
                    )
            }

            <div className="channel-message-content">
                {
                    !is_compact
                    &&
                    <div className="channel-message-meta">
                        <span className="channel-message-author">
                            {author_name}
                        </span>

                        {
                            is_own_message
                            &&
                            <span className="channel-message-self-tag">
                                tú
                            </span>
                        }

                        {
                            (member_role === "owner" || member_role === "admin")
                            &&
                            <span className={`channel-message-role channel-message-role--${member_role}`}>
                                {member_role}
                            </span>
                        }

                        <time
                            className="channel-message-time"
                            dateTime={created_at.toISOString()}
                            title={full_date}
                        >
                            {short_time}
                        </time>
                    </div>
                }

                {
                    is_editing
                        ? (
                            <form className="message-edit-form" onSubmit={handleEditSubmit}>
                                <textarea
                                    ref={textarea_ref}
                                    className="message-edit-textarea"
                                    value={edit_draft}
                                    onChange={event => {
                                        setEditDraft(event.target.value)
                                        if (edit_error) {
                                            setEditError(null)
                                        }
                                    }}
                                    onKeyDown={handleEditKeyDown}
                                    maxLength={MAX_MESSAGE_LENGTH}
                                    rows={2}
                                    disabled={saving}
                                    aria-label="Editar mensaje"
                                />

                                {
                                    edit_error
                                    &&
                                    <p className="message-edit-error" role="alert">
                                        {edit_error}
                                    </p>
                                }

                                <div className="message-edit-actions">
                                    <button
                                        type="button"
                                        className="message-edit-btn message-edit-btn--cancel"
                                        onClick={cancelEditing}
                                        disabled={saving}
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="message-edit-btn message-edit-btn--save"
                                        disabled={saving || !edit_draft.trim()}
                                    >
                                        {saving ? "Guardando..." : "Guardar cambios"}
                                    </button>
                                    <span className="message-edit-hint">
                                        Esc para cancelar · Enter para guardar
                                    </span>
                                </div>
                            </form>
                        )
                        : (
                            <p className="channel-message-text">
                                {message.contenido}
                                {
                                    message.editado
                                    &&
                                    <span className="channel-message-edited"> (editado)</span>
                                }
                            </p>
                        )
                }
            </div>

        </article>
    )
}
