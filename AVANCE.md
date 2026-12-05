# Avance del proyecto: GameHunter

Última actualización: 5 de diciembre de 2026 (entrega final).

## Estado: terminado

- [x] Pantalla Ofertas con la API de CheapShark: lista, buscador, "Cargar 20 más", jalar para actualizar y precio aproximado en pesos (actividad 0007).
- [x] Pantalla Detalle: 8 datos, mínimo histórico y 5 tiendas más baratas.
- [x] Manejo de errores sin internet: mensajes, "Reintentar" y la app no se cierra.
- [x] Navegación con pestañas (Ofertas, Mis deseos, Captura, Ajustes) y Detalle en pila (sesión 7).
- [x] Captura juego físico: foto de la portada con la cámara o la galería, explicación del permiso, funciona si se niega y botón para abrir ajustes si queda bloqueado (sesión 7).
- [x] Identificar el juego buscando por título y eligiendo la portada digital; tabla de precios de todas las tiendas en US$ y MX$; comparación con el precio físico.
- [x] Mis deseos: agregar, quitar y ver precios, guardado con AsyncStorage.
- [x] Ajustes: tipo de cambio USD a MXN, tienda favorita, tema claro u oscuro y borrar datos, guardados con AsyncStorage.
- [x] Precio aproximado en pesos con el tipo de cambio guardado.
- [x] Última lista de ofertas guardada para mostrarla sin internet, indicando la fecha.
- [x] Nombre e ícono propios (GameHunter, mira con un mando).
- [x] README completo con capturas, tecnologías, cómo ejecutarlo y video.
- [x] APK de prueba generado con EAS Build y publicado en Releases.
- [x] Video demo de 2 a 3 minutos.

## Pruebas de la lista de revisión

- [x] La app abre sin errores en un teléfono limpio (APK instalado desde cero).
- [x] Funciona sin internet sin cerrarse y muestra mensaje.
- [x] Los datos locales se conservan al reabrir (quitando la app de recientes).
- [x] El permiso de la cámara se pide, se explica y se maneja si se niega o se bloquea.
- [x] Nombre e ícono propios.
- [x] README con capturas y video enlazado.

## Decisiones técnicas

- El reconocimiento automático de la portada se dejó semiautomático: CheapShark solo busca por texto, el OCR en el teléfono no funciona en Expo Go y un servicio de IA en la nube necesitaría una llave dentro del APK, lo cual no es seguro.
- Las peticiones piden datos frescos (sin caché) y la última lista se guarda a propósito con AsyncStorage para el modo sin internet.
- El código se separó en archivos (api, almacen, contexto, tema, formato, componentes y una carpeta de pantallas) para que fuera más fácil de mantener.

## Mejoras futuras

- Reconocer la portada automáticamente (OCR del título o IA de imágenes con un servidor propio).
- Avisos cuando un juego de Mis deseos baje de precio.
- Actualizar de un toque los precios de toda la lista de deseos.
- Tipo de cambio automático desde una API de divisas.
- Copiar las fotos a una carpeta permanente de la app y versión para iPhone.
