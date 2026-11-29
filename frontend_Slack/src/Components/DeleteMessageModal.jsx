import { useEffect, useState } from "react"
import "./DeleteMessageModal.css"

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
Confirmacion para eliminar un mensaje (de canal o directo).
*/
export default function DeleteMessageModal({
    message,
    author_name,
    onConfirmDelete,
    onClose
}) {
    const [deleting, setDeleting] = useState(false)
    const [delete_error, setDeleteError] = useState(null)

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
        setDeleting(true)
        setDeleteError(null)

        try {
            await onConfirmDelete(message._id)
            onClose()
        }
        catch (request_error) {
            setDeleteError(request_error.message || "No se pudo eliminar el mensaje")
        }
        finally {
            setDeleting(false)
        }
    }

    return (
        <div
            className="delete-message-overlay"
            onMouseDown={
                event => {
                    if (event.target === event.currentTarget && !deleting) {
                        onClose()
                    }
                }
            }
        >
            <div
                className="delete-message-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-message-title"
            >
                <span className="delete-message-icon" aria-hidden="true">
                    <TrashIcon />
                </span>

                <h2 id="delete-message-title" className="delete-message-title">
                    Eliminar mensaje
                </h2>

                <p className="delete-message-text">
                    ¿Seguro que querés eliminar este mensaje? Esta acción no se puede deshacer.
                </p>

                <blockquote className="delete-message-preview">
                    <strong className="delete-message-preview-author">{author_name}</strong>
                    <p className="delete-message-preview-content">{message.contenido}</p>
                </blockquote>

                {
                    delete_error
                    &&
                    <div className="delete-message-error" role="alert">
                        {delete_error}
                    </div>
                }

                <footer className="delete-message-actions">
                    <button
                        type="button"
                        className="delete-message-button delete-message-button--cancel"
                        onClick={onClose}
                        disabled={deleting}
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        className="delete-message-button delete-message-button--confirm"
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
