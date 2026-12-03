import { useEffect, useRef, useState } from "react"
import { updateWorkspace } from "../services/workspaceService"
import "./ChannelFormModal.css"

const NAME_MAX_LENGTH = 50
const DESCRIPTION_MAX_LENGTH = 1000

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
Modal para editar el nombre y la descripcion de un espacio de trabajo.
Requiere rol owner o admin (validado en backend).
*/
export default function EditWorkspaceModal({ workspace, onClose, onUpdated }) {

    const workspace_id = workspace?._id ?? workspace?.workspace_id
    const initial_name = workspace?.nombre ?? workspace?.workspace_nombre ?? ""
    const initial_description = workspace?.description ?? workspace?.workspace_description ?? ""

    const [name, setName] = useState(initial_name)
    const [description, setDescription] = useState(initial_description)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState(null)

    const name_input_ref = useRef(null)

    useEffect(
        () => {
            name_input_ref.current?.focus()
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

    const trimmed_name = name.trim()
    const trimmed_description = description.trim()
    const can_submit = trimmed_name.length > 0 && trimmed_description.length > 0 && !submitting

    async function handleSubmit(event) {
        event.preventDefault()

        if (!can_submit || !workspace_id) {
            return
        }

        setSubmitting(true)
        setError(null)

        try {
            await updateWorkspace(workspace_id, trimmed_name, trimmed_description)
            onUpdated?.()
            onClose()
        }
        catch (request_error) {
            setError(request_error.message || "No se pudo actualizar el espacio de trabajo")
        }
        finally {
            setSubmitting(false)
        }
    }

    return (
        <div
            className="channel-form-overlay"
            onMouseDown={
                event => {
                    if (event.target === event.currentTarget && !submitting) {
                        onClose()
                    }
                }
            }
        >
            <div
                className="channel-form-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-workspace-title"
            >
                <header className="channel-form-header">
                    <h2 id="edit-workspace-title" className="channel-form-title">
                        Editar espacio de trabajo
                    </h2>

                    <button
                        type="button"
                        className="channel-form-close"
                        onClick={onClose}
                        disabled={submitting}
                        aria-label="Cerrar"
                    >
                        <CloseIcon />
                    </button>
                </header>

                <p className="channel-form-subtitle">
                    Actualizá el nombre y la descripción de <strong>{initial_name}</strong>.
                </p>

                <form className="channel-form" onSubmit={handleSubmit}>

                    <label className="channel-form-label" htmlFor="edit-workspace-name">
                        Nombre
                    </label>

                    <div className="channel-form-name-field">
                        <input
                            ref={name_input_ref}
                            id="edit-workspace-name"
                            name="name"
                            className="channel-form-input"
                            type="text"
                            value={name}
                            onChange={event => setName(event.target.value)}
                            placeholder="P. ej. Equipo de desarrollo"
                            maxLength={NAME_MAX_LENGTH}
                            autoComplete="off"
                            required
                        />
                    </div>

                    <span className="channel-form-counter">
                        {name.length}/{NAME_MAX_LENGTH}
                    </span>

                    <label className="channel-form-label" htmlFor="edit-workspace-description">
                        Descripción
                    </label>

                    <textarea
                        id="edit-workspace-description"
                        name="description"
                        className="channel-form-textarea"
                        value={description}
                        onChange={event => setDescription(event.target.value)}
                        placeholder="¿De qué trata este espacio de trabajo?"
                        maxLength={DESCRIPTION_MAX_LENGTH}
                        rows={4}
                        required
                    />

                    <span className="channel-form-counter">
                        {description.length}/{DESCRIPTION_MAX_LENGTH}
                    </span>

                    {
                        error
                        &&
                        <div className="channel-form-error" role="alert">
                            {error}
                        </div>
                    }

                    <footer className="channel-form-actions">
                        <button
                            type="button"
                            className="channel-form-button channel-form-button--cancel"
                            onClick={onClose}
                            disabled={submitting}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="channel-form-button channel-form-button--submit"
                            disabled={!can_submit}
                        >
                            {submitting ? "Guardando..." : "Guardar cambios"}
                        </button>
                    </footer>

                </form>
            </div>
        </div>
    )
}
