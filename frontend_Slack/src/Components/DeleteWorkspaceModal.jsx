import { useEffect, useState } from "react"
import { deleteWorkspace } from "../services/workspaceService"
import "./DeleteChannelModal.css"

function TrashIcon() {
    return (
        <svg
            width="22"
            height="22"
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
Modal de confirmacion para eliminar un espacio de trabajo.
Solo disponible para el owner del workspace (validado en backend).
*/
export default function DeleteWorkspaceModal({ workspace, onClose, onDeleted }) {

    const workspace_id = workspace?._id ?? workspace?.workspace_id
    const workspace_name = workspace?.nombre ?? workspace?.workspace_nombre ?? "este espacio de trabajo"

    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState(null)

    useEffect(
        () => {
            function handleKeyDown(event) {
                if (event.key === "Escape" && !deleting) {
                    onClose()
                }
            }

            document.addEventListener("keydown", handleKeyDown)
            return () => document.removeEventListener("keydown", handleKeyDown)
        },
        [onClose, deleting]
    )

    async function handleConfirm() {
        if (!workspace_id) {
            return
        }

        setDeleting(true)
        setError(null)

        try {
            await deleteWorkspace(workspace_id)
            onDeleted?.()
            onClose()
        }
        catch (request_error) {
            setError(request_error.message || "No se pudo eliminar el espacio de trabajo")
        }
        finally {
            setDeleting(false)
        }
    }

    return (
        <div
            className="delete-channel-overlay"
            onMouseDown={
                event => {
                    if (event.target === event.currentTarget && !deleting) {
                        onClose()
                    }
                }
            }
        >
            <div
                className="delete-channel-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-workspace-title"
            >
                <span className="delete-channel-icon" aria-hidden="true">
                    <TrashIcon />
                </span>

                <h2 id="delete-workspace-title" className="delete-channel-title">
                    Eliminar espacio de trabajo
                </h2>

                <p className="delete-channel-text">
                    ¿Seguro que querés eliminar <strong>{workspace_name}</strong>?
                    Se eliminarán también sus membresías y mensajes directos. Esta acción no se puede deshacer.
                </p>

                {
                    error
                    &&
                    <div className="delete-channel-error" role="alert">
                        {error}
                    </div>
                }

                <footer className="delete-channel-actions">
                    <button
                        type="button"
                        className="delete-channel-button delete-channel-button--cancel"
                        onClick={onClose}
                        disabled={deleting}
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        className="delete-channel-button delete-channel-button--confirm"
                        onClick={handleConfirm}
                        disabled={deleting}
                    >
                        {deleting ? "Eliminando..." : "Eliminar"}
                    </button>
                </footer>
            </div>
        </div>
    )
}
