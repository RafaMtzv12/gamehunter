# GameHunter 🎮

**GameHunter** es una app Android para cazar ofertas de juegos de PC. Muestra los descuentos de muchas tiendas digitales (Steam, GOG, Humble y otras) con el precio en dólares y su equivalente aproximado en pesos mexicanos. Además, en una tienda física puedes tomar una foto de la portada de un juego, identificarlo y ver al instante una tabla con su precio en todas las tiendas digitales para saber si te conviene más comprarlo físico o digital.

Proyecto final de la materia **Desarrollo Móvil**, Facultad de Sistemas, UAdeC.
Autor: **Rafael de Jesús Martínez Vélez** ([@RafaMtzv12](https://github.com/RafaMtzv12)).

## Problema que resuelve

Los precios de los juegos de PC cambian todos los días y están repartidos en muchas tiendas, casi siempre en dólares. Cuando ves un juego en una tienda física no es fácil saber si ese precio es bueno. GameHunter junta las ofertas en un solo lugar, las convierte a pesos y te deja comparar contra el precio físico en segundos.

## Video demo

▶️ [Ver el video demo (2 a 3 minutos)](https://youtu.be/bo2LdS2K534)

## Descargar el APK

📦 Descarga el instalable desde [Releases](https://github.com/RafaMtzv12/gamehunter/releases/latest) (archivo `.apk`). En el teléfono Android hay que permitir "Instalar apps desconocidas" para el navegador o el administrador de archivos.

## Pantallas

| Ofertas | Detalle | Mis deseos |
|---|---|---|
| <img src="capturas/ofertas.jpg" width="220"> | <img src="capturas/detalle.jpg" width="220"> | <img src="capturas/deseos.jpg" width="220"> |

| Captura juego físico | Permiso de cámara negado | Ajustes (modo oscuro) |
|---|---|---|
| <img src="capturas/captura.jpg" width="220"> | <img src="capturas/permiso-negado.jpg" width="220"> | <img src="capturas/ajustes.jpg" width="220"> |

| Sin internet |
|---|
| <img src="capturas/sin-internet.jpg" width="220"> |

### Qué hace cada pantalla

- **Ofertas:** lista de ofertas de la API de CheapShark con imagen, tienda, precio con descuento, precio normal tachado, porcentaje de ahorro y precio aproximado en pesos. Tiene buscador por título, botón "Cargar 20 más", jalar para actualizar y filtro "Solo mi tienda favorita".
- **Detalle:** 8 datos de la oferta (tienda, precio normal, ahorro, calificación, Metacritic, Steam, lanzamiento y último cambio), mínimo histórico, las 5 tiendas más baratas, botón para agregar a Mis deseos y botón para abrir la oferta en la tienda.
- **Mis deseos:** juegos guardados en el teléfono, con acceso a su detalle, a su tabla de precios y opción para quitarlos (con confirmación).
- **Captura juego físico:** toma (o elige de la galería) una foto de la portada del juego; escribes parte del título, eliges la portada digital que coincide y aparece una tabla con el precio en todas las tiendas en US$ y MX$ (la más barata en verde) y el mínimo histórico. Si escribes el precio del juego físico, la app te dice cuál conviene y cuánto ahorras. Las capturas se guardan con su foto.
- **Ajustes:** tipo de cambio USD a MXN, tienda favorita, modo oscuro, resumen de los datos guardados y botón para borrarlos.

## Funciona sin internet y guarda tus datos

- Sin conexión la app **no se cierra**: muestra avisos con botón "Reintentar" y, si ya habías abierto la app antes, enseña **la última lista de ofertas guardada** indicando la fecha.
- Con **AsyncStorage** se guardan en el teléfono: lista de deseos, capturas (comparaciones), tipo de cambio, tienda favorita, tema claro u oscuro, la lista de tiendas y la última lista de ofertas. Todo se conserva al cerrar la app por completo.

## Permiso de cámara

- Antes de pedir el permiso, la app **explica para qué se usa**: solo para la foto de la portada; la foto se queda en el teléfono y no se sube a internet.
- Si el usuario **niega** el permiso, la app sigue funcionando sin foto (o con una imagen de la galería) y muestra un aviso.
- Si el permiso queda **bloqueado**, aparece un botón para abrir los ajustes del teléfono y activarlo.

## Tecnologías

- **React Native 0.88** con **Expo SDK 58** y JavaScript (React 19).
- **React Navigation 7:** pestañas inferiores (`bottom-tabs`) y navegación en pila (`native-stack`) para el Detalle.
- **API REST de [CheapShark](https://www.cheapshark.com/api)** (sin llave): `/deals`, `/games` y `/stores`, consumida con `fetch`, `async/await`, límite de 10 segundos y User-Agent propio.
- **@react-native-async-storage/async-storage** para los datos locales.
- **expo-image-picker** para la cámara y la galería con manejo de permisos.
- **Contexto de React** (`createContext`) para compartir los datos entre pantallas.
- **@expo/vector-icons** (Ionicons) y **react-native-safe-area-context**.
- **EAS Build** para generar el APK.

## Cómo ejecutarlo

Requisitos: [Node.js](https://nodejs.org) 20 o más reciente y la app **Expo Go** en un teléfono Android o iPhone.

```
git clone https://github.com/RafaMtzv12/gamehunter.git
cd gamehunter
npm install
npx expo start --tunnel
```

Escanea el código QR con Expo Go. (`--tunnel` sirve cuando la computadora y el teléfono no se ven en la misma red, por ejemplo desde WSL; si están en la misma red Wi-Fi basta `npx expo start`.)

Para generar el APK:

```
npx eas-cli@latest build -p android --profile preview
```

## Estructura del proyecto

```
App.js                    navegación: pestañas + Detalle en pila
src/api.js                peticiones a CheapShark y mensajes de error
src/almacen.js            guardar y leer datos con AsyncStorage
src/contexto.js           datos compartidos entre pantallas
src/tema.js               colores claro/oscuro y estilos
src/formato.js            formato de dinero (US$ y MX$) y fechas
src/componentes.js        botón, tarjeta de oferta, fila, chip
src/pantallas/            Ofertas, Detalle, Deseos, Captura, Ajustes
assets/                   ícono de la app
capturas/                 capturas de pantalla del README
bocetos/                  bocetos de la propuesta (Figma)
```

## Documentos del proyecto

- [PROPUESTA.md](PROPUESTA.md): propuesta original con bocetos.
- [AVANCE.md](AVANCE.md): qué funciona, decisiones técnicas y mejoras futuras.

Datos de ofertas proporcionados por [CheapShark](https://www.cheapshark.com). GameHunter no está afiliado a CheapShark ni a las tiendas.
