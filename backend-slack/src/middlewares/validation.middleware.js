import mongoose from 'mongoose'
import ServerError from '../utils/error.util.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ROLES_VALIDOS_PARA_INVITAR = ['admin', 'user']
const MAX_WORKSPACE_NAME_LENGTH = 50
const MAX_CHANNEL_NAME_LENGTH = 80
const MAX_DESCRIPTION_LENGTH = 1000
const MAX_MESSAGE_LENGTH = 2000

/*
MIDDLEWARE DE VALIDACION DE INPUTS

Centraliza la validacion de datos de entrada (body, params y query) antes de
llegar a los controllers y services. Si algun campo falta o tiene formato
invalido, lanza un ServerError(400) que captura errorHandlerMiddleware.

Los services quedan enfocados unicamente en logica de negocio (reglas de
dominio, permisos, consultas a BD, unicidad, tokens y envio de emails).
*/

/*
Valida que los parametros de ruta indicados existan y tengan formato valido
de ObjectId de MongoDB.
*/
export function validateObjectIdParams(...param_names) {
    return function (request, response, next) {
        for (const param_name of param_names) {
            const value = request.params?.[param_name]

            if (!value || typeof value !== 'string' || !value.trim()) {
                throw new ServerError(`El ${param_name} es requerido`, 400)
            }

            if (!mongoose.isValidObjectId(value)) {
                throw new ServerError(
                    `El campo '${param_name}' tiene un formato invalido (id incorrecto)`,
                    400
                )
            }
        }

        next()
    }
}

/* ============================================
   Validaciones de Auth (/api/auth)
   ============================================ */

export function validateRegisterInput(request, response, next) {
    const { username, email, password } = request.body ?? {}

    if (
        typeof username !== 'string' || !username.trim()
        || typeof email !== 'string' || !email.trim()
        || typeof password !== 'string' || !password
    ) {
        throw new ServerError('Email, password and username is required', 400)
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        throw new ServerError('Email is incorrect', 400)
    }

    request.body.username = username.trim()
    request.body.email = email.trim()

    next()
}

export function validateLoginInput(request, response, next) {
    const { email, password } = request.body ?? {}

    if (
        !email || !password || typeof email !== 'string' || typeof password !== 'string'
    ) {
        throw new ServerError('Email and password are required', 400)
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        throw new ServerError('Email is incorrect', 400)
    }

    request.body.email = email.trim()

    next()
}

export function validateVerifyEmailInput(request, response, next) {
    const { verification_token } = request.query ?? {}

    if (typeof verification_token !== 'string' || !verification_token.trim()) {
        throw new ServerError('El token de verificacion es requerido', 400)
    }

    next()
}

export function validateResendVerificationInput(request, response, next) {
    const { email } = request.params ?? {}

    if (typeof email !== 'string' || !email.trim()) {
        throw new ServerError('El email es requerido', 400)
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        throw new ServerError('Email is incorrect', 400)
    }

    request.params.email = email.trim()

    next()
}

export function validateForgotPasswordInput(request, response, next) {
    const { email } = request.body ?? {}

    if (typeof email !== 'string' || !email.trim()) {
        throw new ServerError('El email es requerido', 400)
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        throw new ServerError('Email is incorrect', 400)
    }

    request.body.email = email.trim()

    next()
}

export function validateResetPasswordInput(request, response, next) {
    const { reset_token, email, nueva_password } = request.body ?? {}

    if (typeof reset_token !== 'string' || !reset_token.trim()) {
        throw new ServerError('El token de restablecimiento es requerido', 400)
    }

    if (typeof email !== 'string' || !email.trim()) {
        throw new ServerError('El email es requerido', 400)
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        throw new ServerError('Email is incorrect', 400)
    }

    if (!nueva_password || typeof nueva_password !== 'string') {
        throw new ServerError('La nueva contraseña es requerida', 400)
    }

    request.body.reset_token = reset_token.trim()
    request.body.email = email.trim()

    next()
}

/* ============================================
   Validaciones de Workspaces (/api/workspaces)
   ============================================ */

export function validateCreateWorkspaceInput(request, response, next) {
    const { name, description } = request.body ?? {}

    if (typeof name !== 'string' || !name.trim()) {
        throw new ServerError('name es un campo requerido', 400)
    }

    const trimmed_name = name.trim()

    if (trimmed_name.length > MAX_WORKSPACE_NAME_LENGTH) {
        throw new ServerError(
            `El nombre del workspace no puede superar los ${MAX_WORKSPACE_NAME_LENGTH} caracteres`,
            400
        )
    }

    if (description !== undefined && description !== null) {
        if (typeof description !== 'string') {
            throw new ServerError('description debe ser un texto', 400)
        }

        if (description.trim().length > MAX_DESCRIPTION_LENGTH) {
            throw new ServerError(
                `La descripcion del workspace no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres`,
                400
            )
        }

        request.body.description = description.trim()
    }

    request.body.name = trimmed_name

    next()
}

export function validateUpdateWorkspaceInput(request, response, next) {
    const { name, description } = request.body ?? {}

    if (
        typeof name !== 'string' || !name.trim()
        || typeof description !== 'string' || !description.trim()
    ) {
        throw new ServerError('name y description son campos requeridos', 400)
    }

    const trimmed_name = name.trim()
    const trimmed_description = description.trim()

    if (trimmed_name.length > MAX_WORKSPACE_NAME_LENGTH) {
        throw new ServerError(
            `El nombre del workspace no puede superar los ${MAX_WORKSPACE_NAME_LENGTH} caracteres`,
            400
        )
    }

    if (trimmed_description.length > MAX_DESCRIPTION_LENGTH) {
        throw new ServerError(
            `La descripcion del workspace no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres`,
            400
        )
    }

    request.body.name = trimmed_name
    request.body.description = trimmed_description

    next()
}

/* ============================================
   Validaciones de Members (/api/workspaces/:workspace_id/members)
   ============================================ */

export function validateInviteMemberInput(request, response, next) {
    const { email, rol } = request.body ?? {}

    if (typeof email !== 'string' || !email.trim()) {
        throw new ServerError('El email es requerido', 400)
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        throw new ServerError('Email is incorrect', 400)
    }

    if (typeof rol !== 'string' || !rol.trim()) {
        throw new ServerError('El rol es requerido', 400)
    }

    if (!ROLES_VALIDOS_PARA_INVITAR.includes(rol)) {
        throw new ServerError('El rol debe ser admin o user', 400)
    }

    request.body.email = email.trim()

    next()
}

export function validateAcceptInvitationInput(request, response, next) {
    const { invitation_token } = request.params ?? {}

    if (typeof invitation_token !== 'string' || !invitation_token.trim()) {
        throw new ServerError('El token de invitacion es requerido', 400)
    }

    next()
}

/* ============================================
   Validaciones de Channels (/api/workspaces/:workspace_id/channels)
   ============================================ */

export function validateChannelInput(request, response, next) {
    const { name, description } = request.body ?? {}

    if (typeof name !== 'string' || !name.trim()) {
        throw new ServerError('name es un campo requerido', 400)
    }

    const normalized_name = name
        .trim()
        .replace(/^#+/, '')
        .replace(/\s+/g, '-')
        .toLowerCase()

    if (!normalized_name) {
        throw new ServerError('name es un campo requerido', 400)
    }

    if (normalized_name.length > MAX_CHANNEL_NAME_LENGTH) {
        throw new ServerError(
            `El nombre del canal no puede superar los ${MAX_CHANNEL_NAME_LENGTH} caracteres`,
            400
        )
    }

    if (description !== undefined && description !== null && typeof description !== 'string') {
        throw new ServerError('La descripcion del canal debe ser un texto', 400)
    }

    const normalized_description = typeof description === 'string'
        ? description.trim()
        : ''

    if (normalized_description.length > MAX_DESCRIPTION_LENGTH) {
        throw new ServerError(
            `La descripcion del canal no puede superar los ${MAX_DESCRIPTION_LENGTH} caracteres`,
            400
        )
    }

    request.body.name = normalized_name
    request.body.description = normalized_description

    next()
}

export function validateAddChannelMemberInput(request, response, next) {
    const { user_id } = request.body ?? {}

    if (typeof user_id !== 'string' || !user_id.trim()) {
        throw new ServerError('El user_id es requerido', 400)
    }

    if (!mongoose.isValidObjectId(user_id.trim())) {
        throw new ServerError("El campo 'user_id' tiene un formato invalido (id incorrecto)", 400)
    }

    request.body.user_id = user_id.trim()

    next()
}

/* ============================================
   Validaciones de Mensajes (canales y mensajes directos)
   ============================================ */

export function validateMessageInput(request, response, next) {
    const raw_content = request.body?.content ?? request.body?.contenido

    if (typeof raw_content !== 'string' || !raw_content.trim()) {
        throw new ServerError('El contenido del mensaje es requerido', 400)
    }

    const trimmed_content = raw_content.trim()

    if (trimmed_content.length > MAX_MESSAGE_LENGTH) {
        throw new ServerError(
            `El mensaje no puede superar los ${MAX_MESSAGE_LENGTH} caracteres`,
            400
        )
    }

    request.body.content = trimmed_content

    next()
}
