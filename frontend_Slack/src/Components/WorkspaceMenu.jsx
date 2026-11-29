import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router"
import { useWorkspace } from "../context/WorkspaceContext"
import { clearAuthToken } from "../utils/authToken"
import { getInitials } from "../utils/avatar"
import InviteMemberModal from "./InviteMemberModal"
import "./WorkspaceMenu.css"

function ChevronDownIcon({ open }) {
    return (
        <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={open ? "workspace-menu-chevron workspace-menu-chevron--open" : "workspace-menu-chevron"}
            aria-hidden="true"
        >
            <polyline points="6 9 12 15 18 9" />
        </svg>
    )
}

function UserPlusIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
            <line x1="20" y1="8" x2="20" y2="14" />
            <line x1="23" y1="11" x2="17" y2="11" />
        </svg>
    )
}

function LogoutIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
    )
}

/*
Menu desplegable del nombre del espacio de trabajo en WorkspaceSidebar (estilo Slack).
Incluye:
    - Invitar a una persona al espacio de trabajo (owners y admins)
    - Cerrar sesion (misma logica que UserProfileMenu)
*/
export default function WorkspaceMenu() {

    const {
        workspace_id,
        workspace,
        workspace_loading,
        members,
        current_role
    } = useWorkspace()

    const navigate = useNavigate()

    const [menu_open, setMenuOpen] = useState(false)
    const [invite_modal_open, setInviteModalOpen] = useState(false)
    const menu_ref = useRef(null)

    const workspace_name = workspace?.nombre
        || (workspace_loading ? "Cargando..." : "Espacio de trabajo")

    const can_invite = current_role === "owner" || current_role === "admin"

    useEffect(
        () => {
            if (!menu_open) {
                return
            }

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
        [menu_open]
    )

    //Cerrar el menu si cambia el workspace
    useEffect(
        () => {
            setMenuOpen(false)
            setInviteModalOpen(false)
        },
        [workspace_id]
    )

    function handleOpenInviteModal() {
        if (!can_invite) {
            return
        }

        setMenuOpen(false)
        setInviteModalOpen(true)
    }

    function handleLogout() {
        setMenuOpen(false)
        clearAuthToken()
        navigate("/login", { replace: true })
    }

    return (
        <>
            <div className="workspace-menu" ref={menu_ref}>

                <button
                    type="button"
                    className={
                        `workspace-sidebar-name-button${menu_open ? " workspace-sidebar-name-button--open" : ""}`
                    }
                    title={workspace_name}
                    aria-label={`Menú del espacio de trabajo ${workspace_name}`}
                    aria-haspopup="menu"
                    aria-expanded={menu_open}
                    onClick={() => setMenuOpen(open => !open)}
                >
                    <span className="workspace-sidebar-name">
                        {workspace_name}
                    </span>
                    <ChevronDownIcon open={menu_open} />
                </button>

                {
                    menu_open
                    &&
                    <div className="workspace-menu-dropdown" role="menu">

                        <div className="workspace-menu-header">
                            <span className="workspace-menu-badge" aria-hidden="true">
                                {getInitials(workspace_name)}
                            </span>
                            <div className="workspace-menu-identity">
                                <strong className="workspace-menu-name">
                                    {workspace_name}
                                </strong>
                                <span className="workspace-menu-meta">
                                    {members.length} {members.length === 1 ? "miembro" : "miembros"}
                                </span>
                            </div>
                        </div>

                        <div className="workspace-menu-divider" />

                        <button
                            type="button"
                            className="workspace-menu-item"
                            role="menuitem"
                            onClick={handleOpenInviteModal}
                            disabled={!can_invite}
                            title={
                                can_invite
                                    ? `Invitar personas a ${workspace_name}`
                                    : "Solo owners y admins pueden invitar personas"
                            }
                        >
                            <UserPlusIcon />
                            <span>Invitar personas a {workspace_name}</span>
                        </button>

                        <div className="workspace-menu-divider" />

                        <button
                            type="button"
                            className="workspace-menu-item workspace-menu-item--danger"
                            role="menuitem"
                            onClick={handleLogout}
                        >
                            <LogoutIcon />
                            <span>Cerrar sesión</span>
                        </button>

                    </div>
                }

            </div>

            {
                invite_modal_open
                &&
                <InviteMemberModal onClose={() => setInviteModalOpen(false)} />
            }
        </>
    )
}
