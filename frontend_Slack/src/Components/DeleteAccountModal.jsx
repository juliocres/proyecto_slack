import { useEffect, useState } from "react"
import { deleteUserAccount } from "../services/userService"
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
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </svg>
    )
}

/*
Confirmacion para eliminar permanentemente la cuenta del usuario autenticado.
Consume DELETE /api/users/:user_id (en cascada borra workspaces propios y membresias).
*/
export default function DeleteAccountModal({
    user_id,
    user_name,
    onClose,
    onDeleted
}) {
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
        if (!user_id) {
            return
        }

        try {
            setDeleting(true)
            setError(null)
            await deleteUserAccount(user_id)
            onDeleted()
        }
        catch (err) {
            setError(err.message || "Error al eliminar la cuenta")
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
                aria-labelledby="delete-account-title"
            >
                <span className="delete-channel-icon" aria-hidden="true">
                    <TrashIcon />
                </span>

                <h2 id="delete-account-title" className="delete-channel-title">
                    Eliminar mi cuenta
                </h2>

                <p className="delete-channel-text">
                    ¿Seguro que querés eliminar tu cuenta{" "}
                    {user_name ? <strong>{user_name}</strong> : "actual"}?
                    Esta acción es permanente y también eliminará tus membresías y los
                    espacios de trabajo donde seas propietario.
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
                        {deleting ? "Eliminando..." : "Eliminar cuenta"}
                    </button>
                </footer>
            </div>
        </div>
    )
}
