// F1 · Imágenes: elegir de la galería, hacer una foto y mostrar su ficha.
import { useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Boton from '../components/Boton';
import colores from '../theme/colores';

export default function PantallaImagenes({ onVolver }) {
    // La imagen elegida (o null si no hay ninguna):
    const [imagen, setImagen] = useState(null);
    // Si algo falla, guardamos aquí el mensaje y qué hacer para reintentar:
    const [error, setError] = useState(null);

    // ---------- 1. Elegir de la galería ----------
    async function elegirDeGaleria() {
        setError(null);

        // Pedimos permiso. Si dice que no, avisamos y salimos.
        const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permiso.granted) {
            setError({
                mensaje: 'No hay permiso para acceder a la galería.',
                reintentar: elegirDeGaleria,
                // canAskAgain = false significa "no" definitivo: hay que ir a Ajustes
                irAjustes: !permiso.canAskAgain,
            });
            return;
        }

        try {
            const resultado = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                quality: 1,
            });
            // canceled = el usuario ha cerrado la galería sin elegir nada
            if (resultado.canceled) {
                setImagen(null);
            } else {
                setImagen(resultado.assets[0]);
            }
        } catch (e) {
            setError({ mensaje: 'No se ha podido abrir la galería: ' + e.message, reintentar: elegirDeGaleria });
        }
    }

    // ---------- 2. Hacer una foto ----------
    async function hacerFoto() {
        setError(null);

        const permiso = await ImagePicker.requestCameraPermissionsAsync();
        if (!permiso.granted) {
            setError({
                mensaje: 'No hay permiso para usar la cámara.',
                reintentar: hacerFoto,
                irAjustes: !permiso.canAskAgain,
            });
            return;
        }

        try {
            const resultado = await ImagePicker.launchCameraAsync({ quality: 0.8 });
            if (resultado.canceled) {
                setImagen(null);
            } else {
                setImagen(resultado.assets[0]);
            }
        } catch (e) {
            // Por ejemplo: un simulador sin cámara
            setError({ mensaje: 'Error de cámara: ' + e.message, reintentar: hacerFoto });
        }
    }

    // ---------- Pequeñas funciones de ayuda para la ficha ----------
    function megapixeles(img) {
        return ((img.width * img.height) / 1000000).toFixed(1); // 1 decimal
    }

    function tamanoKB(img) {
        // fileSize puede no venir, por eso lo comprobamos
        return img.fileSize ? Math.round(img.fileSize / 1024) + ' KB' : 'desconocido';
    }

    // ---------- Lo que se ve en pantalla ----------
    return (
        <ScrollView contentContainerStyle={estilos.contenedor}>
            <Text style={estilos.titulo}>Imágenes</Text>

            <Boton texto="Elegir de la galería" onPress={elegirDeGaleria} />
            <Boton texto="Hacer una foto" onPress={hacerFoto} />

            {/* Mensaje de error en pantalla, con botón para reintentar */}
            {error && (
                <View style={estilos.cajaError}>
                    <Text style={estilos.textoError}>{error.mensaje}</Text>
                    <Boton texto="Reintentar" onPress={error.reintentar} />
                    {error.irAjustes && <Boton texto="Abrir Ajustes" secundario onPress={() => Linking.openSettings()} />}
                </View>
            )}

            {/* Si hay imagen, la mostramos con su ficha. Si no, un aviso. */}
            {imagen ? (
                <View style={estilos.tarjeta}>
                    <Image source={{ uri: imagen.uri }} style={estilos.imagen} resizeMode="contain" />
                    <Text style={estilos.subtitulo}>Ficha de la imagen</Text>
                    <Text>Nombre: {imagen.fileName ?? 'sin nombre'}</Text>
                    <Text>Resolución: {imagen.width} × {imagen.height} px</Text>
                    <Text>Megapíxeles: {megapixeles(imagen)} Mpx</Text>
                    <Text>Tipo: {imagen.mimeType ?? 'desconocido'}</Text>
                    <Text>Tamaño: {tamanoKB(imagen)}</Text>
                </View>
            ) : (
                <Text style={estilos.vacio}>Ninguna imagen seleccionada</Text>
            )}

            <Boton texto="Volver al menú" secundario onPress={onVolver} />
        </ScrollView>
    );
}

const estilos = StyleSheet.create({
    contenedor: {
        padding: 24,
        paddingTop: 60,
        backgroundColor: colores.fondo,
        flexGrow: 1,
    },
    titulo: {
        color: colores.texto,
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    subtitulo: {
        fontSize: 18,
        fontWeight: 'bold',
        marginVertical: 8,
    },
    tarjeta: {
        backgroundColor: colores.tarjeta,
        borderRadius: 12,
        padding: 16,
        marginVertical: 12,
    },
    imagen: {
        width: '100%',
        height: 260,
    },
    vacio: {
        textAlign: 'center',
        color: colores.textoSuave,
        marginVertical: 24,
    },
    cajaError: {
        backgroundColor: colores.errorFondo,
        borderRadius: 12,
        padding: 12,
        marginVertical: 12,
    },
    textoError: {
        color: colores.errorTexto,
        marginBottom: 6,
    },
});