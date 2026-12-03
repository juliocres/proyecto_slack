import { useEffect } from "react"
import { useChannel } from "../context/ChannelContext"
import "./DeleteChannelModal.css"

function LeaveIcon() {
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
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
    )
}

/*
Confirmacion para abandonar un canal sin eliminarlo del workspace.
Consume leaveChannel del ChannelContext (POST /api/workspaces/:id/channels/:channel_id/leave).
*/
export default function LeaveChannelModal({ channel, onClose }) {

    const {
        leaveChannel,
        channel_leaving,
        channel_leave_error,
        clearLeaveError
    } = useChannel()

    useEffect(
        () => {
            clearLeaveError()
        },
        []
    )

    useEffect(
        () => {
            function handleKeyDown(event) {
                if (event.key === "Escape" && !channel_leaving) {
                    onClose()
                }
            }

            document.addEventListener("keydown", handleKeyDown)
            return () => document.removeEventListener("keydown", handleKeyDown)
        },
        [onClose, channel_leaving]
    )

    async function handleConfirm() {
        const left = await leaveChannel(channel._id)

        if (left) {
            onClose()
        }
    }

    return (
        <div
            className="delete-channel-overlay"
            onMouseDown={
                event => {
                    if (event.target === event.currentTarget && !channel_leaving) {
                        onClose()
                    }
                }
            }
        >
            <div
                className="delete-channel-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="leave-channel-title"
            >
                <span className="delete-channel-icon" aria-hidden="true">
                    <LeaveIcon />
                </span>

                <h2 id="leave-channel-title" className="delete-channel-title">
                    Abandonar canal
                </h2>

                <p className="delete-channel-text">
                    ¿Seguro que querés abandonar <strong>#{channel.nombre}</strong>?
                    Dejarás de ver este canal en tu lista, pero seguirá disponible para el resto del equipo.
                </p>

                {
                    channel_leave_error
                    &&
                    <div className="delete-channel-error" role="alert">
                        {channel_leave_error}
                    </div>
                }

                <footer className="delete-channel-actions">
                    <button
                        type="button"
                        className="delete-channel-button delete-channel-button--cancel"
                        onClick={onClose}
                        disabled={channel_leaving}
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        className="delete-channel-button delete-channel-button--confirm"
                        onClick={handleConfirm}
                        disabled={channel_leaving}
                    >
                        {channel_leaving ? "Saliendo..." : "Abandonar"}
                    </button>
                </footer>
            </div>
        </div>
    )
}
