import { useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import { useWorkspace } from "../../context/WorkspaceContext"
import { useChannel } from "../../context/ChannelContext"
import { useMessages } from "../../context/MessageContext"
import { useDirectMessages } from "../../context/DirectMessageContext"
import { getAvatarColor, getInitial } from "../../utils/avatar"
import { getChannelMembers } from "../../utils/channelMembers"
import WorkspaceSidebar from "../../Components/WorkspaceSidebar"
import WorkspaceRailTeamMenu from "../../Components/WorkspaceRailTeamMenu"
import ChannelMenu from "../../Components/ChannelMenu"
import ChannelMessages from "../../Components/ChannelMessages"
import ChannelMembersModal from "../../Components/ChannelMembersModal"
import DirectMessages from "../../Components/DirectMessages"
import UserProfileMenu from "../../Components/UserProfileMenu"
import UserProfilePanel from "../../Components/UserProfilePanel"
import "./WorkspaceScreen.css"

const AVAILABILITY_STORAGE_KEY = "user_availability"

function getInitialAvailability() {
    try {
        return localStorage.getItem(AVAILABILITY_STORAGE_KEY) !== "away"
    }
    catch {
        return true
    }
}

/* --- Iconos de la barra fina de la izquierda --- */

function HomeIcon() {
    return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m3 10 9-7 9 7" />
            <path d="M5 9v11a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9" />
        </svg>
    )
}

function DirectMessageIcon() {
    return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
        </svg>
    )
}

function ActivityIcon() {
    return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
            <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
    )
}

function FilesIcon() {
    return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 20h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-8l-2-2H4a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1Z" />
        </svg>
    )
}

function MoreIcon() {
    return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="19" cy="12" r="2" />
        </svg>
    )
}

function PlusIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    )
}

/* --- Iconos del canal --- */

function BackArrowIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
        </svg>
    )
}

function StarIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polygon points="12 2.5 15 9 22 9.7 16.8 14.5 18.2 21.5 12 18 5.8 21.5 7.2 14.5 2 9.7 9 9" />
        </svg>
    )
}

function HeadphonesIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
            <rect x="2.5" y="13" width="4.5" height="7" rx="2" />
            <rect x="17" y="13" width="4.5" height="7" rx="2" />
        </svg>
    )
}

function SearchIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
    )
}

function SendIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" />
        </svg>
    )
}

function RefreshIcon() {
    return (
        <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
    )
}

/* --- Barra fina izquierda --- */

function WorkspaceRail({ is_available, onOpenProfile, onSelectConversation }) {
    const { members, current_user } = useWorkspace()
    const { selected_dm_member, selectDmUser } = useDirectMessages()

    function handleOpenDirectMessages() {
        if (members.length === 0) {
            return
        }

        const other_member = members.find(
            member => !current_user?.id || String(member.user_id) !== String(current_user.id)
        )
        const target_member = other_member || members[0]

        if (target_member?.user_id) {
            selectDmUser(target_member.user_id)
            onSelectConversation?.()
        }
    }

    return (
        <nav className="workspace-rail" aria-label="Navegación principal">

            <WorkspaceRailTeamMenu />

            <Link
                to="/"
                className={
                    selected_dm_member
                        ? "workspace-rail-icon"
                        : "workspace-rail-icon workspace-rail-icon--active"
                }
                title="Inicio"
                aria-label="Inicio"
            >
                <HomeIcon />
            </Link>

            <button
                type="button"
                className={
                    selected_dm_member
                        ? "workspace-rail-icon workspace-rail-icon--active"
                        : "workspace-rail-icon"
                }
                title="Mensajes directos"
                aria-label="Mensajes directos"
                onClick={handleOpenDirectMessages}
                disabled={members.length === 0}
            >
                <DirectMessageIcon />
            </button>

            <button type="button" className="workspace-rail-icon" title="Actividad (próximamente)" aria-label="Actividad" disabled>
                <ActivityIcon />
            </button>

            <button type="button" className="workspace-rail-icon" title="Archivos (próximamente)" aria-label="Archivos" disabled>
                <FilesIcon />
            </button>

            <button type="button" className="workspace-rail-icon" title="Más (próximamente)" aria-label="Más" disabled>
                <MoreIcon />
            </button>

            <div className="workspace-rail-spacer" />

            <button type="button" className="workspace-rail-icon" title="Crear (próximamente)" aria-label="Crear" disabled>
                <PlusIcon />
            </button>

            <UserProfileMenu
                is_available={is_available}
                onOpenProfile={onOpenProfile}
            />

        </nav>
    )
}

/* --- Encabezado del canal o mensaje directo seleccionado --- */

function ChannelHeader({ onBackToSidebar }) {
    const { members, current_role, current_user } = useWorkspace()
    const { selected_channel } = useChannel()
    const { selected_dm_member } = useDirectMessages()

    const [members_modal_open, setMembersModalOpen] = useState(false)

    useEffect(
        () => {
            setMembersModalOpen(false)
        },
        [selected_channel?._id, selected_dm_member?.user_id]
    )

    if (selected_dm_member) {
        const is_self = Boolean(
            current_user?.id
            && selected_dm_member.user_id
            && String(current_user.id) === String(selected_dm_member.user_id)
        )

        return (
            <header className="workspace-channel-header">

                <button
                    type="button"
                    className="workspace-channel-back-button"
                    onClick={onBackToSidebar}
                    title="Volver a canales y miembros"
                    aria-label="Volver a canales y miembros"
                >
                    <BackArrowIcon />
                </button>

                <span
                    className="workspace-dm-header-avatar"
                    style={{ backgroundColor: getAvatarColor(selected_dm_member.nombre) }}
                    aria-hidden="true"
                >
                    {getInitial(selected_dm_member.nombre)}
                </span>

                <h1 className="workspace-channel-title">
                    {selected_dm_member.nombre}
                    {is_self && <span className="workspace-dm-header-self"> (tú)</span>}
                </h1>

                {
                    (selected_dm_member.member_rol === "owner" || selected_dm_member.member_rol === "admin")
                    &&
                    <span className={`workspace-dm-header-role workspace-dm-header-role--${selected_dm_member.member_rol}`}>
                        {selected_dm_member.member_rol}
                    </span>
                }

                {
                    selected_dm_member.email
                    &&
                    <span className="workspace-channel-description">
                        {selected_dm_member.email}
                    </span>
                }

                <div className="workspace-channel-header-actions">
                    <button type="button" className="workspace-channel-icon-button" title="Huddle (próximamente)" aria-label="Huddle" disabled>
                        <HeadphonesIcon />
                    </button>

                    <button type="button" className="workspace-channel-icon-button" title="Buscar en la conversación (próximamente)" aria-label="Buscar en la conversación" disabled>
                        <SearchIcon />
                    </button>
                </div>

            </header>
        )
    }

    const channel_name = selected_channel?.nombre || "canal"
    const channel_members = selected_channel
        ? getChannelMembers(selected_channel, members)
        : members

    //Solo owners/admins pueden editar o eliminar canales (mismo criterio que el backend)
    const can_manage_channel = current_role === "owner" || current_role === "admin"

    return (
        <header className="workspace-channel-header">

            <button
                type="button"
                className="workspace-channel-back-button"
                onClick={onBackToSidebar}
                title="Volver a canales y miembros"
                aria-label="Volver a canales y miembros"
            >
                <BackArrowIcon />
            </button>

            <button
                type="button"
                className="workspace-channel-icon-button workspace-channel-star-button"
                title="Destacar canal (próximamente)"
                aria-label="Destacar canal"
                disabled
            >
                <StarIcon />
            </button>

            <h1 className="workspace-channel-title">
                <span className="workspace-channel-hash" aria-hidden="true">#</span>
                {channel_name}
            </h1>

            {
                selected_channel?.descripcion
                &&
                <span className="workspace-channel-description">
                    {selected_channel.descripcion}
                </span>
            }

            <div className="workspace-channel-header-actions">

                <button
                    type="button"
                    className="workspace-channel-members-button"
                    onClick={() => setMembersModalOpen(true)}
                    disabled={!selected_channel}
                    title={`Ver los ${channel_members.length} miembros de #${channel_name}`}
                    aria-label={`Ver los ${channel_members.length} miembros de #${channel_name}`}
                >
                    <span className="workspace-channel-members" aria-hidden="true">
                        {
                            channel_members.slice(0, 3).map(
                                member => (
                                    <span
                                        key={member.member_id}
                                        className="workspace-channel-member-avatar"
                                        style={{ backgroundColor: getAvatarColor(member.nombre) }}
                                    >
                                        {getInitial(member.nombre)}
                                    </span>
                                )
                            )
                        }
                    </span>

                    <span className="workspace-channel-member-count">
                        {channel_members.length}
                    </span>
                </button>

                <button type="button" className="workspace-channel-icon-button" title="Huddle (próximamente)" aria-label="Huddle" disabled>
                    <HeadphonesIcon />
                </button>

                <button type="button" className="workspace-channel-icon-button" title="Buscar en el canal (próximamente)" aria-label="Buscar en el canal" disabled>
                    <SearchIcon />
                </button>

                <ChannelMenu can_manage={can_manage_channel} />

            </div>

            {
                members_modal_open && selected_channel
                &&
                <ChannelMembersModal
                    channel={selected_channel}
                    onClose={() => setMembersModalOpen(false)}
                />
            }

        </header>
    )
}

function ChannelTabs() {
    const { selected_channel } = useChannel()
    const {
        messages_loading,
        messages_refreshing,
        refreshMessages
    } = useMessages()
    const {
        selected_dm_member,
        dm_loading,
        dm_refreshing,
        refreshDirectMessages
    } = useDirectMessages()

    const is_dm_mode = Boolean(selected_dm_member)
    const has_active_chat = is_dm_mode || Boolean(selected_channel)
    const is_loading = is_dm_mode ? dm_loading : messages_loading
    const is_refreshing = is_dm_mode ? dm_refreshing : messages_refreshing
    const handleRefresh = is_dm_mode ? refreshDirectMessages : refreshMessages

    return (
        <div className="workspace-channel-tabs">
            <span className="workspace-channel-tab workspace-channel-tab--active">
                Mensajes
            </span>

            {
                has_active_chat
                &&
                <button
                    type="button"
                    className={`workspace-channel-refresh-btn${is_refreshing ? " workspace-channel-refresh-btn--spinning" : ""}`}
                    onClick={handleRefresh}
                    disabled={is_loading || is_refreshing}
                    title={is_dm_mode ? "Actualizar mensajes directos" : "Actualizar mensajes del canal"}
                    aria-label="Actualizar chat"
                >
                    <RefreshIcon />
                    <span className="workspace-channel-refresh-label">
                        {is_refreshing ? "Actualizando..." : "Actualizar chat"}
                    </span>
                </button>
            }
        </div>
    )
}

/* --- Contenido central del canal o mensaje directo --- */

function ChannelContent() {
    const { selected_dm_member } = useDirectMessages()
    const {
        channels,
        selected_channel,
        channels_loading,
        channels_error,
        reloadChannels
    } = useChannel()

    if (selected_dm_member) {
        return <DirectMessages />
    }

    if (channels_loading) {
        return (
            <div className="workspace-channel-feedback" aria-live="polite">
                <span className="workspace-channel-spinner" aria-hidden="true" />
                <p>Cargando canales...</p>
            </div>
        )
    }

    if (channels_error) {
        return (
            <div className="workspace-channel-feedback">
                <span className="workspace-channel-feedback-icon" aria-hidden="true">!</span>
                <h2>No pudimos cargar los canales</h2>
                <p>{channels_error}</p>
                <button type="button" className="workspace-channel-retry" onClick={reloadChannels}>
                    Reintentar
                </button>
            </div>
        )
    }

    if (channels.length === 0) {
        return (
            <div className="workspace-channel-feedback">
                <span className="workspace-channel-feedback-icon workspace-channel-feedback-icon--hash" aria-hidden="true">#</span>
                <h2>Este espacio de trabajo todavía no tiene canales</h2>
                <p>Cuando se cree el primer canal, va a aparecer en la barra lateral.</p>
            </div>
        )
    }

    if (!selected_channel) {
        return (
            <div className="workspace-channel-feedback">
                <span className="workspace-channel-feedback-icon workspace-channel-feedback-icon--hash" aria-hidden="true">#</span>
                <h2>Elegí un canal</h2>
                <p>Seleccioná un canal de la barra lateral para ver su contenido.</p>
            </div>
        )
    }

    return <ChannelMessages />
}

/* --- Caja de mensaje --- */

const MAX_MESSAGE_LENGTH = 2000

function MessageComposer() {
    const { selected_channel } = useChannel()
    const {
        sendMessage,
        sending_message,
        send_message_error,
        clearSendMessageError
    } = useMessages()
    const {
        selected_dm_member,
        sendDirectMessage,
        sending_dm,
        send_dm_error,
        clearSendDmError
    } = useDirectMessages()

    const is_dm_mode = Boolean(selected_dm_member)
    const active_conversation_key = is_dm_mode
        ? `dm:${selected_dm_member.user_id}`
        : selected_channel?._id
            ? `channel:${selected_channel._id}`
            : null

    const [draft, setDraft] = useState("")
    const textarea_ref = useRef(null)

    //Al cambiar de canal o conversacion directa limpiamos el borrador para no enviar por error a otro destino
    useEffect(
        () => {
            setDraft("")
        },
        [active_conversation_key]
    )

    if (!active_conversation_key) {
        return null
    }

    const sending = is_dm_mode ? sending_dm : sending_message
    const send_error = is_dm_mode ? send_dm_error : send_message_error
    const clearError = is_dm_mode ? clearSendDmError : clearSendMessageError

    const placeholder = is_dm_mode
        ? `Enviar un mensaje directo a ${selected_dm_member.nombre}`
        : `Enviar un mensaje a #${selected_channel.nombre}`

    const trimmed_draft = draft.trim()
    const can_send = trimmed_draft.length > 0 && !sending

    async function submitMessage() {
        if (!can_send) {
            return
        }

        const created = is_dm_mode
            ? await sendDirectMessage(trimmed_draft)
            : await sendMessage(trimmed_draft)

        if (created) {
            setDraft("")
            textarea_ref.current?.focus()
        }
    }

    function handleSubmit(event) {
        event.preventDefault()
        submitMessage()
    }

    function handleKeyDown(event) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault()
            submitMessage()
        }
    }

    function handleChange(event) {
        setDraft(event.target.value)

        if (send_error) {
            clearError()
        }
    }

    return (
        <form className="workspace-composer" onSubmit={handleSubmit}>
            {
                send_error
                &&
                <p className="workspace-composer-error" role="alert">
                    {send_error}
                </p>
            }

            <div className="workspace-composer-box">

                <div className="workspace-composer-toolbar" aria-hidden="true">
                    <span>B</span>
                    <span className="workspace-composer-toolbar-italic">I</span>
                    <span className="workspace-composer-toolbar-underline">U</span>
                    <span className="workspace-composer-toolbar-divider" />
                    <span>🔗</span>
                    <span>☺</span>
                </div>

                <textarea
                    ref={textarea_ref}
                    className="workspace-composer-input"
                    placeholder={placeholder}
                    rows={2}
                    maxLength={MAX_MESSAGE_LENGTH}
                    value={draft}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    disabled={sending}
                    aria-label={placeholder}
                />

                <div className="workspace-composer-actions">
                    <span className="workspace-composer-hint">
                        {
                            draft.length >= 1800
                                ? `${draft.length} / ${MAX_MESSAGE_LENGTH} caracteres`
                                : "Enter para enviar · Shift + Enter para salto de línea"
                        }
                    </span>
                    <button
                        type="submit"
                        className={
                            can_send
                                ? "workspace-composer-send workspace-composer-send--active"
                                : "workspace-composer-send"
                        }
                        title={sending ? "Enviando mensaje..." : "Enviar mensaje"}
                        aria-label="Enviar mensaje"
                        disabled={!can_send}
                    >
                        <SendIcon />
                    </button>
                </div>

            </div>
        </form>
    )
}

/* --- Pantalla completa --- */

function WorkspaceScreen() {

    const { workspace_id, workspace, workspace_loading, workspace_error, reloadWorkspace } = useWorkspace()

    const [profile_open, setProfileOpen] = useState(false)
    const [is_available, setIsAvailable] = useState(getInitialAvailability)
    //En pantallas menores a 700px alterna entre la lista de canales/miembros ("sidebar") y el chat ("chat")
    const [mobile_view, setMobileView] = useState("sidebar")

    useEffect(
        () => {
            setMobileView("sidebar")
        },
        [workspace_id]
    )

    function toggleAvailability() {
        setIsAvailable(current => {
            const next_value = !current

            try {
                localStorage.setItem(
                    AVAILABILITY_STORAGE_KEY,
                    next_value ? "available" : "away"
                )
            }
            catch {
                //Si el almacenamiento no esta disponible mantenemos el estado en memoria
            }

            return next_value
        })
    }

    if (workspace_error && !workspace) {
        return (
            <main className="workspace-screen workspace-screen--error">
                <div className="workspace-error-card">
                    <h1>No pudimos abrir el espacio de trabajo</h1>
                    <p>{workspace_error}</p>
                    <div className="workspace-error-actions">
                        <button type="button" onClick={reloadWorkspace}>
                            Reintentar
                        </button>
                        <Link to="/">Volver al inicio</Link>
                    </div>
                </div>
            </main>
        )
    }

    return (
        <main className={`workspace-screen workspace-screen--mobile-${mobile_view}`}>
            <WorkspaceRail
                is_available={is_available}
                onOpenProfile={() => setProfileOpen(true)}
                onSelectConversation={() => setMobileView("chat")}
            />
            <WorkspaceSidebar onSelectConversation={() => setMobileView("chat")} />

            <section className="workspace-main" aria-label="Contenido del canal">
                <ChannelHeader onBackToSidebar={() => setMobileView("sidebar")} />
                <ChannelTabs />
                <div className="workspace-channel-body">
                    {
                        workspace_loading && !workspace
                            ? (
                                <div className="workspace-channel-feedback" aria-live="polite">
                                    <span className="workspace-channel-spinner" aria-hidden="true" />
                                    <p>Cargando espacio de trabajo...</p>
                                </div>
                            )
                            : <ChannelContent />
                    }
                </div>
                <MessageComposer />
            </section>

            {
                profile_open
                &&
                <UserProfilePanel
                    is_available={is_available}
                    onToggleAvailability={toggleAvailability}
                    onClose={() => setProfileOpen(false)}
                />
            }
        </main>
    )
}

export default WorkspaceScreen
