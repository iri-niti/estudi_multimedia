// Botón reutilizable para toda la app.
// Lo hacemos una sola vez aquí y lo usamos en todas las pantallas.
import { Pressable, Text, StyleSheet } from 'react-native';
import colores from '../theme/colores';

export default function Boton({ texto, onPress, desactivado = false, secundario = false }) {
    return (
        <Pressable
            onPress={onPress} //la función que se ejecuta al pulsar
            disabled={desactivado}
            style={({ pressed }) => [
                estilos.boton,
                secundario && estilos.secundario, // verde oliva en vez de terracota
                pressed && estilos.pulsado, // efecto de hundirse
                desactivado && estilos.desactivado, // más claro si está desactivado
            ]}
        >
            <Text style={estilos.texto}>{texto}</Text>
        </Pressable>
    );
}

const estilos = StyleSheet.create({
    boton: {
        backgroundColor: colores.principal,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 30, // muy redondeado: forma de píldora
        borderBottomWidth: 4, // borde de abajo grueso = relieve
        borderBottomColor: colores.principalOscuro,
        marginVertical: 6,
        alignItems: 'center',
    },
    secundario: {
        backgroundColor: colores.secundario,
        borderBottomColor: colores.secundarioOscuro,
    },
    pulsado: {
        borderBottomWidth: 0, // pierde el relieve...
        marginTop: 10, // ...y baja 4 píxeles (6 + 4) para que no se mueva lo de abajo
    },
    desactivado: {
        opacity: 0.45,
    },
    texto: {
        color: colores.textoBoton,
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1, // letras un poco separadas
        textTransform: 'uppercase', // texto en MAYÚSCULAS
    },
});