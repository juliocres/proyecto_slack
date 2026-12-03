import { useEffect, useMemo, useRef, useState } from "react"
import { useWorkspace } from "../context/WorkspaceContext"
import { useChannel } from "../context/ChannelContext"
import { getAvatarColor, getInitial } from "../utils/avatar"
import { isMemberInChannel } from "../utils/channelMembers"
import InviteMemberModal from "./InviteMemberModal"
import "./ChannelMembersModal.css"
import "./AddChannelMemberModal.css"

const ROLE_ORDER = {
    owner: 0,
    admin: 1,
    user: 2
}

const ROLE_LABEL = {
    owner: "Owner",
    admin: "Admin",
    user: "Miembro"
}

function normalizeSearchText(value) {
    return (value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
}

function CloseIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
        </svg>
    )
}

function SearchIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
    )
}

function UserPlusIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
            <line x1="20" y1="8" x2="20" y2="14" />
            <line x1="23" y1="11" x2="17" y2="11" />
        </svg>
    )
}

function CheckIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}

/*
Modal para agregar a miembros que ya pertenecen al espacio de trabajo dentro
del canal actual (POST /api/workspaces/:workspace_id/channels/:channel_id/members).
*/
export default function AddChannelMemberModal({ channel, onClose }) {
    const {
        workspace,
        members,
        current_user,
        current_role,
        members_loading,
        members_error,
        reloadWorkspace
    } = useWorkspace()

    const { channels, addMemberToChannel } = useChannel()

    const [search_query, setSearchQuery] = useState("")
    const [adding_user_id, setAddingUserId] = useState(null)
    const [feedback_error, setFeedbackError] = useState(null)
    const [feedback_success, setFeedbackSuccess] = useState(null)
    const [invite_external_open, setInviteExternalOpen] = useState(false)

    const search_input_ref = useRef(null)

    const live_channel = useMemo(
        () => channels.find(item => item._id === channel?._id) ?? channel,
        [channels, channel]
    )

    const can_invite_to_workspace = current_role === "owner" || current_role === "admin"

    useEffect(
        () => {
            if (!invite_external_open) {
                search_input_ref.current?.focus()
            }
        },
        [invite_external_open]
    )

    useEffect(
        () => {
            if (invite_external_open) {
                return
            }

            function handleKeyDown(event) {
                if (event.key === "Escape" && !adding_user_id) {
                    onClose()
                }
            }

            document.addEventListener("keydown", handleKeyDown)
            return () => document.removeEventListener("keydown", handleKeyDown)
        },
        [onClose, adding_user_id, invite_external_open]
    )

    const sorted_members = useMemo(
        () => {
            return [...members].sort((member_a, member_b) => {
                const a_in_channel = isMemberInChannel(live_channel, member_a.user_id)
                const b_in_channel = isMemberInChannel(live_channel, member_b.user_id)

                //Primero los miembros del workspace que todavia NO estan en el canal
                if (a_in_channel !== b_in_channel) {
                    return a_in_channel ? 1 : -1
                }

                const role_a = ROLE_ORDER[member_a.member_rol] ?? 99
                const role_b = ROLE_ORDER[member_b.member_rol] ?? 99

                if (role_a !== role_b) {
                    return role_a - role_b
                }

                return (member_a.nombre || "").localeCompare(
                    member_b.nombre || "",
                    "es"
                )
            })
        },
        [members, live_channel]
    )

    const normalized_query = normalizeSearchText(search_query)

    const filtered_members = useMemo(
        () => {
            if (!normalized_query) {
                return sorted_members
            }

            return sorted_members.filter(member => {
                const searchable_fields = [
                    member.nombre,
                    member.email,
                    member.member_rol,
                    ROLE_LABEL[member.member_rol]
                ]

                return searchable_fields.some(
                    field => normalizeSearchText(field).includes(normalized_query)
                )
            })
        },
        [sorted_members, normalized_query]
    )

    if (!live_channel) {
        return null
    }

    if (invite_external_open) {
        return (
            <InviteMemberModal
                onClose={() => setInviteExternalOpen(false)}
            />
        )
    }

    async function handleAddMember(member) {
        if (!member?.user_id || adding_user_id) {
            return
        }

        try {
            setAddingUserId(member.user_id)
            setFeedbackError(null)
            setFeedbackSuccess(null)

            await addMemberToChannel(live_channel._id, member.user_id)
            setFeedbackSuccess(`${member.nombre} se agregó a #${live_channel.nombre}.`)
        }
        catch (error) {
            setFeedbackError(error.message || "No se pudo agregar al miembro al canal")
        }
        finally {
            setAddingUserId(null)
        }
    }

    const available_count = members.filter(
        member => !isMemberInChannel(live_channel, member.user_id)
    ).length

    return (
        <div
            className="channel-members-overlay"
            onMouseDown={
                event => {
                    if (event.target === event.currentTarget && !adding_user_id) {
                        onClose()
                    }
                }
            }
        >
            <div
                className="channel-members-modal add-channel-member-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-channel-member-title"
            >
                <header className="channel-members-header">
                    <div className="channel-members-title-group">
                        <h2 id="add-channel-member-title" className="channel-members-title">
                            Agregar personas a{" "}
                            <span className="channel-members-hash" aria-hidden="true">#</span>
                            {live_channel.nombre}
                        </h2>
                    </div>

                    <button
                        type="button"
                        className="channel-members-close"
                        onClick={onClose}
                        disabled={Boolean(adding_user_id)}
                        aria-label="Cerrar"
                    >
                        <CloseIcon />
                    </button>
                </header>

                <p className="add-channel-member-subtitle">
                    Miembros de <strong>{workspace?.nombre || "este espacio de trabajo"}</strong>
                    {" · "}
                    {
                        available_count > 0
                            ? `${available_count} ${available_count === 1 ? "disponible" : "disponibles"} para agregar`
                            : "todos los miembros ya están en este canal"
                    }
                </p>

                <div className="channel-members-body">
                    <div className="channel-members-search-wrap">
                        <div className="channel-members-search">
                            <span className="channel-members-search-icon">
                                <SearchIcon />
                            </span>
                            <input
                                ref={search_input_ref}
                                type="text"
                                className="channel-members-search-input"
                                placeholder="Buscar miembros del espacio de trabajo"
                                aria-label="Buscar miembros del espacio de trabajo"
                                value={search_query}
                                onChange={event => setSearchQuery(event.target.value)}
                                autoComplete="off"
                            />
                            {
                                search_query
                                &&
                                <button
                                    type="button"
                                    className="channel-members-search-clear"
                                    onClick={() => {
                                        setSearchQuery("")
                                        search_input_ref.current?.focus()
                                    }}
                                    aria-label="Limpiar búsqueda"
                                >
                                    <CloseIcon />
                                </button>
                            }
                        </div>
                    </div>

                    {
                        feedback_error
                        &&
                        <div className="add-channel-member-alert add-channel-member-alert--error" role="alert">
                            {feedback_error}
                        </div>
                    }

                    {
                        feedback_success
                        &&
                        <div className="add-channel-member-alert add-channel-member-alert--success" role="status">
                            {feedback_success}
                        </div>
                    }

                    <div className="channel-members-scroll">
                        {
                            members_loading && members.length === 0
                            &&
                            <div className="channel-members-state" aria-live="polite">
                                <span className="workspace-channel-spinner" aria-hidden="true" />
                                <p>Cargando miembros del espacio de trabajo...</p>
                            </div>
                        }

                        {
                            !members_loading && members_error && members.length === 0
                            &&
                            <div className="channel-members-state">
                                <p className="channel-members-state-title">
                                    No pudimos cargar los miembros
                                </p>
                                <p className="channel-members-state-text">
                                    {members_error}
                                </p>
                                <button
                                    type="button"
                                    className="channel-members-retry"
                                    onClick={reloadWorkspace}
                                >
                                    Reintentar
                                </button>
                            </div>
                        }

                        {
                            !members_loading && members.length > 0 && filtered_members.length === 0
                            &&
                            <div className="channel-members-state">
                                <p className="channel-members-state-title">
                                    No encontramos personas con &ldquo;{search_query.trim()}&rdquo;
                                </p>
                                <p className="channel-members-state-text">
                                    Probá buscando por otro nombre, correo electrónico o rol.
                                </p>
                            </div>
                        }

                        {
                            filtered_members.length > 0
                            &&
                            <ul
                                className="channel-members-list"
                                aria-label="Miembros del espacio de trabajo"
                            >
                                {
                                    filtered_members.map(member => {
                                        const is_self = Boolean(
                                            current_user?.id
                                            && member.user_id
                                            && String(member.user_id) === String(current_user.id)
                                        )
                                        const is_privileged = member.member_rol === "owner"
                                            || member.member_rol === "admin"
                                        const already_in_channel = isMemberInChannel(
                                            live_channel,
                                            member.user_id
                                        )
                                        const is_adding_this = adding_user_id === member.user_id

                                        return (
                                            <li
                                                key={member.member_id || member.user_id}
                                                className="channel-members-item"
                                            >
                                                <span
                                                    className="channel-members-avatar"
                                                    style={{ backgroundColor: getAvatarColor(member.nombre) }}
                                                    aria-hidden="true"
                                                >
                                                    {getInitial(member.nombre)}
                                                </span>

                                                <div className="channel-members-info">
                                                    <div className="channel-members-name-line">
                                                        <strong className="channel-members-name">
                                                            {member.nombre}
                                                        </strong>
                                                        {
                                                            is_self
                                                            &&
                                                            <span className="channel-members-self">
                                                                (tú)
                                                            </span>
                                                        }
                                                        {
                                                            is_privileged
                                                            &&
                                                            <span
                                                                className={`channel-members-role channel-members-role--${member.member_rol}`}
                                                            >
                                                                {ROLE_LABEL[member.member_rol]}
                                                            </span>
                                                        }
                                                    </div>

                                                    {
                                                        member.email
                                                        &&
                                                        <span className="channel-members-email">
                                                            {member.email}
                                                        </span>
                                                    }
                                                </div>

                                                {
                                                    already_in_channel
                                                        ? (
                                                            <span className="add-channel-member-badge">
                                                                <CheckIcon />
                                                                <span>En el canal</span>
                                                            </span>
                                                        )
                                                        : (
                                                            <button
                                                                type="button"
                                                                className="add-channel-member-btn"
                                                                onClick={() => handleAddMember(member)}
                                                                disabled={Boolean(adding_user_id)}
                                                            >
                                                                <UserPlusIcon />
                                                                <span>
                                                                    {is_adding_this ? "Agregando..." : "Agregar"}
                                                                </span>
                                                            </button>
                                                        )
                                                }
                                            </li>
                                        )
                                    })
                                }
                            </ul>
                        }
                    </div>
                </div>

                {
                    can_invite_to_workspace
                    &&
                    <footer className="add-channel-member-footer">
                        <span>¿No está en el espacio de trabajo?</span>
                        <button
                            type="button"
                            className="add-channel-member-invite-link"
                            onClick={() => setInviteExternalOpen(true)}
                            disabled={Boolean(adding_user_id)}
                        >
                            Invitar por correo
                        </button>
                    </footer>
                }
            </div>
        </div>
    )
}
