import { useEffect, useMemo, useRef, useState } from "react"
import { useWorkspace } from "../context/WorkspaceContext"
import { useChannel } from "../context/ChannelContext"
import { useDirectMessages } from "../context/DirectMessageContext"
import ChannelList from "./ChannelList"
import DirectMessageList from "./DirectMessageList"
import WorkspaceMenu from "./WorkspaceMenu"
import "./WorkspaceSidebar.css"

function normalizeSearchText(value) {
    return (value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
}

function ClearIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
        </svg>
    )
}

function SettingsIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.14.36.47.63.86.72H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    )
}

function ComposeIcon() {
    return (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
    )
}

function SearchIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
    )
}

function ThreadsIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
        </svg>
    )
}

function MeetIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 10l4.6-2.6A1 1 0 0 1 21 8.3v7.4a1 1 0 0 1-1.4.9L15 14" />
            <rect x="3" y="6" width="12" height="12" rx="2" />
        </svg>
    )
}

function DirectoryIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <line x1="9" y1="4" x2="9" y2="20" />
            <line x1="13" y1="9" x2="17" y2="9" />
            <line x1="13" y1="13" x2="17" y2="13" />
        </svg>
    )
}

const SIDEBAR_ITEMS = [
    { label: "Hilos de tus conversaciones", icon: <ThreadsIcon /> },
    { label: "Juntas", icon: <MeetIcon /> },
    { label: "Directorio", icon: <DirectoryIcon /> },
]

export default function WorkspaceSidebar({ onSelectConversation }) {

    const { workspace_id, members } = useWorkspace()
    const { channels, selectChannel } = useChannel()
    const { selectDmUser, clearSelectedDm } = useDirectMessages()

    const [search_query, setSearchQuery] = useState("")
    const search_input_ref = useRef(null)

    useEffect(
        () => {
            setSearchQuery("")
        },
        [workspace_id]
    )

    const normalized_query = normalizeSearchText(search_query)
    const normalized_channel_query = normalized_query.replace(/^#+/, "")

    const first_match = useMemo(
        () => {
            if (!normalized_query) {
                return null
            }

            if (normalized_channel_query) {
                const matched_channel = channels.find(
                    channel => normalizeSearchText(channel.nombre).includes(normalized_channel_query)
                )

                if (matched_channel) {
                    return { type: "channel", id: matched_channel._id }
                }
            }

            const matched_member = members.find(
                member => (
                    normalizeSearchText(member.nombre).includes(normalized_query)
                    || normalizeSearchText(member.email).includes(normalized_query)
                )
            )

            if (matched_member?.user_id) {
                return { type: "dm", id: matched_member.user_id }
            }

            return null
        },
        [channels, members, normalized_query, normalized_channel_query]
    )

    function handleConversationOpened() {
        if (search_query) {
            setSearchQuery("")
        }
        onSelectConversation?.()
    }

    function handleSearchKeyDown(event) {
        if (event.key === "Escape") {
            setSearchQuery("")
            search_input_ref.current?.blur()
            return
        }

        if (event.key === "Enter" && first_match) {
            event.preventDefault()

            if (first_match.type === "channel") {
                clearSelectedDm()
                selectChannel(first_match.id)
            }
            else {
                selectDmUser(first_match.id)
            }

            handleConversationOpened()
        }
    }

    function handleClearSearch() {
        setSearchQuery("")
        search_input_ref.current?.focus()
    }

    return (
        <aside className="workspace-sidebar" aria-label="Barra lateral del espacio de trabajo">

            <header className="workspace-sidebar-header">
                <WorkspaceMenu />

                <div className="workspace-sidebar-header-actions">
                    <button type="button" className="workspace-sidebar-icon-button" title="Configuración (próximamente)" aria-label="Configuración" disabled>
                        <SettingsIcon />
                    </button>
                    <button type="button" className="workspace-sidebar-icon-button" title="Nuevo mensaje (próximamente)" aria-label="Nuevo mensaje" disabled>
                        <ComposeIcon />
                    </button>
                </div>
            </header>

            <div className="workspace-sidebar-search">
                <SearchIcon />
                <input
                    ref={search_input_ref}
                    type="text"
                    className="workspace-sidebar-search-input"
                    placeholder="Buscar canal o conversación..."
                    aria-label="Buscar canales y conversaciones"
                    value={search_query}
                    onChange={event => setSearchQuery(event.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    autoComplete="off"
                />
                {
                    search_query
                    &&
                    <button
                        type="button"
                        className="workspace-sidebar-search-clear"
                        onClick={handleClearSearch}
                        aria-label="Limpiar búsqueda"
                        title="Limpiar búsqueda"
                    >
                        <ClearIcon />
                    </button>
                }
            </div>

            <nav className="workspace-sidebar-nav" aria-label="Secciones del espacio de trabajo">
                {
                    SIDEBAR_ITEMS.map(
                        item => (
                            <div key={item.label} className="workspace-sidebar-nav-item">
                                <span className="workspace-sidebar-nav-icon">
                                    {item.icon}
                                </span>
                                {item.label}
                            </div>
                        )
                    )
                }
            </nav>

            <div className="workspace-sidebar-divider" />

            <div className="workspace-sidebar-sections">
                <ChannelList
                    search_query={search_query}
                    onSelectConversation={handleConversationOpened}
                />
                <div className="workspace-sidebar-divider" />
                <DirectMessageList
                    search_query={search_query}
                    onSelectConversation={handleConversationOpened}
                />
            </div>

            <footer className="workspace-sidebar-footer">
                <p>
                    Canales y mensajes directos del espacio de trabajo
                </p>
            </footer>

        </aside>
    )
}
