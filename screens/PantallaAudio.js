// F3 · Audio: grabar notas de voz, guardarlas en una lista y reproducirlas.
// Muestra el estado de la grabación (tiempo) y de la reproducción.
import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Linking } from 'react-native';
import {
    useAudioRecorder,
    useAudioRecorderState,
    useAudioPlayer,
    useAudioPlayerStatus,
    RecordingPresets,
    requestRecordingPermissionsAsync,
    setAudioModeAsync,
} from 'expo-audio';
import Boton from '../components/Boton';
import colores from '../theme/colores';

// Pasa segundos a formato m:ss (ej: 75 → "1:15")
function formatoTiempo(segundos) {
    const s = Math.floor(segundos || 0);
    const min = Math.floor(s / 60);
    const seg = s % 60;
    return min + ':' + (seg < 10 ? '0' + seg : seg);
}

export default function PantallaAudio({ onVolver }) {
    // ---------- Grabadora ----------
    const grabadora = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
    const estadoGrabadora = useAudioRecorderState(grabadora); // isRecording, durationMillis

    // ---------- Reproductor (uno solo para todas las notas) ----------
    const reproductor = useAudioPlayer(null); // empieza sin audio
    const estadoReproductor = useAudioPlayerStatus(reproductor); // playing, currentTime, duration...

    // ---------- Estados de la pantalla ----------
    const [permiso, setPermiso] = useState(null); // null = comprobando, true / false
    const [puedePreguntar, setPuedePreguntar] = useState(true);
    const [notas, setNotas] = useState([]); // lista de notas grabadas
    const [notaActual, setNotaActual] = useState(null); // id de la nota cargada en el reproductor
    const [error, setError] = useState(null);

    // Al abrir la pantalla, pedimos permiso del micrófono
    useEffect(() => {
        pedirPermiso();
    }, []);

    async function pedirPermiso() {
        setError(null);
        const respuesta = await requestRecordingPermissionsAsync();
        setPermiso(respuesta.granted);
        setPuedePreguntar(respuesta.canAskAgain);
    }

    // ---------- Grabar ----------
    async function iniciarGrabacion() {
        // Si ya está grabando, no hacemos nada (evita pulsar dos veces)
        if (estadoGrabadora.isRecording) return;

        setError(null);
        try {
            reproductor.pause(); // por si estaba sonando una nota
            await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
            await grabadora.prepareToRecordAsync();
            grabadora.record();
        } catch (e) {
            setError({ mensaje: 'No se puede grabar: ' + e.message, reintentar: iniciarGrabacion });
        }
    }

    async function detenerGrabacion() {
        try {
            // Guardamos la duración ANTES de parar (al parar vuelve a 0)
            const duracion = estadoGrabadora.durationMillis / 1000;
            await grabadora.stop();
            // Volvemos al modo normal para que el audio salga por el altavoz
            await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });

            const nueva = {
                id: Date.now(), // número único para identificar la nota
                nombre: 'Nota ' + (notas.length + 1),
                uri: grabadora.uri,
                duracion: duracion,
            };
            setNotas([...notas, nueva]);
        } catch (e) {
            setError({ mensaje: 'No se ha podido guardar la grabación: ' + e.message, reintentar: detenerGrabacion });
        }
    }

    // ---------- Reproducir / Pausa ----------
    function reproducirOPausar(nota) {
        setError(null);
        try {
            // a) Es otra nota: la cargamos en el reproductor y suena
            if (notaActual !== nota.id) {
                reproductor.replace({ uri: nota.uri });
                setNotaActual(nota.id);
                reproductor.play();
                return;
            }
            // b) Es la misma y está sonando: pausa
            if (estadoReproductor.playing) {
                reproductor.pause();
                return;
            }
            // c) Es la misma y está parada: si había terminado, volvemos al inicio
            if (estadoReproductor.didJustFinish || estadoReproductor.currentTime >= estadoReproductor.duration) {
                reproductor.seekTo(0); // el reproductor no vuelve al inicio solo
            }
            reproductor.play();
        } catch (e) {
            setError({ mensaje: 'No se puede reproducir: ' + e.message, reintentar: () => reproducirOPausar(nota) });
        }
    }

    // ---------- Borrar ----------
    function borrarNota(nota) {
        if (notaActual === nota.id) {
            reproductor.pause();
            setNotaActual(null);
        }
        // filter devuelve una lista nueva sin la nota borrada
        setNotas(notas.filter((n) => n.id !== nota.id));
    }

    const grabando = estadoGrabadora.isRecording;

    // ---------- Lo que se ve en pantalla ----------
    return (
        <ScrollView contentContainerStyle={estilos.contenedor}>
            <Text style={estilos.titulo}>Notas de voz</Text>

            {/* Sin permiso: explicamos por qué no se puede grabar */}
            {permiso === false && (
                <View style={estilos.cajaError}>
                    <Text style={estilos.textoError}>Sin permiso del micrófono no se puede grabar.</Text>
                    {puedePreguntar ? (
                        <Boton texto="Volver a pedir permiso" onPress={pedirPermiso} />
                    ) : (
                        <Boton texto="Abrir Ajustes" secundario onPress={() => Linking.openSettings()} />
                    )}
                </View>
            )}

            {/* Panel de grabación */}
            <View style={estilos.tarjeta}>
                <Text style={estilos.estado}>
                    {grabando ? '🔴 Grabando…' : 'Preparado para grabar'}
                </Text>
                <Text style={estilos.contador}>{formatoTiempo(estadoGrabadora.durationMillis / 1000)}</Text>

                {grabando ? (
                    <Boton texto="Detener" onPress={detenerGrabacion} />
                ) : (
                    <Boton texto="Grabar" onPress={iniciarGrabacion} desactivado={!permiso} />
                )}
            </View>

            {error && (
                <View style={estilos.cajaError}>
                    <Text style={estilos.textoError}>{error.mensaje}</Text>
                    <Boton texto="Reintentar" onPress={error.reintentar} />
                </View>
            )}

            {/* Lista de notas */}
            <Text style={estilos.subtitulo}>Mis notas ({notas.length})</Text>
            {notas.length === 0 && <Text style={estilos.vacio}>Todavía no hay notas grabadas</Text>}

            {notas.map((nota) => {
                const esActual = notaActual === nota.id;
                const sonando = esActual && estadoReproductor.playing;
                return (
                    <View key={nota.id} style={[estilos.nota, esActual && estilos.notaActual]}>
                        <Text style={estilos.negrita}>{nota.nombre}</Text>
                        <Text>
                            {esActual
                                ? formatoTiempo(estadoReproductor.currentTime) + ' / ' + formatoTiempo(nota.duracion)
                                : 'Duración: ' + formatoTiempo(nota.duracion)}
                            {sonando ? '  ▶ sonando' : ''}
                        </Text>
                        <View style={estilos.fila}>
                            <View style={estilos.flex}>
                                <Boton texto={sonando ? 'Pausa' : 'Reproducir'} onPress={() => reproducirOPausar(nota)} desactivado={grabando} />
                            </View>
                            <View style={estilos.flex}>
                                <Boton texto="Borrar" secundario onPress={() => borrarNota(nota)} desactivado={grabando} />
                            </View>
                        </View>
                    </View>
                );
            })}

            <Boton texto="Volver al menú" secundario onPress={onVolver} desactivado={grabando} />
        </ScrollView>
    );
}

const estilos = StyleSheet.create({
    contenedor: { padding: 24, paddingTop: 60, backgroundColor: colores.fondo, flexGrow: 1 },
    titulo: { fontSize: 24, fontWeight: 'bold', color: colores.texto, marginBottom: 12 },
    subtitulo: { fontSize: 16, fontWeight: 'bold', marginTop: 16, marginBottom: 6 },
    negrita: { fontWeight: 'bold' },
    tarjeta: { backgroundColor: colores.tarjeta, borderRadius: 12, padding: 16, marginVertical: 12, alignItems: 'stretch' },
    estado: { textAlign: 'center', fontSize: 16 },
    contador: { textAlign: 'center', fontSize: 40, fontWeight: 'bold', marginVertical: 8 },
    vacio: { textAlign: 'center', color: colores.textoSuave, marginVertical: 16 },
    nota: { backgroundColor: colores.tarjeta, borderRadius: 12, padding: 12, marginVertical: 4 },
    notaActual: { borderWidth: 2, borderColor: colores.principal },
    fila: { flexDirection: 'row', gap: 8 },
    flex: { flex: 1 },
    cajaError: { backgroundColor: colores.errorFondo, borderRadius: 12, padding: 12, marginVertical: 12 },
    textoError: { color: colores.errorTexto, marginBottom: 6 },
});
