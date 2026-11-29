import ChannelMessage from "../models/channelMessage.model.js"

class ChannelMessageRepository {
    //Crear un mensaje en un canal y popular los datos del autor
    async create(contenido, channel_id, user_id) {
        const message_created = await ChannelMessage.create({
            contenido,
            fk_id_canal: channel_id,
            fk_id_usuario: user_id
        })

        await message_created.populate('fk_id_usuario', 'nombre email')

        return message_created
    }

    //Traer el historial de mensajes de un canal (del mas viejo al mas nuevo)
    async getAllByChannelId(channel_id) {
        const result = await ChannelMessage
            .find({ fk_id_canal: channel_id })
            .populate('fk_id_usuario', 'nombre email')
            .sort({ fecha_creacion: 1 })
        return result
    }

    //Buscar un mensaje de canal por su id
    async getById(message_id) {
        return await ChannelMessage.findById(message_id)
    }

    //Editar el contenido de un mensaje de canal y devolverlo populado
    async updateById(message_id, contenido) {
        const message_updated = await ChannelMessage
            .findByIdAndUpdate(
                message_id,
                {
                    contenido,
                    editado: true,
                    fecha_edicion: new Date()
                },
                { new: true }
            )
            .populate('fk_id_usuario', 'nombre email')

        return message_updated
    }

    //Eliminar un mensaje puntual de un canal
    async deleteById(message_id) {
        const result = await ChannelMessage.findByIdAndDelete(message_id)
        return result
    }

    //Borrar todos los mensajes de un canal (se usa al eliminar el canal)
    async deleteAllByChannelId(channel_id) {
        const result = await ChannelMessage.deleteMany({ fk_id_canal: channel_id })
        return result
    }
}
const channelMessage_repository = new ChannelMessageRepository()
export default channelMessage_repository
