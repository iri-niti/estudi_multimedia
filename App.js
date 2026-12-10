// Pantalla principal: un menú que abre cada parte de la app.
// Para cambiar de pantalla usamos un estado (useState) con el nombre de la pantalla.
import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Boton from './components/Boton';
import colores from './theme/colores';
import PantallaImagenes from './screens/PantallaImagenes'; //F1-Imagenes
import PantallaProcesar from './screens/PantallaProcesar'; //F2-Procesamiento
import PantallaAudio from './screens/PantallaAudio'; //F3-Audio
import PantallaVideo from './screens/PantallaVideo'; //F4-Video
import PantallaAnimaciones from './screens/PantallaAnimaciones'; //F5-Animaciones

export default function App() {
    // 'menu' es la pantalla inicial
    const [pantalla, setPantalla] = useState('menu');

    // Función que usarán las pantallas para volver al menú
    function volverAlMenu() {
        setPantalla('menu');
    }
    //F1-Imagenes
    if (pantalla === 'imagenes') {
        return <PantallaImagenes onVolver={volverAlMenu} />;
    }
    //F2-Procesamiento
    if (pantalla === 'procesar') {
        return <PantallaProcesar onVolver={volverAlMenu} />;
    }
    //F3-Audio
    if (pantalla === 'audio') {
        return <PantallaAudio onVolver={volverAlMenu} />;
    }
    //F4-Video
    if (pantalla === 'video') {
        return <PantallaVideo onVolver={volverAlMenu} />;
    }
    //F5-Animaciones
    if (pantalla === 'animaciones') {
        return <PantallaAnimaciones onVolver={volverAlMenu} />;
    }

    // Si no es ninguna de las anteriores, mostramos el menú
    return (
        <View style={estilos.contenedor}>
            <StatusBar style="dark" />
            <Text style={estilos.titulo}>Estudio Multimedia</Text>
            <Text style={estilos.subtitulo}>Elige una sección</Text>

            <Boton texto="Imágenes" onPress={() => setPantalla('imagenes')} />
            <Boton texto="Procesar" onPress={() => setPantalla('procesar')} />
            <Boton texto="Audio" onPress={() => setPantalla('audio')} />
            <Boton texto="Vídeo" onPress={() => setPantalla('video')} />
            <Boton texto="Animaciones" onPress={() => setPantalla('animaciones')} />
            { }
        </View>
    );
}

const estilos = StyleSheet.create({
    contenedor: {
        flex: 1,
        backgroundColor: colores.fondo,
        padding: 24,
        paddingTop: 80,
    },
    titulo: {
        color: colores.texto,
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    subtitulo: {
        fontSize: 16,
        color: colores.textoSuave,
        textAlign: 'center',
        marginBottom: 24,
    },
});