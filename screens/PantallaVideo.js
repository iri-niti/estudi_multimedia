// F4 · Vídeo: reproducir vídeo local, remoto y HLS con controles propios y gestión de errores.
import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEvent, useEventListener } from 'expo';
import Boton from '../components/Boton';
import colores from '../theme/colores';

// Las fuentes que se pueden elegir.
// "origen" puede ser un archivo del proyecto (require) o una dirección de internet.
const FUENTES = [
    { id: 'local', nombre: 'Local', origen: require('../assets/video.mp4') },
    { id: 'remoto', nombre: 'Remoto MP4', origen: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4' },
    { id: 'hls', nombre: 'HLS', origen: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8' },
    { id: 'roto', nombre: 'Roto (error)', origen: 'https://example.com/no-existe.mp4' }, // para probar errores
];

// Traduce el estado del reproductor a castellano
const TEXTO_ESTADO = {
    idle: 'Sin cargar',
    loading: 'Cargando…',
    readyToPlay: 'Listo',
    error: 'Error',
};

// Pasa segundos a formato m:ss
function formatoTiempo(segundos) {
    const s = Math.floor(segundos || 0);
    const min = Math.floor(s / 60);
    const seg = s % 60;
    return min + ':' + (seg < 10 ? '0' + seg : seg);
}

export default function PantallaVideo({ onVolver }) {
    const [fuente, setFuente] = useState(FUENTES[0]); // fuente elegida
    const [tiempo, setTiempo] = useState(0); // segundo actual
    const [vecesTerminado, setVecesTerminado] = useState(0);

    // Creamos el reproductor con la primera fuente.
    // timeUpdateEventInterval = cada cuántos segundos avisa del tiempo actual.
    const reproductor = useVideoPlayer(FUENTES[0].origen, (p) => {
        p.timeUpdateEventInterval = 0.5;
    });

    // ---------- Eventos del reproductor ----------
    // useEvent guarda en una variable el último valor de un evento
    const { isPlaying } = useEvent(reproductor, 'playingChange', { isPlaying: reproductor.playing });
    const { status, error } = useEvent(reproductor, 'statusChange', { status: reproductor.status });

    // useEventListener ejecuta una función cada vez que ocurre el evento
    useEventListener(reproductor, 'timeUpdate', (e) => setTiempo(e.currentTime));
    useEventListener(reproductor, 'playToEnd', () => setVecesTerminado((n) => n + 1));

    // ---------- Acciones ----------
    async function cambiarFuente(nueva) {
        setFuente(nueva);
        setTiempo(0);
        try {
            await reproductor.replaceAsync(nueva.origen);
        } catch (e) {
            // Si falla aquí, el estado pasará a 'error' y se mostrará el mensaje
            console.log('Error al cambiar de fuente:', e.message);
        }
    }

    function reproducirOPausar() {
        if (isPlaying) {
            reproductor.pause();
        } else {
            // Si había terminado, volvemos al principio
            if (reproductor.duration > 0 && reproductor.currentTime >= reproductor.duration) {
                reproductor.currentTime = 0;
            }
            reproductor.play();
        }
    }

    function reintentar() {
        cambiarFuente(fuente); // volvemos a cargar la misma fuente
    }

    const hayError = status === 'error';
    const listo = status === 'readyToPlay';

    // ---------- Lo que se ve en pantalla ----------
    return (
        <ScrollView contentContainerStyle={estilos.contenedor}>
            <Text style={estilos.titulo}>Vídeo</Text>

            {/* Selector de fuente */}
            <View style={estilos.fila}>
                {FUENTES.map((f) => (
                    <Pressable
                        key={f.id}
                        onPress={() => cambiarFuente(f)}
                        style={[estilos.opcion, fuente.id === f.id && estilos.opcionActiva]}
                    >
                        <Text style={fuente.id === f.id ? estilos.textoActivo : estilos.textoOpcion}>{f.nombre}</Text>
                    </Pressable>
                ))}
            </View>

            {/* El vídeo, sin los controles del sistema: usamos los nuestros */}
            <VideoView player={reproductor} nativeControls={false} contentFit="contain" style={estilos.video} />

            {/* Información del estado */}
            <View style={estilos.tarjeta}>
                <Text>Estado: <Text style={estilos.negrita}>{TEXTO_ESTADO[status] ?? status}</Text></Text>
                <Text>Tiempo: {formatoTiempo(tiempo)} / {formatoTiempo(reproductor.duration)}</Text>
                <Text>Veces que ha llegado al final: {vecesTerminado}</Text>
            </View>

            {/* Error: mensaje claro + reintentar */}
            {hayError && (
                <View style={estilos.cajaError}>
                    <Text style={estilos.textoError}>
                        No se puede reproducir «{fuente.nombre}». Puede que el archivo no exista, no haya conexión o el formato no sea compatible.
                    </Text>
                    {error?.message ? <Text style={estilos.detalle}>Detalle: {error.message}</Text> : null}
                    <Boton texto="Reintentar" onPress={reintentar} />
                </View>
            )}

            {/* Controles propios */}
            <View style={estilos.fila}>
                <View style={estilos.flex}>
                    <Boton texto="−10 s" onPress={() => reproductor.seekBy(-10)} desactivado={!listo} />
                </View>
                <View style={estilos.flex}>
                    <Boton texto={isPlaying ? 'Pausa' : 'Reproducir'} onPress={reproducirOPausar} desactivado={!listo} />
                </View>
                <View style={estilos.flex}>
                    <Boton texto="+10 s" onPress={() => reproductor.seekBy(10)} desactivado={!listo} />
                </View>
            </View>

            <Boton texto="Volver al menú" secundario onPress={onVolver} />
        </ScrollView>
    );
}

const estilos = StyleSheet.create({
    contenedor: { padding: 24, paddingTop: 60, backgroundColor: colores.fondo, flexGrow: 1 },
    titulo: { fontSize: 24, fontWeight: 'bold', color: colores.texto, marginBottom: 12 },
    negrita: { fontWeight: 'bold' },
    video: { width: '100%', aspectRatio: 16 / 9, backgroundColor: 'black', borderRadius: 8, marginVertical: 12 },
    tarjeta: { backgroundColor: colores.tarjeta, borderRadius: 12, padding: 12, marginBottom: 8 },
    fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    flex: { flex: 1 },
    opcion: { borderWidth: 1, borderColor: colores.principal, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12 },
    opcionActiva: { backgroundColor: colores.principal },
    textoActivo: { color: colores.textoBoton, fontWeight: 'bold' },
    textoOpcion: { color: colores.principalOscuro },
    cajaError: { backgroundColor: colores.errorFondo, borderRadius: 12, padding: 12, marginVertical: 8 },
    textoError: { color: colores.errorTexto, marginBottom: 4 },
    detalle: { color: colores.errorTexto, fontSize: 12, marginBottom: 6 },
});