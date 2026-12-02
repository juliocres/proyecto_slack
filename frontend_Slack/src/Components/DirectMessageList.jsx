import { useMemo, useState } from "react"
import { useWorkspace } from "../context/WorkspaceContext"
import { useDirectMessages } from "../context/DirectMessageContext"
import { getAvatarColor, getInitial } from "../utils/avatar"
import "./DirectMessageList.css"

function normalizeSearchText(value) {
    return (value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
}

function ChevronIcon({ collapsed }) {
    return (
        <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={collapsed ? "dm-list-chevron dm-list-chevron--collapsed" : "dm-list-chevron"}
            aria-hidden="true"
        >
            <polyline points="6 9 12 15 18 9" />
        </svg>
    )
}

/*
Lista de miembros del workspace para abrir conversaciones de mensajes directos.
Se renderiza debajo de ChannelList dentro de WorkspaceSidebar.
*/
export default function DirectMessageList({ search_query = "", onSelectConversation }) {

    const {
        members,
        current_user,
        members_loading,
        members_error,
        reloadWorkspace
    } = useWorkspace()

    const {
        selected_dm_user_id,
        selectDmUser
    } = useDirectMessages()

    const [collapsed, setCollapsed] = useState(false)

    const normalized_query = normalizeSearchText(search_query)
    const has_search = normalized_query.length > 0

    const filtered_members = useMemo(
        () => {
            if (!has_search) {
                return members
            }

            return members.filter(
                member => (
                    normalizeSearchText(member.nombre).includes(normalized_query)
                    || normalizeSearchText(member.email).includes(normalized_query)
                )
            )
        },
        [members, has_search, normalized_query]
    )

    const is_collapsed = collapsed && !has_search

    function toggleCollapsed() {
        setCollapsed(current => !current)
    }

    return (
        <section className="dm-list" aria-label="Mensajes directos con miembros del espacio de trabajo">

            <header className="dm-list-header">
                <button
                    type="button"
                    className="dm-list-toggle"
                    onClick={toggleCollapsed}
                    aria-expanded={!is_collapsed}
                >
                    <ChevronIcon collapsed={is_collapsed} />
                    <span>Mensajes directos</span>
                </button>

                <span className="dm-list-count">
                    {filtered_members.length}
                </span>
            </header>

            {
                !is_collapsed
                &&
                <>
                    {
                        members_loading
                        &&
                        <div className="dm-list-loading" aria-live="polite">
                            <span className="dm-list-loading-text">Cargando miembros...</span>
                            <span className="dm-list-skeleton" />
                            <span className="dm-list-skeleton dm-list-skeleton--short" />
                        </div>
                    }

                    {
                        !members_loading && members_error
                        &&
                        <div className="dm-list-state">
                            <p className="dm-list-state-text">
                                No se pudieron cargar los miembros.
                            </p>
                            <p className="dm-list-state-detail">
                                {members_error}
                            </p>
                            <button
                                type="button"
                                className="dm-list-retry"
                                onClick={reloadWorkspace}
                            >
                                Reintentar
                            </button>
                        </div>
                    }

                    {
                        !members_loading && !members_error && members.length === 0
                        &&
                        <div className="dm-list-state">
                            <p className="dm-list-state-text">
                                No hay miembros disponibles en este espacio de trabajo.
                            </p>
                        </div>
                    }

                    {
                        !members_loading && !members_error && members.length > 0 && filtered_members.length === 0
                        &&
                        <p className="dm-list-empty-search">
                            No se encontraron conversaciones con &ldquo;{search_query.trim()}&rdquo;.
                        </p>
                    }

                    {
                        !members_loading && !members_error && filtered_members.length > 0
                        &&
                        <ul className="dm-list-items">
                            {
                                filtered_members.map(member => {
                                    const is_selected = Boolean(
                                        selected_dm_user_id
                                        && String(member.user_id) === String(selected_dm_user_id)
                                    )
                                    const is_self = Boolean(
                                        current_user?.id
                                        && member.user_id
                                        && String(member.user_id) === String(current_user.id)
                                    )

                                    return (
                                        <li key={member.member_id || member.user_id}>
                                            <button
                                                type="button"
                                                className={
                                                    `dm-list-item${is_selected ? " dm-list-item--active" : ""}`
                                                }
                                                onClick={() => {
                                                    selectDmUser(member.user_id)
                                                    onSelectConversation?.()
                                                }}
                                                aria-current={is_selected ? "page" : undefined}
                                                aria-label={`Mensaje directo con ${member.nombre}`}
                                                title={`${member.nombre} (${member.email}) · ${member.member_rol}`}
                                            >
                                                <span
                                                    className="dm-list-avatar"
                                                    style={{ backgroundColor: getAvatarColor(member.nombre) }}
                                                    aria-hidden="true"
                                                >
                                                    {getInitial(member.nombre)}
                                                </span>

                                                <span className="dm-list-name">
                                                    {member.nombre}
                                                </span>

                                                {
                                                    is_self
                                                    &&
                                                    <span className="dm-list-self">
                                                        tú
                                                    </span>
                                                }
                                            </button>
                                        </li>
                                    )
                                })
                            }
                        </ul>
                    }
                </>
            }

        </section>
    )
}
