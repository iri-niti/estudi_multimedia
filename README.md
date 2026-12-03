FUNCIONALIDADES:

F1.- IMÁGENES (CA c, d)


| CASO | Qué debe pasar |
|--------|------|
| Elegir imagen de la galería	| Se ve la imagen y su ficha |
| Hacer una foto |	Se ve la foto y su ficha
| Cerrar la galería sin elegir |	«Ninguna imagen seleccionada» |
| Denegar el permiso de cámara | Mensaje rojo + botón Reintentar |
| Denegar dos veces (Android) | Aparece «Abrir Ajustes» |

F2.- PROCESO (CA c, d)
Redimensionar, retallar i convertir imatges a JPEG, PNG i WebP. Mostrar les dimensions i la mida dels fitxers resultants.
| Formato	| Calidad	| Resolución	| KB |
|---------------|-------------|-------------------|-----|
| Original	| -	| 4000 × 3000	| …|
| JPEG	| 0.8 | 800 × 600	 |…|
| JPEG	| 0.4	| 800 × 600	| … |
| PNG	| -	| 800 × 600	| … |
| WebP	| 0.8	| 800 × 600 |	… |


F3 · Àudio (CA b, e, g)
Gravar notes de veu, mantenir-ne una llista i reproduir-les. Mostrar l'estat de gravació i reproducció.

| CASO | Qué debe pasar |
|--------|------|
| Grabar 5 s y detener	| Aparece «Nota 1» con duración 0:05 |
| Reproducir la nota |	Suena y el tiempo avanza (0:02 / 0:05) |
| Pausa y seguir |	Continúa donde se quedó |
| Reproducir otra vez al acabar | Empieza desde el principio |
| Grabar 3 notas y reproducir la 2.ª | Suena la 2.ª y se marca con borde |
| Borrar una nota mientras suena | Se para y desaparece |
| Denegar el permiso del micrófono | Grabar desactivado + mensaje |


F4 · Vídeo  (CA e, g)
Reproduir vídeo local, remot i HLS. Incorporar controls propis i gestionar errors de reproducció.

Fuente del video: https://www.pexels.com/es-es/buscar/videos/pulpo/

|Caso	| Qué debe pasar |
|--------|------|
| Fuente Local	| Se ve tu vídeo, estado «Listo» |
| Fuente Remoto MP4	| Pasa por «Cargando…» y luego se ve |
| Fuente HLS	| Se ve el vídeo por streaming |
| Fuente Roto	| Mensaje rojo + Reintentar |
| Modo avión + Remoto	| Error controlado; al quitar el modo avión, Reintentar funciona |
−10 s / +10 s	| El tiempo salta |


F5 · Animacions (CA f)
Implementar dues animacions amb inici, finalització i neteja dels recursos.
| Caso	|Qué debe pasar|
|--------|------|
|Iniciar entrada	|La caja sube, gira y aparece. Estado «Finalizada»|
|Detener a mitad	|Estado «Interrumpida»|
|Iniciar latido y volver al menú	|En la terminal sale el mensaje de limpieza|