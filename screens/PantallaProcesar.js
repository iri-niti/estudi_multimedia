// F2 · Procesar: redimensionar, recortar y convertir a JPEG, PNG y WebP.
// Muestra la resolución y el tamaño (KB) de cada resultado para poder compararlos.
import { useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, Pressable } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'; //Diapo redimensionar
import { File } from 'expo-file-system'; //Diapo redimensionar
import Boton from '../components/Boton';
import colores from '../theme/colores';

// Devuelve el tamaño de un archivo en KB (o null si no existe) //Diapo redimensionar
function tamanoEnKB(uri) {
    const archivo = new File(uri);
    return archivo.exists ? Math.round(archivo.size / 1024) : null;
}

// Un botón pequeño para elegir opciones (ancho, calidad, recortar)
function Opcion({ texto, activa, onPress }) {
    return (
        <Pressable onPress={onPress} style={[estilos.opcion, activa && estilos.opcionActiva]}>
            <Text style={activa ? estilos.textoActivo : null}>{texto}</Text>
        </Pressable>
    );
}

export default function PantallaProcesar({ onVolver }) {
    const [original, setOriginal] = useState(null); // imagen de partida
    const [resultados, setResultados] = useState([]); // lista de imágenes procesadas
    const [procesando, setProcesando] = useState(false); // para desactivar botones
    const [error, setError] = useState(null);

    // Opciones que elige el usuario
    const [ancho, setAncho] = useState(800); // null = mantener el ancho original
    const [calidad, setCalidad] = useState(0.8);
    const [recortar, setRecortar] = useState(false);

    // ---------- 1. Elegir la imagen original ----------
    async function elegirImagen() {
        setError(null);
        try {
            const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
            if (!resultado.canceled) {
                const img = resultado.assets[0];
                // Guardamos también su tamaño en KB para compararlo después
                setOriginal({ ...img, kb: tamanoEnKB(img.uri) });
                setResultados([]);
            }
        } catch (e) {
            setError({ mensaje: 'No se ha podido abrir la galería: ' + e.message, reintentar: elegirImagen });
        }
    }

    // ---------- 2. Procesar la imagen en el formato elegido ---------- //Diapo redimensionar
    async function procesar(formato) {
        // Validación: sin imagen no se puede procesar
        if (!original) {
            setError({ mensaje: 'Primero elige una imagen.', reintentar: elegirImagen });
            return;
        }

        setError(null);
        setProcesando(true);

        try {
            // Creamos la "cadena" de transformaciones
            const contexto = ImageManipulator.manipulate(original.uri); //Diapo redimensionar

            // a) Recortar un cuadrado centrado (se hace primero, con las medidas originales)
            if (recortar) {
                const lado = Math.min(original.width, original.height);
                contexto.crop({
                    originX: (original.width - lado) / 2,
                    originY: (original.height - lado) / 2,
                    width: lado,
                    height: lado,
                });
            }

            // b) Redimensionar. Validamos que no agrandemos la imagen (perdería calidad).
            if (ancho && ancho < original.width) {
                contexto.resize({ width: ancho }); // el alto se calcula solo
            }

            // c) Generar la imagen y guardarla en el formato elegido
            const imagen = await contexto.renderAsync();
            const guardada = await imagen.saveAsync({ format: formato, compress: calidad });

            // d) Añadimos el resultado al principio de la lista
            const nuevo = {
                uri: guardada.uri,
                width: guardada.width,
                height: guardada.height,
                kb: tamanoEnKB(guardada.uri),
                formato: formato,
                calidad: formato === SaveFormat.PNG ? '-' : calidad, // PNG no usa calidad
                recortada: recortar,
            };
            setResultados([nuevo, ...resultados]);
        } catch (e) {
            // Por ejemplo: un formato que el dispositivo no admite
            setError({ mensaje: 'No se ha podido procesar en ' + formato + ': ' + e.message, reintentar: () => procesar(formato) });
        } finally {
            // finally se ejecuta siempre, haya error o no
            setProcesando(false);
        }
    }

    // ---------- Lo que se ve en pantalla ----------
    return (
        <ScrollView contentContainerStyle={estilos.contenedor}>
            <Text style={estilos.titulo}>Procesar imágenes</Text>

            <Boton texto="Elegir imagen" onPress={elegirImagen} desactivado={procesando} />

            {original ? (
                <View style={estilos.tarjeta}>
                    <Image source={{ uri: original.uri }} style={estilos.imagen} resizeMode="contain" />
                    <Text style={estilos.negrita}>Original</Text>
                    <Text>{original.width} × {original.height} px · {original.kb ?? '?'} KB</Text>
                </View>
            ) : (
                <Text style={estilos.vacio}>Ninguna imagen seleccionada</Text>
            )}

            {/* Opciones */}
            <Text style={estilos.subtitulo}>Ancho</Text>
            <View style={estilos.fila}>
                <Opcion texto="Original" activa={ancho === null} onPress={() => setAncho(null)} />
                <Opcion texto="1600" activa={ancho === 1600} onPress={() => setAncho(1600)} />
                <Opcion texto="800" activa={ancho === 800} onPress={() => setAncho(800)} />
                <Opcion texto="400" activa={ancho === 400} onPress={() => setAncho(400)} />
            </View>

            <Text style={estilos.subtitulo}>Calidad (JPEG y WebP)</Text>
            <View style={estilos.fila}>
                <Opcion texto="0.8" activa={calidad === 0.8} onPress={() => setCalidad(0.8)} />
                <Opcion texto="0.4" activa={calidad === 0.4} onPress={() => setCalidad(0.4)} />
            </View>

            <View style={estilos.fila}>
                <Opcion texto={recortar ? '✓ Recortar cuadrado' : 'Recortar cuadrado'} activa={recortar} onPress={() => setRecortar(!recortar)} />
            </View>

            {/* Botones de conversión */}
            <Text style={estilos.subtitulo}>Convertir a…</Text>
            <Boton texto="JPEG" onPress={() => procesar(SaveFormat.JPEG)} desactivado={procesando} />
            <Boton texto="PNG" onPress={() => procesar(SaveFormat.PNG)} desactivado={procesando} />
            <Boton texto="WebP" onPress={() => procesar(SaveFormat.WEBP)} desactivado={procesando} />

            {procesando && <Text style={estilos.vacio}>Procesando…</Text>}

            {error && (
                <View style={estilos.cajaError}>
                    <Text style={estilos.textoError}>{error.mensaje}</Text>
                    <Boton texto="Reintentar" onPress={error.reintentar} />
                </View>
            )}

            {/* Lista de resultados */}
            {resultados.length > 0 && (
                <>
                    <Text style={estilos.subtitulo}>Resultados</Text>
                    {resultados.map((r) => (
                        <View key={r.uri} style={estilos.resultado}>
                            <Image source={{ uri: r.uri }} style={estilos.miniatura} />
                            <View>
                                <Text style={estilos.negrita}>{r.formato.toUpperCase()} · calidad {r.calidad}</Text>
                                <Text>{r.width} × {r.height} px{r.recortada ? ' · recortada' : ''}</Text>
                                <Text>{r.kb ?? '?'} KB</Text>
                            </View>
                        </View>
                    ))}
                    <Boton texto="Borrar resultados" secundario onPress={() => setResultados([])} />
                </>
            )}

            <Boton texto="Volver al menú" secundario onPress={onVolver} />
        </ScrollView>
    );
}

const estilos = StyleSheet.create({
    contenedor: { padding: 24, paddingTop: 60, backgroundColor: colores.fondo, flexGrow: 1 },
    titulo: { fontSize: 24, fontWeight: 'bold', color: colores.texto, marginBottom: 12 },
    subtitulo: { fontSize: 16, fontWeight: 'bold', marginTop: 16, marginBottom: 6 },
    negrita: { fontWeight: 'bold', marginTop: 6 },
    tarjeta: { backgroundColor: colores.tarjeta, borderRadius: 12, padding: 16, marginVertical: 12 },
    imagen: { width: '100%', height: 200 },
    vacio: { textAlign: 'center', color: colores.textoSuave, marginVertical: 16 },
    fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    opcion: { borderWidth: 1, borderColor: colores.principal, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 14 },
    opcionActiva: { backgroundColor: colores.principal },
    textoActivo: { color: colores.textoBoton, fontWeight: 'bold' },
    textoOpcion: { color: colores.principalOscuro },
    resultado: { flexDirection: 'row', gap: 12, backgroundColor: colores.tarjeta, borderRadius: 12, padding: 10, marginVertical: 4, alignItems: 'center' },
    miniatura: { width: 60, height: 60, borderRadius: 6 },
    cajaError: { backgroundColor: colores.errorFondo, borderRadius: 12, padding: 12, marginVertical: 12 },
    textoError: { color: colores.errorTexto, marginBottom: 6 },
});
