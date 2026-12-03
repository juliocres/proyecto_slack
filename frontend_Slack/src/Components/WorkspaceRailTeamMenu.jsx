import { useCallback, useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router"
import { useWorkspace } from "../context/WorkspaceContext"
import { getAllWorkspaces } from "../services/workspaceService"
import { getAvatarColor, getInitials } from "../utils/avatar"
import EditWorkspaceModal from "./EditWorkspaceModal"
import DeleteWorkspaceModal from "./DeleteWorkspaceModal"
import "./WorkspaceRailTeamMenu.css"

function EditIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
    )
}

function TrashIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 6h18" />
            <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
            <path d="M19 6l-1 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 6" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
        </svg>
    )
}

function PlusIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    )
}

function HomeIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m3 10 9-7 9 7" />
            <path d="M5 9v11a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9" />
        </svg>
    )
}

function CheckIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}

/*
Menu desplegable del boton superior del rail (.workspace-rail-team), estilo Slack.
Al hacer click despliega:
    - Encabezado y acciones del workspace actual (editar y eliminar)
    - Lista de espacios de trabajo del usuario para cambiar rapidamente
    - Agregar un espacio de trabajo (/workspaces/new) y volver al inicio (/)
*/
export default function WorkspaceRailTeamMenu() {

    const {
        workspace_id,
        workspace,
        workspace_loading,
        members,
        current_role,
        reloadWorkspace
    } = useWorkspace()

    const navigate = useNavigate()

    const [menu_open, setMenuOpen] = useState(false)
    const [edit_modal_open, setEditModalOpen] = useState(false)
    const [delete_modal_open, setDeleteModalOpen] = useState(false)

    const [workspaces_list, setWorkspacesList] = useState([])
    const [workspaces_loading, setWorkspacesLoading] = useState(false)
    const [workspaces_error, setWorkspacesError] = useState(null)

    const menu_ref = useRef(null)

    const workspace_name = workspace?.nombre
        || (workspace_loading ? "..." : "Workspace")

    const can_edit = Boolean(workspace) && (current_role === "owner" || current_role === "admin")
    const can_delete = Boolean(workspace) && current_role === "owner"

    const loadWorkspacesList = useCallback(async () => {
        setWorkspacesLoading(true)
        setWorkspacesError(null)

        try {
            const response = await getAllWorkspaces()
            const list = response?.data?.workspaces
            setWorkspacesList(Array.isArray(list) ? list : [])
        }
        catch (request_error) {
            setWorkspacesError(request_error.message || "No se pudieron cargar los espacios de trabajo")
        }
        finally {
            setWorkspacesLoading(false)
        }
    }, [])

    useEffect(
        () => {
            if (!menu_open) {
                return
            }

            loadWorkspacesList()

            function handleMouseDown(event) {
                if (menu_ref.current && !menu_ref.current.contains(event.target)) {
                    setMenuOpen(false)
                }
            }

            function handleKeyDown(event) {
                if (event.key === "Escape") {
                    setMenuOpen(false)
                }
            }

            document.addEventListener("mousedown", handleMouseDown)
            document.addEventListener("keydown", handleKeyDown)

            return () => {
                document.removeEventListener("mousedown", handleMouseDown)
                document.removeEventListener("keydown", handleKeyDown)
            }
        },
        [menu_open, loadWorkspacesList]
    )

    useEffect(
        () => {
            setMenuOpen(false)
            setEditModalOpen(false)
            setDeleteModalOpen(false)
        },
        [workspace_id]
    )

    function handleOpenEdit() {
        if (!can_edit) {
            return
        }

        setMenuOpen(false)
        setEditModalOpen(true)
    }

    function handleOpenDelete() {
        if (!can_delete) {
            return
        }

        setMenuOpen(false)
        setDeleteModalOpen(true)
    }

    function handleWorkspaceUpdated() {
        reloadWorkspace()
        loadWorkspacesList()
    }

    function handleWorkspaceDeleted() {
        navigate("/", { replace: true })
    }

    function handleSwitchWorkspace(target_workspace_id) {
        setMenuOpen(false)

        if (String(target_workspace_id) === String(workspace_id)) {
            return
        }

        navigate(`/workspace/${target_workspace_id}`)
    }

    return (
        <>
            <div className="workspace-rail-team-menu" ref={menu_ref}>

                <button
                    type="button"
                    className={`workspace-rail-team${menu_open ? " workspace-rail-team--open" : ""}`}
                    title={workspace_name}
                    aria-label={`Cambiar o administrar espacio de trabajo: ${workspace_name}`}
                    aria-haspopup="menu"
                    aria-expanded={menu_open}
                    onClick={() => setMenuOpen(open => !open)}
                >
                    {getInitials(workspace_name)}
                </button>

                {
                    menu_open
                    &&
                    <div className="workspace-rail-team-dropdown" role="menu">

                        <div className="workspace-rail-team-header">
                            <span className="workspace-rail-team-badge" aria-hidden="true">
                                {getInitials(workspace_name)}
                            </span>
                            <div className="workspace-rail-team-identity">
                                <strong className="workspace-rail-team-name">
                                    {workspace_name}
                                </strong>
                                <span className="workspace-rail-team-meta">
                                    {members.length} {members.length === 1 ? "miembro" : "miembros"}
                                </span>
                            </div>
                        </div>

                        <div className="workspace-rail-team-divider" />

                        <button
                            type="button"
                            className="workspace-rail-team-item"
                            role="menuitem"
                            onClick={handleOpenEdit}
                            disabled={!can_edit}
                            title={
                                can_edit
                                    ? `Editar ${workspace_name}`
                                    : "Solo owners y admins pueden editar el espacio de trabajo"
                            }
                        >
                            <EditIcon />
                            <span>Editar espacio de trabajo</span>
                        </button>

                        <button
                            type="button"
                            className="workspace-rail-team-item workspace-rail-team-item--danger"
                            role="menuitem"
                            onClick={handleOpenDelete}
                            disabled={!can_delete}
                            title={
                                can_delete
                                    ? `Eliminar ${workspace_name}`
                                    : "Solo el owner puede eliminar el espacio de trabajo"
                            }
                        >
                            <TrashIcon />
                            <span>Eliminar espacio de trabajo</span>
                        </button>

                        <div className="workspace-rail-team-divider" />

                        <div className="workspace-rail-team-section-label">
                            Espacios de trabajo
                        </div>

                        <div className="workspace-rail-team-list">
                            {workspaces_loading && workspaces_list.length === 0 && (
                                <p className="workspace-rail-team-state">Cargando espacios...</p>
                            )}

                            {!workspaces_loading && workspaces_error && (
                                <div className="workspace-rail-team-state workspace-rail-team-state--error">
                                    <span>{workspaces_error}</span>
                                    <button
                                        type="button"
                                        className="workspace-rail-team-retry"
                                        onClick={loadWorkspacesList}
                                    >
                                        Reintentar
                                    </button>
                                </div>
                            )}

                            {!workspaces_error && workspaces_list.map(item => {
                                const is_current = String(item.workspace_id) === String(workspace_id)
                                const item_members_count = Array.isArray(item.members) ? item.members.length : 0

                                return (
                                    <button
                                        key={item.workspace_id}
                                        type="button"
                                        role="menuitem"
                                        className={`workspace-rail-team-ws-item${is_current ? " workspace-rail-team-ws-item--active" : ""}`}
                                        onClick={() => handleSwitchWorkspace(item.workspace_id)}
                                        aria-current={is_current ? "page" : undefined}
                                    >
                                        <span
                                            className="workspace-rail-team-ws-avatar"
                                            style={{ backgroundColor: getAvatarColor(item.workspace_nombre) }}
                                            aria-hidden="true"
                                        >
                                            {getInitials(item.workspace_nombre)}
                                        </span>

                                        <span className="workspace-rail-team-ws-info">
                                            <span className="workspace-rail-team-ws-name">
                                                {item.workspace_nombre}
                                            </span>
                                            <span className="workspace-rail-team-ws-meta">
                                                {item_members_count} {item_members_count === 1 ? "miembro" : "miembros"}
                                            </span>
                                        </span>

                                        {is_current && (
                                            <span className="workspace-rail-team-ws-check" aria-hidden="true">
                                                <CheckIcon />
                                            </span>
                                        )}
                                    </button>
                                )
                            })}
                        </div>

                        <div className="workspace-rail-team-divider" />

                        <Link
                            to="/workspaces/new"
                            className="workspace-rail-team-item workspace-rail-team-item--add"
                            role="menuitem"
                            onClick={() => setMenuOpen(false)}
                        >
                            <span className="workspace-rail-team-add-icon" aria-hidden="true">
                                <PlusIcon />
                            </span>
                            <span>Agregar espacio de trabajo</span>
                        </Link>

                        <Link
                            to="/"
                            className="workspace-rail-team-item"
                            role="menuitem"
                            onClick={() => setMenuOpen(false)}
                        >
                            <HomeIcon />
                            <span>Volver al inicio</span>
                        </Link>

                    </div>
                }

            </div>

            {
                edit_modal_open && workspace
                &&
                <EditWorkspaceModal
                    key={workspace._id}
                    workspace={workspace}
                    onClose={() => setEditModalOpen(false)}
                    onUpdated={handleWorkspaceUpdated}
                />
            }

            {
                delete_modal_open && workspace
                &&
                <DeleteWorkspaceModal
                    key={workspace._id}
                    workspace={workspace}
                    onClose={() => setDeleteModalOpen(false)}
                    onDeleted={handleWorkspaceDeleted}
                />
            }
        </>
    )
}
