// Pantalla principal: un menú que abre cada parte de la app.
// Para cambiar de pantalla usamos un estado (useState) con el nombre de la pantalla.
import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Boton from './components/Boton';
import PantallaImagenes from './screens/PantallaImagenes';

export default function App() {
    // 'menu' es la pantalla inicial
    const [pantalla, setPantalla] = useState('menu');

    // Función que usarán las pantallas para volver al menú
    function volverAlMenu() {
        setPantalla('menu');
    }

    if (pantalla === 'imagenes') {
        return <PantallaImagenes onVolver={volverAlMenu} />;
    }

    // Si no es ninguna de las anteriores, mostramos el menú
    return (
        <View style={estilos.contenedor}>
            <StatusBar style="dark" />
            <Text style={estilos.titulo}>Estudio Multimedia</Text>
            <Text style={estilos.subtitulo}>Elige una sección</Text>

            <Boton texto="Imágenes" onPress={() => setPantalla('imagenes')} />
            {/* En los siguientes pasos añadiremos aquí: Procesar, Audio, Vídeo y Animaciones */}
        </View>
    );
}

const estilos = StyleSheet.create({
    contenedor: {
        flex: 1,
        backgroundColor: '#f3f4f6',
        padding: 24,
        paddingTop: 80,
    },
    titulo: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    subtitulo: {
        fontSize: 16,
        color: '#6b7280',
        textAlign: 'center',
        marginBottom: 24,
    },
});
