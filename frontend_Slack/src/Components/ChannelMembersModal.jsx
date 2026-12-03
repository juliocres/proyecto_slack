import { useEffect, useMemo, useRef, useState } from "react"
import { useWorkspace } from "../context/WorkspaceContext"
import { useDirectMessages } from "../context/DirectMessageContext"
import { getChannelById } from "../services/channelService"
import { removeMemberFromWorkspace } from "../services/workspaceService"
import { getAvatarColor, getInitial } from "../utils/avatar"
import InviteMemberModal from "./InviteMemberModal"
import "./ChannelMembersModal.css"
import "./DeleteChannelModal.css"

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

const CREATED_DATE_FORMATTER = new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric"
})

function normalizeSearchText(value) {
    return (value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
}

function CloseIcon() {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
        >
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
        </svg>
    )
}

function SearchIcon() {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
    )
}

function UserPlusIcon() {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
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

function MessageIcon() {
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
            <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
        </svg>
    )
}

function UserMinusIcon({ size = 14 }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
            <line x1="23" y1="11" x2="17" y2="11" />
        </svg>
    )
}

/*
Ventana estilo Slack con los detalles y miembros del canal:
    - Pestana "Miembros" (activa por defecto) con buscador en tiempo real
    - Opcion "Agregar personas" y "Expulsar" visibles solo para owners y admins
    - Lista de miembros del canal con rol y acceso directo a mensajes directos
    - Pestana "Acerca de" con la descripcion y fecha de creacion del canal
*/
export default function ChannelMembersModal({
    channel,
    initial_tab = "members",
    onClose
}) {
    const {
        workspace_id,
        workspace,
        members,
        current_user,
        current_role,
        members_loading,
        members_error,
        reloadWorkspace
    } = useWorkspace()

    const { selectDmUser } = useDirectMessages()

    const [active_tab, setActiveTab] = useState(initial_tab)
    const [search_query, setSearchQuery] = useState("")
    const [invite_modal_open, setInviteModalOpen] = useState(false)
    const [channel_detail, setChannelDetail] = useState(null)
    const [member_to_remove, setMemberToRemove] = useState(null)
    const [removing_member, setRemovingMember] = useState(false)
    const [remove_error, setRemoveError] = useState(null)

    const search_input_ref = useRef(null)

    const can_add_people = current_role === "owner" || current_role === "admin"

    //Trae el detalle actualizado del canal desde GET /api/workspaces/:workspace_id/channels/:channel_id
    useEffect(
        () => {
            if (!workspace_id || !channel?._id) {
                setChannelDetail(null)
                return
            }

            let cancelled = false

            async function loadChannelDetail() {
                try {
                    const response = await getChannelById(workspace_id, channel._id)

                    if (!cancelled) {
                        setChannelDetail(response?.data?.channel_selected ?? null)
                    }
                }
                catch {
                    //Si falla la consulta mantenemos los datos locales del canal
                }
            }

            loadChannelDetail()

            return () => {
                cancelled = true
            }
        },
        [workspace_id, channel?._id]
    )

    useEffect(
        () => {
            if (active_tab === "members" && !invite_modal_open && !member_to_remove) {
                search_input_ref.current?.focus()
            }
        },
        [active_tab, invite_modal_open, member_to_remove]
    )

    useEffect(
        () => {
            if (invite_modal_open) {
                return
            }

            function handleKeyDown(event) {
                if (event.key === "Escape") {
                    if (member_to_remove) {
                        if (!removing_member) {
                            setMemberToRemove(null)
                            setRemoveError(null)
                        }
                        return
                    }

                    onClose()
                }
            }

            document.addEventListener("keydown", handleKeyDown)
            return () => document.removeEventListener("keydown", handleKeyDown)
        },
        [onClose, invite_modal_open, member_to_remove, removing_member]
    )

    const sorted_members = useMemo(
        () => {
            return [...members].sort((member_a, member_b) => {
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
        [members]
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

    if (!channel) {
        return null
    }

    if (invite_modal_open) {
        return (
            <InviteMemberModal
                channel_name={channel.nombre}
                onClose={() => setInviteModalOpen(false)}
            />
        )
    }

    async function handleConfirmRemoveMember() {
        if (!member_to_remove?.member_id || !workspace_id) {
            return
        }

        try {
            setRemovingMember(true)
            setRemoveError(null)
            await removeMemberFromWorkspace(workspace_id, member_to_remove.member_id)
            setMemberToRemove(null)
            await reloadWorkspace()
        }
        catch (error) {
            setRemoveError(error.message || "Error al expulsar al miembro")
        }
        finally {
            setRemovingMember(false)
        }
    }

    if (member_to_remove) {
        return (
            <div
                className="delete-channel-overlay"
                onMouseDown={
                    event => {
                        if (event.target === event.currentTarget && !removing_member) {
                            setMemberToRemove(null)
                            setRemoveError(null)
                        }
                    }
                }
            >
                <div
                    className="delete-channel-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="remove-member-title"
                >
                    <span className="delete-channel-icon" aria-hidden="true">
                        <UserMinusIcon size={22} />
                    </span>

                    <h2 id="remove-member-title" className="delete-channel-title">
                        Expulsar miembro
                    </h2>

                    <p className="delete-channel-text">
                        ¿Seguro que querés expulsar a <strong>{member_to_remove.nombre}</strong> de{" "}
                        <strong>{workspace?.nombre || "este espacio de trabajo"}</strong>?
                        Perderá acceso a todos los canales del espacio de trabajo.
                    </p>

                    {
                        remove_error
                        &&
                        <div className="delete-channel-error" role="alert">
                            {remove_error}
                        </div>
                    }

                    <footer className="delete-channel-actions">
                        <button
                            type="button"
                            className="delete-channel-button delete-channel-button--cancel"
                            onClick={() => {
                                setMemberToRemove(null)
                                setRemoveError(null)
                            }}
                            disabled={removing_member}
                        >
                            Cancelar
                        </button>

                        <button
                            type="button"
                            className="delete-channel-button delete-channel-button--confirm"
                            onClick={handleConfirmRemoveMember}
                            disabled={removing_member}
                        >
                            {removing_member ? "Expulsando..." : "Expulsar"}
                        </button>
                    </footer>
                </div>
            </div>
        )
    }

    function handleMessageMember(member) {
        if (!member?.user_id) {
            return
        }

        selectDmUser(member.user_id)
        onClose()
    }

    const resolved_channel = channel_detail && String(channel_detail._id) === String(channel._id)
        ? channel_detail
        : channel

    const formatted_created_at = resolved_channel.fecha_creacion
        ? CREATED_DATE_FORMATTER.format(new Date(resolved_channel.fecha_creacion))
        : null

    return (
        <div
            className="channel-members-overlay"
            onMouseDown={
                event => {
                    if (event.target === event.currentTarget) {
                        onClose()
                    }
                }
            }
        >
            <div
                className="channel-members-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="channel-members-modal-title"
            >
                <header className="channel-members-header">
                    <div className="channel-members-title-group">
                        <h2 id="channel-members-modal-title" className="channel-members-title">
                            <span className="channel-members-hash" aria-hidden="true">#</span>
                            {resolved_channel.nombre}
                        </h2>
                    </div>

                    <button
                        type="button"
                        className="channel-members-close"
                        onClick={onClose}
                        aria-label="Cerrar"
                    >
                        <CloseIcon />
                    </button>
                </header>

                <div className="channel-members-tabs" role="tablist" aria-label="Secciones del canal">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={active_tab === "about"}
                        className={
                            `channel-members-tab${active_tab === "about" ? " channel-members-tab--active" : ""}`
                        }
                        onClick={() => setActiveTab("about")}
                    >
                        Acerca de
                    </button>

                    <button
                        type="button"
                        role="tab"
                        aria-selected={active_tab === "members"}
                        className={
                            `channel-members-tab${active_tab === "members" ? " channel-members-tab--active" : ""}`
                        }
                        onClick={() => setActiveTab("members")}
                    >
                        <span>Miembros</span>
                        <span className="channel-members-tab-count">{members.length}</span>
                    </button>
                </div>

                {
                    active_tab === "about"
                    &&
                    <div className="channel-members-about" role="tabpanel">
                        <div className="channel-members-about-card">
                            <div className="channel-members-about-row">
                                <h3>Nombre del canal</h3>
                                <p>#{resolved_channel.nombre}</p>
                            </div>

                            <div className="channel-members-about-row">
                                <h3>Descripción</h3>
                                <p>
                                    {
                                        resolved_channel.descripcion?.trim()
                                            ? resolved_channel.descripcion
                                            : "Este canal todavía no tiene una descripción."
                                    }
                                </p>
                            </div>

                            {
                                formatted_created_at
                                &&
                                <div className="channel-members-about-row">
                                    <h3>Creado el</h3>
                                    <p>{formatted_created_at}</p>
                                </div>
                            }

                            <div className="channel-members-about-row">
                                <h3>Espacio de trabajo</h3>
                                <p>{workspace?.nombre || "Espacio de trabajo actual"}</p>
                            </div>
                        </div>
                    </div>
                }

                {
                    active_tab === "members"
                    &&
                    <div className="channel-members-body" role="tabpanel">

                        <div className="channel-members-search-wrap">
                            <div className="channel-members-search">
                                <span className="channel-members-search-icon">
                                    <SearchIcon />
                                </span>
                                <input
                                    ref={search_input_ref}
                                    type="text"
                                    className="channel-members-search-input"
                                    placeholder="Buscar miembros"
                                    aria-label="Buscar miembros en el canal"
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

                        <div className="channel-members-scroll">

                            {
                                can_add_people
                                &&
                                <button
                                    type="button"
                                    className="channel-members-add-row"
                                    onClick={() => setInviteModalOpen(true)}
                                >
                                    <span className="channel-members-add-icon" aria-hidden="true">
                                        <UserPlusIcon />
                                    </span>
                                    <span className="channel-members-add-text">
                                        <strong>Agregar personas</strong>
                                        <span>Invitá a alguien por correo electrónico a #{channel.nombre}</span>
                                    </span>
                                </button>
                            }

                            {
                                members_loading && members.length === 0
                                &&
                                <div className="channel-members-state" aria-live="polite">
                                    <span className="workspace-channel-spinner" aria-hidden="true" />
                                    <p>Cargando miembros del canal...</p>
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
                                    {
                                        can_add_people
                                        &&
                                        <button
                                            type="button"
                                            className="channel-members-empty-add"
                                            onClick={() => setInviteModalOpen(true)}
                                        >
                                            <UserPlusIcon />
                                            <span>Agregar personas</span>
                                        </button>
                                    }
                                </div>
                            }

                            {
                                filtered_members.length > 0
                                &&
                                <ul
                                    className="channel-members-list"
                                    aria-label={`Miembros de #${channel.nombre}`}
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
                                            const can_remove_member = can_add_people
                                                && !is_self
                                                && member.member_rol !== "owner"
                                                && Boolean(member.member_id)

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

                                                    <div className="channel-members-item-actions">
                                                        <button
                                                            type="button"
                                                            className="channel-members-dm-btn"
                                                            onClick={() => handleMessageMember(member)}
                                                            title={`Enviar mensaje directo a ${member.nombre}`}
                                                        >
                                                            <MessageIcon />
                                                            <span>Mensaje</span>
                                                        </button>

                                                        {
                                                            can_remove_member
                                                            &&
                                                            <button
                                                                type="button"
                                                                className="channel-members-remove-btn"
                                                                onClick={() => {
                                                                    setRemoveError(null)
                                                                    setMemberToRemove(member)
                                                                }}
                                                                title={`Expulsar a ${member.nombre} del espacio de trabajo`}
                                                                aria-label={`Expulsar a ${member.nombre}`}
                                                            >
                                                                <UserMinusIcon />
                                                                <span>Expulsar</span>
                                                            </button>
                                                        }
                                                    </div>
                                                </li>
                                            )
                                        })
                                    }
                                </ul>
                            }

                        </div>
                    </div>
                }
            </div>
        </div>
    )
}
