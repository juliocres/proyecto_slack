import mongoose from "mongoose";
import { USER_COLLECTION_NAME } from "./user.model.js";
import { WORKSPACE_COLLECTION_NAME } from "./workspace.model.js";

/*
Mensaje directo enviado entre dos miembros dentro de un espacio de trabajo:
    - contenido: el texto del mensaje
    - fk_id_espacio_trabajo: workspace donde ocurre la conversacion
    - fk_id_remitente: usuario que envia el mensaje
    - fk_id_destinatario: usuario que recibe el mensaje
*/
const directMessageSchema = new mongoose.Schema(
    {
        contenido: {
            type: String,
            required: true,
            maxlength: 2000,
            trim: true
        },
        fk_id_espacio_trabajo: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: WORKSPACE_COLLECTION_NAME
        },
        fk_id_remitente: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME
        },
        fk_id_destinatario: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME
        },
        fecha_creacion: {
            type: Date,
            default: Date.now
        },
        editado: {
            type: Boolean,
            default: false
        },
        fecha_edicion: {
            type: Date,
            default: null
        }
    }
)

directMessageSchema.index({
    fk_id_espacio_trabajo: 1,
    fk_id_remitente: 1,
    fk_id_destinatario: 1,
    fecha_creacion: 1
})

export const DIRECT_MESSAGE_COLLECTION_NAME = 'MensajeDirecto'
const DirectMessage = mongoose.model(DIRECT_MESSAGE_COLLECTION_NAME, directMessageSchema)
export default DirectMessage
