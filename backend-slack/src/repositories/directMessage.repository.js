import DirectMessage from "../models/directMessage.model.js"

class DirectMessageRepository {
    //Crear un mensaje directo y popular remitente y destinatario
    async create(contenido, workspace_id, sender_user_id, recipient_user_id) {
        const message_created = await DirectMessage.create({
            contenido,
            fk_id_espacio_trabajo: workspace_id,
            fk_id_remitente: sender_user_id,
            fk_id_destinatario: recipient_user_id
        })

        await message_created.populate([
            { path: 'fk_id_remitente', select: 'nombre email' },
            { path: 'fk_id_destinatario', select: 'nombre email' }
        ])

        return message_created
    }

    //Traer el historial de mensajes directos entre dos usuarios dentro de un workspace (del mas viejo al mas nuevo)
    async getConversation(workspace_id, user_a_id, user_b_id) {
        const result = await DirectMessage
            .find({
                fk_id_espacio_trabajo: workspace_id,
                $or: [
                    {
                        fk_id_remitente: user_a_id,
                        fk_id_destinatario: user_b_id
                    },
                    {
                        fk_id_remitente: user_b_id,
                        fk_id_destinatario: user_a_id
                    }
                ]
            })
            .populate('fk_id_remitente', 'nombre email')
            .populate('fk_id_destinatario', 'nombre email')
            .sort({ fecha_creacion: 1 })

        return result
    }

    //Buscar un mensaje directo por su id
    async getById(message_id) {
        return await DirectMessage.findById(message_id)
    }

    //Editar el contenido de un mensaje directo y devolverlo populado
    async updateById(message_id, contenido) {
        const message_updated = await DirectMessage
            .findByIdAndUpdate(
                message_id,
                {
                    contenido,
                    editado: true,
                    fecha_edicion: new Date()
                },
                { new: true }
            )
            .populate('fk_id_remitente', 'nombre email')
            .populate('fk_id_destinatario', 'nombre email')

        return message_updated
    }

    //Eliminar un mensaje directo puntual
    async deleteById(message_id) {
        const result = await DirectMessage.findByIdAndDelete(message_id)
        return result
    }

    //Borrar todos los mensajes directos de un workspace (se usa al eliminar el workspace)
    async deleteAllByWorkspaceId(workspace_id) {
        const result = await DirectMessage.deleteMany({
            fk_id_espacio_trabajo: workspace_id
        })
        return result
    }
}

const directMessage_repository = new DirectMessageRepository()
export default directMessage_repository
