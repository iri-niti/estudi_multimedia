// F5 · Animaciones: dos animaciones con inicio, final y limpieza.
//   1) Entrada: aparece con fundido, sube y gira (usa interpolación).
//   2) Latido: crece y encoge en bucle hasta que se detiene.
import { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, Easing } from 'react-native';
import Boton from '../components/Boton';
import colores from '../theme/colores';

export default function PantallaAnimaciones({ onVolver }) {
    // Animated.Value es "el número que cambia con el tiempo".
    // useRef hace que el valor se conserve aunque la pantalla se vuelva a pintar.
    const progreso = useRef(new Animated.Value(0)).current; // de 0 a 1
    const escala = useRef(new Animated.Value(1)).current; // tamaño del corazón
    const bucle = useRef(null); // aquí guardamos la animación en bucle para poder pararla

    const [estadoEntrada, setEstadoEntrada] = useState('Sin iniciar');
    const [latiendo, setLatiendo] = useState(false);

    // ---------- Animación 1: Entrada ----------
    function iniciarEntrada() {
        progreso.setValue(0); // volvemos al principio
        setEstadoEntrada('En marcha…');

        Animated.timing(progreso, {
            toValue: 1,
            duration: 1500, // milisegundos
            easing: Easing.out(Easing.cubic), // empieza rápido y frena al final
            useNativeDriver: true,
        }).start(({ finished }) => {
            // start(callback) avisa cuando termina
            // finished = true si ha llegado al final, false si la hemos parado
            const texto = finished ? 'Finalizada' : 'Interrumpida';
            setEstadoEntrada(texto);
            console.log('Animación de entrada:', texto);
        });
    }

    function detenerEntrada() {
        progreso.stopAnimation(); // hace que finished sea false
    }

    // Interpolación: a partir de UN valor (progreso 0 → 1) calculamos varias propiedades
    const desplazamientoY = progreso.interpolate({ inputRange: [0, 1], outputRange: [80, 0] });
    const giro = progreso.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] });

    // ---------- Animación 2: Latido en bucle ----------
    function iniciarLatido() {
        if (bucle.current) return; // si ya late, no creamos otro bucle

        bucle.current = Animated.loop(
            Animated.sequence([
                Animated.timing(escala, { toValue: 1.3, duration: 400, useNativeDriver: true }),
                Animated.timing(escala, { toValue: 1, duration: 400, useNativeDriver: true }),
            ])
        );
        bucle.current.start(() => console.log('Latido detenido'));
        setLatiendo(true);
    }

    function detenerLatido() {
        if (bucle.current) {
            bucle.current.stop();
            bucle.current = null;
        }
        escala.setValue(1); // lo dejamos en su tamaño normal
        setLatiendo(false);
    }

    // ---------- Limpieza ----------
    // La función que devuelve useEffect se ejecuta al SALIR de la pantalla.
    // Así no se quedan animaciones funcionando "en segundo plano".
    useEffect(() => {
        return () => {
            progreso.stopAnimation();
            if (bucle.current) bucle.current.stop();
            console.log('Pantalla Animaciones cerrada: animaciones limpiadas');
        };
    }, []);

    // ---------- Lo que se ve en pantalla ----------
    return (
        <ScrollView contentContainerStyle={estilos.contenedor}>
            <Text style={estilos.titulo}>Animaciones</Text>

            {/* Animación 1 */}
            <View style={estilos.tarjeta}>
                <Text style={estilos.subtitulo}>1. Entrada</Text>
                <View style={estilos.escenario}>
                    <Animated.View
                        style={[
                            estilos.caja,
                            { opacity: progreso, transform: [{ translateY: desplazamientoY }, { rotate: giro }] },
                        ]}
                    >
                        <Text style={estilos.textoCaja}>¡Hola!</Text>
                    </Animated.View>
                </View>
                <Text style={estilos.estado}>Estado: {estadoEntrada}</Text>
                <View style={estilos.fila}>
                    <View style={estilos.flex}>
                        <Boton texto="Iniciar" onPress={iniciarEntrada} />
                    </View>
                    <View style={estilos.flex}>
                        <Boton texto="Detener" secundario onPress={detenerEntrada} />
                    </View>
                </View>
            </View>

            {/* Animación 2 */}
            <View style={estilos.tarjeta}>
                <Text style={estilos.subtitulo}>2. Latido</Text>
                <View style={estilos.escenario}>
                    <Animated.Text style={[estilos.corazon, { transform: [{ scale: escala }] }]}>❤️</Animated.Text>
                </View>
                <Text style={estilos.estado}>Estado: {latiendo ? 'Latiendo…' : 'Parado'}</Text>
                <View style={estilos.fila}>
                    <View style={estilos.flex}>
                        <Boton texto="Iniciar" onPress={iniciarLatido} desactivado={latiendo} />
                    </View>
                    <View style={estilos.flex}>
                        <Boton texto="Detener" secundario onPress={detenerLatido} desactivado={!latiendo} />
                    </View>
                </View>
            </View>

            <Boton texto="Volver al menú" secundario onPress={onVolver} />
        </ScrollView>
    );
}

const estilos = StyleSheet.create({
    contenedor: { padding: 24, paddingTop: 60, backgroundColor: colores.fondo, flexGrow: 1 },
    titulo: { fontSize: 24, fontWeight: 'bold', color: colores.texto, marginBottom: 12 },
    subtitulo: { fontSize: 16, fontWeight: 'bold' },
    tarjeta: { backgroundColor: colores.tarjeta, borderRadius: 12, padding: 16, marginVertical: 8 },
    escenario: { height: 150, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    caja: { width: 100, height: 100, borderRadius: 16, backgroundColor: colores.principal, alignItems: 'center', justifyContent: 'center' },
    textoCaja: { color: colores.textoBoton, fontSize: 20, fontWeight: 'bold' },
    corazon: { fontSize: 60 },
    estado: { textAlign: 'center', marginBottom: 6 },
    fila: { flexDirection: 'row', gap: 8 },
    flex: { flex: 1 },
});
