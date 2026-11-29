/*
Intervalo de polling (en ms) para consultar nuevos mensajes en segundo plano
sin sobrecargar el servidor ni la base de datos.
*/
export const MESSAGE_POLL_INTERVAL_MS = 3000

/*
Compara dos listas de mensajes para evitar re-renders innecesarios cuando
el polling devuelve exactamente los mismos datos.
Detecta mensajes nuevos, eliminados o editados.
*/
export function haveMessagesChanged(previous_messages, next_messages) {
    if (!Array.isArray(previous_messages) || !Array.isArray(next_messages)) {
        return true
    }

    if (previous_messages.length !== next_messages.length) {
        return true
    }

    for (let i = 0; i < next_messages.length; i++) {
        const previous_item = previous_messages[i]
        const next_item = next_messages[i]

        if (
            previous_item?._id !== next_item?._id
            || previous_item?.contenido !== next_item?.contenido
            || Boolean(previous_item?.editado) !== Boolean(next_item?.editado)
            || previous_item?.fecha_edicion !== next_item?.fecha_edicion
        ) {
            return true
        }
    }

    return false
}
