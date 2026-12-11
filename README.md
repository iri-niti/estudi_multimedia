# Estudi Multimèdia
RA03: Integració de continguts multimèdia
App móvil hecha con React Native + Expo SDK 58 (JavaScript) para la práctica final de la UT03

## 1. Qué hace la app
 
|Función | Pantalla | Funcionalidad | Criterios |
|---|---|---|---|
| F1 | Imágenes | Elegir de la galería o hacer una foto, con permisos y ficha de la imagen | b, e |
| F2 | Procesar | Redimensionar, recortar y convertir a JPEG, PNG y WebP mostrando resolución y KB | c, d |
| F3 | Audio | Grabar notas de voz, listarlas, reproducirlas y borrarlas, con estado | b, e, g |
| F4 | Vídeo | Reproducir vídeo local, remoto y HLS con controles propios y errores | e, g |
| F5 | Animaciones | Entrada con interpolación y latido en bucle, con inicio, fin y limpieza | f |

## 2. Entorno y librerías
 
- Expo SDK: ~58.1.1"
- Node.js: v24.21.0
- Probado con: **Expo Go** en Samsung S23 SM-S911B/DS, Android 17, versión One UI 9.0
 
| Librería | Versión | Para qué sirve |
|---|---|---|
| expo-image-picker | ~58.0.10 | Galería y cámara |
| expo-image-manipulator | ~58.0.16 | Redimensionar, recortar, convertir |
| expo-file-system | ~58.0.16 | Leer el tamaño de los archivos |
| expo-audio | ~58.0.12 | Grabar y reproducir audio |
| expo-video | ~58.0.14 | Reproducir vídeo |
| Animated (React Native) | incluida | Animaciones |

### Expo Go o development build (criterio a)
 
- **Expo Go** es una app ya hecha que trae los módulos de Expo incluidos. Se escanea el QR que se genera y la app se carga al momento, sin compilar. Es lo que he usado, porque todas las librerías de este proyecto vienen incluidas en Expo Go en el SDK 58.
- Una **development build** es la propia app compilada con su código nativo. Hace falta para poner textos de permiso propios en `app.json` o para grabar/reproducir en segundo plano.
- **Por qué he elegido cada entorno en las pruebas:** la cámara y el micrófono los he probado en mi Samsung S23, porque no tengo dispositivo iOS, y además el simulador de iOS no tiene cámara y el micrófono del emulador no es fiable.

## 3. Cómo ejecutar la aplicación
 
```bash
git clone https://github.com/iri-niti/estudi_multimedia.git
cd estudi_multimedia
npm install
npx expo start
```

Se escanea el código QR con la aplicación Expo Go instalada en el dispositivo móvil. 

## 4. Permisos y por qué se piden
 
| Permiso | Pantalla | Por qué |
|---|---|---|
| Cámara | Imágenes | Para hacer fotos |
| Galería (fotos) | Imágenes, Procesar | Para elegir imágenes guardadas |
| Micrófono | Audio | Para grabar notas de voz |
 
Si se deniega un permiso, la app **no se bloquea**: muestra un mensaje en pantalla con «Reintentar» y, si el «no» es definitivo, un botón «Abrir Ajustes».

## 5. Funcionalidades y sus tablas de pruebas

#### F1.- IMÁGENES (CA c, d)
Seleccionar imatges de la galeria i fer fotografies. Gestionar permisos i mostrar una fitxa amb les dades de la imatge.
| # | CASO | Resultado esperado | Resultado final |
|---|--------|------|---|
| 1 | Elegir imagen de la galería	| Se ve la imagen y su ficha | ✅|
| 2 | Hacer una foto |	Se ve la foto y su ficha | ✅|
| 3 | Cerrar la galería sin elegir |	«Ninguna imagen seleccionada» | ✅|
| 4 | Denegar el permiso de cámara | Mensaje rojo + botón Reintentar | ✅|
| 5 | Denegar dos veces (Android) | Aparece «Abrir Ajustes» | ✅|

#### F2.- PROCESO (CA c, d)
Redimensionar, retallar i convertir imatges a JPEG, PNG i WebP. Mostrar les dimensions i la mida dels fitxers resultants.
| # | Formato	| Calidad	| Resolución	| Resultado final |
|---|---------------|-------------|-------------------|-----|
| 6 | JPEG	| 0.8 | 800 × 600 | ✅|
| 7 | JPEG	| 0.4	| 800 × 600 | ✅|
| 8 | PNG	| -	| 800 × 600	| ✅|
| 9 | WebP	| 0.8	| 800 × 600 | ✅|


#### F3 · Àudio (CA b, e, g)
Gravar notes de veu, mantenir-ne una llista i reproduir-les. Mostrar l'estat de gravació i reproducció.

| # | CASO | Resultado esperado | Resultado final |
|---|--------|------|---|
| 10 | Grabar 5 s y detener	| Aparece «Nota 1» con duración 0:05 | ✅|
| 11 | Reproducir la nota |	Suena y el tiempo avanza (0:02 / 0:05) | ✅|
| 12 | Pausa y seguir |	Continúa donde se quedó | ✅|
| 13 | Reproducir otra vez al acabar | Empieza desde el principio | ✅|
| 14 | Grabar 3 notas y reproducir la 2.ª | Suena la 2.ª y se marca con borde | ✅|
| 15 | Borrar una nota mientras suena | Se para y desaparece | ✅|
| 16 | Denegar el permiso del micrófono | Grabar desactivado + mensaje | ✅|


#### F4 · Vídeo  (CA e, g)
Reproduir vídeo local, remot i HLS. Incorporar controls propis i gestionar errors de reproducció.

Fuente del video: https://www.pexels.com/es-es/buscar/videos/pulpo/

| # | Caso	| Qué debe pasar | Resultado final |
|--------|------|---|---|
| 17 | Fuente Local	| Se ve tu vídeo, estado «Listo» | ✅|
| 18 | Fuente Remoto MP4	| Pasa por «Cargando…» y luego se ve | ✅|
| 19 | Fuente HLS	| Se ve el vídeo por streaming | ✅|
| 20 | Fuente Roto	| Mensaje rojo + Reintentar | ✅|
| 21 | Modo avión + Remoto	| Error controlado; al quitar el modo avión, Reintentar funciona |✅|
| 22 | −10 s / +10 s	| El tiempo salta |✅|


#### F5 · Animacions (CA f)
Implementar dues animacions amb inici, finalització i neteja dels recursos.
| # | Caso	|Qué debe pasar| Resultado final |
|---|--------|------|---|
| 23 | Iniciar entrada	|La caja sube, gira y aparece. Estado «Finalizada»|✅|
| 24 | Detener a mitad	|Estado «Interrumpida»|✅|
| 25 | Iniciar latido y volver al menú	|En la terminal sale el mensaje de limpieza|✅|


## 6. Limitaciones conocidas
 
- Las notas de voz se guardan solo mientras la app está abierta: **al cerrarla, la lista se pierde**.
- Las imágenes procesadas se guardan en la memoria caché y el sistema puede borrarlas.
- Con Expo Go el audio y el vídeo solo funcionan **en primer plano**.
- Los vídeos remoto y HLS necesitan conexión a internet.
- La primera URL del vídeo remoto devolvía error 403 (acceso prohibido). La app mostró el error correctamente y se ha cambiado por otra fuente
 
## 7. Fuentes y licencias
 
| Recurso | Fuente | Licencia |
|---|---|---|
| `assets/video.mp4` | https://www.pexels.com/es-es/buscar/videos/pulpo/ | Licencia de Pexels |
| Vídeo remoto y HLS: *Big Buck Bunny* | Blender Foundation | CC BY 3.0 |
| Iconos de la plantilla de Expo | Expo | MIT |

## 8. Incidencias durante el desarrollo

El proyecto estaba en una carpeta de Dropbox y `npx expo start` daba error `EINVAL readlink` en node_modules. Se movió a una carpeta local sin sincronizar y se solucionó. El historial de Git no se ha visto afectado.