// Botón reutilizable para toda la app.
// Lo hacemos una sola vez aquí y lo usamos en todas las pantallas.
import { Pressable, Text, StyleSheet } from 'react-native';

export default function Boton({ texto, onPress, desactivado = false, secundario = false }) {
    return (
        <Pressable
            onPress={onPress} //la función que se ejecuta al pulsar
            disabled={desactivado}
            style={[
                estilos.boton,
                secundario && estilos.secundario, // si es secundario, cambia el color
                desactivado && estilos.desactivado, // si está desactivado, se ve más claro
            ]}
        >
            <Text style={estilos.texto}>{texto}</Text>
        </Pressable>
    );
}

const estilos = StyleSheet.create({
    boton: {
        backgroundColor: '#4f46e5',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 10,
        marginVertical: 6,
        alignItems: 'center',
    },
    secundario: {
        backgroundColor: '#6b7280',
    },
    desactivado: {
        opacity: 0.4,
    },
    texto: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
