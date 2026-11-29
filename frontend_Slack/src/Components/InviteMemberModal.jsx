import { useEffect, useRef, useState } from "react"
import { useWorkspace } from "../context/WorkspaceContext"
import { inviteMemberToWorkspace } from "../services/workspaceService"
import "./InviteMemberModal.css"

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

/*
Modal para invitar a un usuario registrado al espacio de trabajo actual.
Llama a POST /api/workspaces/:workspace_id/members/invite con { email, rol }.
*/
export default function InviteMemberModal({ onClose, channel_name = null }) {

    const { workspace_id, workspace, reloadWorkspace } = useWorkspace()

    const [email, setEmail] = useState("")
    const [rol, setRol] = useState("user")
    const [submitting, setSubmitting] = useState(false)
    const [error_message, setErrorMessage] = useState(null)
    const [success_message, setSuccessMessage] = useState(null)

    const email_input_ref = useRef(null)

    useEffect(
        () => {
            email_input_ref.current?.focus()
        },
        []
    )

    useEffect(
        () => {
            function handleKeyDown(event) {
                if (event.key === "Escape" && !submitting) {
                    onClose()
                }
            }

            document.addEventListener("keydown", handleKeyDown)
            return () => document.removeEventListener("keydown", handleKeyDown)
        },
        [onClose, submitting]
    )

    const workspace_name = workspace?.nombre || "este espacio de trabajo"
    const trimmed_email = email.trim()
    const can_submit = trimmed_email.length > 0 && !submitting

    async function handleSubmit(event) {
        event.preventDefault()

        if (!can_submit) {
            return
        }

        setSubmitting(true)
        setErrorMessage(null)
        setSuccessMessage(null)

        try {
            const response = await inviteMemberToWorkspace(
                workspace_id,
                trimmed_email,
                rol
            )

            setSuccessMessage(
                response?.message || `Se envió la invitación a ${trimmed_email}`
            )
            setEmail("")
            reloadWorkspace()
        }
        catch (request_error) {
            setErrorMessage(request_error.message || "No se pudo enviar la invitación")
        }
        finally {
            setSubmitting(false)
        }
    }

    return (
        <div
            className="invite-modal-overlay"
            onMouseDown={
                event => {
                    if (event.target === event.currentTarget && !submitting) {
                        onClose()
                    }
                }
            }
        >
            <div
                className="invite-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="invite-modal-title"
            >
                <header className="invite-modal-header">
                    <h2 id="invite-modal-title" className="invite-modal-title">
                        {
                            channel_name
                                ? `Agregar personas a #${channel_name}`
                                : `Invitar personas a ${workspace_name}`
                        }
                    </h2>

                    <button
                        type="button"
                        className="invite-modal-close"
                        onClick={onClose}
                        disabled={submitting}
                        aria-label="Cerrar"
                    >
                        <CloseIcon />
                    </button>
                </header>

                <p className="invite-modal-subtitle">
                    {
                        channel_name
                            ? `Ingresá el correo de un usuario registrado para invitarlo a ${workspace_name} y sumarlo a #${channel_name}.`
                            : "Ingresá el correo de un usuario registrado. Le enviaremos un mail con un enlace para unirse al espacio de trabajo."
                    }
                </p>

                <form className="invite-modal-form" onSubmit={handleSubmit}>
                    <label className="invite-modal-label" htmlFor="invite-member-email">
                        Correo electrónico
                    </label>
                    <input
                        ref={email_input_ref}
                        id="invite-member-email"
                        name="email"
                        type="email"
                        className="invite-modal-input"
                        placeholder="nombre@ejemplo.com"
                        value={email}
                        onChange={event => {
                            setEmail(event.target.value)
                            if (error_message) setErrorMessage(null)
                            if (success_message) setSuccessMessage(null)
                        }}
                        disabled={submitting}
                        autoComplete="off"
                        required
                    />

                    <label className="invite-modal-label" htmlFor="invite-member-role">
                        Rol en el espacio de trabajo
                    </label>
                    <select
                        id="invite-member-role"
                        name="rol"
                        className="invite-modal-select"
                        value={rol}
                        onChange={event => setRol(event.target.value)}
                        disabled={submitting}
                    >
                        <option value="user">Miembro (user)</option>
                        <option value="admin">Administrador (admin)</option>
                    </select>

                    {
                        error_message
                        &&
                        <div className="invite-modal-error" role="alert">
                            {error_message}
                        </div>
                    }

                    {
                        success_message
                        &&
                        <div className="invite-modal-success" role="status">
                            {success_message}
                        </div>
                    }

                    <footer className="invite-modal-actions">
                        <button
                            type="button"
                            className="invite-modal-button invite-modal-button--cancel"
                            onClick={onClose}
                            disabled={submitting}
                        >
                            {success_message ? "Cerrar" : "Cancelar"}
                        </button>

                        <button
                            type="submit"
                            className="invite-modal-button invite-modal-button--submit"
                            disabled={!can_submit}
                        >
                            {submitting ? "Enviando..." : "Enviar invitación"}
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    )
}
