import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { API, mensajeDeError, pedirJSON } from '../api';
import { useDatos } from '../contexto';
import { Boton, Chip } from '../componentes';
import { dinero, enPesos, fechaDeUnix, fechaHora, leerNumero, pesos, porcentaje } from '../formato';

const EXPLICACION =
  'GameHunter usa la camara solo para tomar una foto de la portada del juego fisico que tienes enfrente. Asi puedes compararla con las portadas digitales y guardarla junto con sus precios. La foto se queda en tu telefono y no se sube a internet.';

function veredicto(digitalMXN, tiendaMXN) {
  const diferencia = tiendaMXN - digitalMXN;
  if (Math.abs(diferencia) < 0.01) {
    return { texto: 'Cuestan lo mismo', gana: 'empate' };
  }
  if (diferencia > 0) {
    return { texto: 'Conviene digital: ahorras ' + pesos(diferencia), gana: 'digital' };
  }
  return { texto: 'Conviene el juego fisico: ahorras ' + pesos(-diferencia), gana: 'fisico' };
}

function crearEstilosCaptura(c) {
  return StyleSheet.create({
    resultadoFila: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: c.suave,
    },
    resultadoImagen: { width: 80, height: 40, borderRadius: 4, backgroundColor: c.suave, marginRight: 10 },
    resultadoTitulo: { flex: 1, fontSize: 14, fontWeight: 'bold', color: c.texto },
    resultadoPrecio: { fontSize: 12, color: c.verde, fontWeight: 'bold', marginLeft: 6 },
    elegido: { flexDirection: 'row', alignItems: 'center' },
    elegidoImagen: { width: 120, height: 56, borderRadius: 6, backgroundColor: c.suave, marginRight: 10 },
    elegidoTitulo: { flex: 1, fontSize: 16, fontWeight: 'bold', color: c.texto },
    tablaFila: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 4,
      borderBottomWidth: 1,
      borderBottomColor: c.suave,
    },
    tablaMejor: { backgroundColor: c.verde + '22', borderRadius: 6 },
    tablaTienda: { flex: 1, flexDirection: 'row', alignItems: 'center' },
    tablaTiendaTexto: { fontSize: 13, color: c.texto, flexShrink: 1 },
    tablaCelda: { width: 70, fontSize: 13, color: c.texto, textAlign: 'right' },
    tablaChica: { width: 50, fontSize: 12, color: c.coral, textAlign: 'right', fontWeight: 'bold' },
    tablaEncabezado: { fontSize: 12, color: c.gris, fontWeight: 'bold' },
    cajaExito: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: c.verde,
      borderRadius: 10,
      padding: 10,
      marginBottom: 14,
    },
  });
}

export default function PantallaCaptura({ route }) {
  const { estilos, colores, ajustes, deseos, mapaTiendas, comparaciones, agregarComparacion, quitarComparacion } =
    useDatos();
  const ec = useMemo(() => crearEstilosCaptura(colores), [colores]);
  const desplazador = useRef(null);
  const peticion = useRef(0);

  const [foto, setFoto] = useState(null);
  const [permiso, setPermiso] = useState('desconocido');
  const [texto, setTexto] = useState('');
  const [resultados, setResultados] = useState([]);
  const [estadoBusqueda, setEstadoBusqueda] = useState('inicial');
  const [errorBusqueda, setErrorBusqueda] = useState('');
  const [juego, setJuego] = useState(null);
  const [precios, setPrecios] = useState(null);
  const [estadoPrecios, setEstadoPrecios] = useState('inicial');
  const [errorPrecios, setErrorPrecios] = useState('');
  const [precioTienda, setPrecioTienda] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [exito, setExito] = useState('');

  const cargarPrecios = useCallback(async (gameID) => {
    peticion.current = peticion.current + 1;
    const id = peticion.current;
    setEstadoPrecios('cargando');
    setErrorPrecios('');
    setPrecios(null);
    try {
      const datos = await pedirJSON(API + '/games?id=' + gameID);
      if (id !== peticion.current) {
        return;
      }
      setPrecios(datos);
      setEstadoPrecios('listo');
    } catch (e) {
      if (id !== peticion.current) {
        return;
      }
      setErrorPrecios(mensajeDeError(e));
      setEstadoPrecios('error');
    }
  }, []);

  const elegirJuego = useCallback(
    (elegido) => {
      Keyboard.dismiss();
      setJuego(elegido);
      setMensaje('');
      setExito('');
      cargarPrecios(elegido.gameID);
    },
    [cargarPrecios]
  );

  const solicitud = route.params ? route.params.solicitud : null;
  useEffect(() => {
    if (route.params && route.params.oferta) {
      const o = route.params.oferta;
      elegirJuego({ gameID: o.gameID, title: o.title, thumb: o.thumb });
    }
  }, [solicitud]);

  useEffect(() => {
    ImagePicker.getCameraPermissionsAsync()
      .then((r) => {
        if (r.granted) {
          setPermiso('concedido');
        } else if (!r.canAskAgain) {
          setPermiso('bloqueado');
        }
      })
      .catch(() => {});
  }, []);

  const abrirCamara = async () => {
    try {
      const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.5 });
      if (!r.canceled && r.assets && r.assets.length > 0) {
        setFoto(r.assets[0].uri);
        setExito('');
      }
    } catch (e) {
      setMensaje('No se pudo abrir la camara. Puedes seguir sin foto.');
    }
  };

  const pedirPermiso = async () => {
    try {
      const r = await ImagePicker.requestCameraPermissionsAsync();
      if (r.granted) {
        setPermiso('concedido');
        abrirCamara();
      } else {
        setPermiso(r.canAskAgain ? 'negado' : 'bloqueado');
      }
    } catch (e) {
      setPermiso('negado');
    }
  };

  const tomarFoto = async () => {
    Keyboard.dismiss();
    try {
      const actual = await ImagePicker.getCameraPermissionsAsync();
      if (actual.granted) {
        setPermiso('concedido');
        abrirCamara();
        return;
      }
      if (!actual.canAskAgain) {
        setPermiso('bloqueado');
        return;
      }
      Alert.alert('Permiso de camara', EXPLICACION, [
        { text: 'Ahora no', style: 'cancel', onPress: () => setPermiso('negado') },
        { text: 'Continuar', onPress: pedirPermiso },
      ]);
    } catch (e) {
      setMensaje('No se pudo revisar el permiso de la camara. Puedes seguir sin foto.');
    }
  };

  const elegirGaleria = async () => {
    Keyboard.dismiss();
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5 });
      if (!r.canceled && r.assets && r.assets.length > 0) {
        setFoto(r.assets[0].uri);
        setExito('');
      }
    } catch (e) {
      setMensaje('No se pudo abrir la galeria. Puedes seguir sin foto.');
    }
  };

  const buscar = async () => {
    Keyboard.dismiss();
    const limpio = texto.trim();
    if (limpio.length < 2) {
      setErrorBusqueda('Escribe al menos 2 letras del titulo que ves en la portada.');
      setEstadoBusqueda('aviso');
      return;
    }
    setEstadoBusqueda('cargando');
    setErrorBusqueda('');
    try {
      const datos = await pedirJSON(API + '/games?title=' + encodeURIComponent(limpio) + '&limit=10');
      setResultados(datos);
      setEstadoBusqueda('listo');
    } catch (e) {
      setErrorBusqueda(mensajeDeError(e));
      setEstadoBusqueda('error');
    }
  };

  const cambiarJuego = () => {
    peticion.current = peticion.current + 1;
    setJuego(null);
    setPrecios(null);
    setEstadoPrecios('inicial');
    setPrecioTienda('');
    setMensaje('');
  };

  const nuevaCaptura = () => {
    cambiarJuego();
    setFoto(null);
    setTexto('');
    setResultados([]);
    setEstadoBusqueda('inicial');
    setErrorBusqueda('');
    setExito('');
  };

  const nombreTienda = (storeID) => mapaTiendas[storeID] || 'Tienda #' + storeID;

  let filas = [];
  if (precios && Array.isArray(precios.deals)) {
    filas = precios.deals.slice().sort((a, b) => Number(a.price) - Number(b.price));
  }
  const mejor = filas.length > 0 ? filas[0] : null;
  const mejorMXN = mejor ? enPesos(mejor.price, ajustes.tipoCambio) : 0;
  const mxnTienda = leerNumero(precioTienda);
  const resultado = mejor && mxnTienda > 0 ? veredicto(mejorMXN, mxnTienda) : null;

  const guardarCaptura = () => {
    Keyboard.dismiss();
    if (!juego) {
      setMensaje('Primero identifica el juego.');
      return;
    }
    if (!mejor) {
      setMensaje('Espera a que carguen los precios o toca Reintentar.');
      return;
    }
    if (precioTienda.trim() !== '' && !(mxnTienda > 0)) {
      setMensaje('El precio del juego fisico debe ser un numero mayor que 0, o dejalo vacio.');
      return;
    }
    const titulo = juego.title;
    agregarComparacion({
      id: String(Date.now()),
      gameID: juego.gameID,
      titulo,
      thumb: juego.thumb,
      foto,
      mejorUSD: Number(mejor.price),
      mejorTienda: nombreTienda(mejor.storeID),
      tipoCambio: ajustes.tipoCambio,
      mejorMXN,
      precioTienda: mxnTienda > 0 ? mxnTienda : null,
      veredicto: resultado ? resultado.texto : '',
      fecha: Date.now(),
    });
    nuevaCaptura();
    setExito('Captura guardada: ' + titulo + '. La encuentras abajo, en Capturas guardadas.');
    if (desplazador.current) {
      desplazador.current.scrollTo({ y: 0, animated: true });
    }
  };

  const abrirGuardada = (c) => {
    if (!c.gameID) {
      return;
    }
    setFoto(c.foto || null);
    setPrecioTienda(c.precioTienda ? String(c.precioTienda) : '');
    elegirJuego({ gameID: c.gameID, title: c.titulo, thumb: c.thumb });
    if (desplazador.current) {
      desplazador.current.scrollTo({ y: 0, animated: true });
    }
  };

  const confirmarQuitar = (c) => {
    Alert.alert('Borrar captura', 'Quieres borrar la captura de "' + c.titulo + '"?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => quitarComparacion(c.id) },
    ]);
  };

  let avisoPermiso = null;
  if (permiso === 'negado') {
    avisoPermiso = (
      <View style={estilos.aviso}>
        <Ionicons name="camera-outline" size={18} color="#8A5A00" />
        <Text style={estilos.avisoTexto}>
          No diste permiso para usar la camara. Puedes seguir sin foto o elegir una imagen de la galeria. Si cambias de
          opinion, toca "Tomar foto" otra vez.
        </Text>
      </View>
    );
  } else if (permiso === 'bloqueado') {
    avisoPermiso = (
      <View>
        <View style={estilos.aviso}>
          <Ionicons name="lock-closed-outline" size={18} color="#8A5A00" />
          <Text style={estilos.avisoTexto}>
            El permiso de la camara esta bloqueado. Para tomar fotos, activalo en los ajustes del telefono. Mientras
            tanto puedes seguir sin foto o usar la galeria.
          </Text>
        </View>
        <Boton
          titulo="Abrir ajustes del telefono"
          icono="settings-outline"
          secundario
          onPress={() => Linking.openSettings()}
        />
        <View style={estilos.espacio} />
      </View>
    );
  }

  let seccionJuego = null;
  if (juego) {
    seccionJuego = (
      <View>
        <View style={ec.elegido}>
          {juego.thumb ? (
            <Image source={{ uri: juego.thumb }} style={ec.elegidoImagen} resizeMode="contain" />
          ) : null}
          <Text style={ec.elegidoTitulo}>{juego.title}</Text>
        </View>
        <Text style={estilos.textoSeccion}>Revisa que la portada digital coincida con tu foto.</Text>
        <Boton titulo="Cambiar juego" icono="swap-horizontal-outline" secundario onPress={cambiarJuego} />
      </View>
    );
  } else {
    let listaResultados = null;
    if (estadoBusqueda === 'cargando') {
      listaResultados = (
        <View style={estilos.pie}>
          <ActivityIndicator color={colores.morado} />
          <Text style={estilos.textoPie}>Buscando portadas...</Text>
        </View>
      );
    } else if (estadoBusqueda === 'error') {
      listaResultados = (
        <View style={estilos.pie}>
          <Text style={estilos.textoErrorPie}>{errorBusqueda}</Text>
          <Boton titulo="Reintentar" icono="refresh" onPress={buscar} />
        </View>
      );
    } else if (estadoBusqueda === 'aviso') {
      listaResultados = <Text style={estilos.textoError}>{errorBusqueda}</Text>;
    } else if (estadoBusqueda === 'listo' && resultados.length === 0) {
      listaResultados = (
        <Text style={estilos.textoSeccion}>No se encontro ningun juego con ese titulo. Prueba con otra palabra.</Text>
      );
    } else if (estadoBusqueda === 'listo') {
      listaResultados = (
        <View>
          <Text style={estilos.textoSeccion}>Toca la portada que coincide con tu foto:</Text>
          {resultados.map((r) => (
            <Pressable
              key={r.gameID}
              style={({ pressed }) => [ec.resultadoFila, pressed && { opacity: 0.6 }]}
              onPress={() => elegirJuego({ gameID: r.gameID, title: r.external, thumb: r.thumb })}
            >
              <Image source={{ uri: r.thumb }} style={ec.resultadoImagen} resizeMode="contain" />
              <Text style={ec.resultadoTitulo} numberOfLines={2}>
                {r.external}
              </Text>
              <Text style={ec.resultadoPrecio}>desde {dinero(r.cheapest)}</Text>
            </Pressable>
          ))}
        </View>
      );
    }
    seccionJuego = (
      <View>
        <Text style={estilos.textoSeccion}>Escribe parte del titulo que ves en la portada:</Text>
        <View style={estilos.filaCampo}>
          <TextInput
            style={[estilos.campo, { flex: 1, marginRight: 10 }]}
            value={texto}
            onChangeText={setTexto}
            onSubmitEditing={buscar}
            returnKeyType="search"
            placeholder="Ej. hollow"
            placeholderTextColor={colores.gris}
            autoCorrect={false}
          />
          <Boton titulo="Buscar" icono="search" onPress={buscar} />
        </View>
        {deseos.length > 0 ? (
          <View style={{ marginTop: 10 }}>
            <Text style={estilos.textoSeccion}>O elige uno de Mis deseos:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {deseos.map((d) => (
                <Chip
                  key={d.gameID}
                  icono="heart"
                  texto={d.title.length > 22 ? d.title.slice(0, 22) + '...' : d.title}
                  onPress={() => elegirJuego({ gameID: d.gameID, title: d.title, thumb: d.thumb })}
                />
              ))}
            </ScrollView>
          </View>
        ) : null}
        {listaResultados}
      </View>
    );
  }

  let seccionPrecios = null;
  if (juego) {
    let contenido = null;
    if (estadoPrecios === 'cargando') {
      contenido = (
        <View style={estilos.pie}>
          <ActivityIndicator color={colores.morado} />
          <Text style={estilos.textoPie}>Consultando precios en las tiendas...</Text>
        </View>
      );
    } else if (estadoPrecios === 'error') {
      contenido = (
        <View style={estilos.pie}>
          <Text style={estilos.textoErrorPie}>{errorPrecios}</Text>
          <Boton titulo="Reintentar" icono="refresh" onPress={() => cargarPrecios(juego.gameID)} />
        </View>
      );
    } else if (estadoPrecios === 'listo' && filas.length === 0) {
      contenido = <Text style={estilos.textoSeccion}>Este juego no tiene ofertas activas en este momento.</Text>;
    } else if (estadoPrecios === 'listo') {
      contenido = (
        <View>
          <View style={ec.tablaFila}>
            <View style={ec.tablaTienda}>
              <Text style={ec.tablaEncabezado}>Tienda</Text>
            </View>
            <Text style={[ec.tablaCelda, ec.tablaEncabezado]}>US$</Text>
            <Text style={[ec.tablaCelda, ec.tablaEncabezado]}>MX$</Text>
            <Text style={[ec.tablaChica, ec.tablaEncabezado]}>Ahorro</Text>
          </View>
          {filas.map((d, i) => (
            <Pressable
              key={d.dealID}
              style={({ pressed }) => [ec.tablaFila, i === 0 && ec.tablaMejor, pressed && { opacity: 0.6 }]}
              onPress={() => Linking.openURL('https://www.cheapshark.com/redirect?dealID=' + d.dealID)}
            >
              <View style={ec.tablaTienda}>
                {d.storeID === ajustes.tiendaFavorita ? (
                  <Ionicons name="star" size={12} color={colores.morado} style={{ marginRight: 4 }} />
                ) : null}
                <Text style={ec.tablaTiendaTexto} numberOfLines={1}>
                  {nombreTienda(d.storeID)}
                </Text>
              </View>
              <Text style={ec.tablaCelda}>{Number(d.price).toFixed(2)}</Text>
              <Text style={ec.tablaCelda}>{enPesos(d.price, ajustes.tipoCambio).toFixed(2)}</Text>
              <Text style={ec.tablaChica}>-{porcentaje(d.savings)}</Text>
            </Pressable>
          ))}
          <Text style={estilos.precioPesos}>
            La fila verde es la mas barata. Toca una fila para abrir esa tienda. 1 US$ = {pesos(ajustes.tipoCambio)}.
          </Text>
          {precios.cheapestPriceEver ? (
            <Text style={estilos.precioPesos}>
              Minimo historico: {dinero(precios.cheapestPriceEver.price)} ({fechaDeUnix(precios.cheapestPriceEver.date)})
            </Text>
          ) : null}
        </View>
      );
    }

    let cajaResultado = null;
    if (resultado) {
      const colorGana = resultado.gana === 'fisico' ? colores.coral : colores.verde;
      cajaResultado = (
        <View style={[estilos.resultado, { borderColor: colorGana }]}>
          <Text style={[estilos.resultadoTitulo, { color: colorGana }]}>{resultado.texto}</Text>
          <Text style={estilos.resultadoTexto}>
            Mejor digital: {dinero(mejor.price)} en {nombreTienda(mejor.storeID)} = {pesos(mejorMXN)}
          </Text>
          <Text style={estilos.resultadoTexto}>Juego fisico: {pesos(mxnTienda)}</Text>
        </View>
      );
    }

    seccionPrecios = (
      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>3. Precios de este juego</Text>
        {contenido}
        <Text style={estilos.etiquetaCampo}>Precio del juego fisico en la tienda (MX$, opcional)</Text>
        <TextInput
          style={estilos.campo}
          value={precioTienda}
          onChangeText={setPrecioTienda}
          placeholder="Ej. 499"
          placeholderTextColor={colores.gris}
          keyboardType="decimal-pad"
        />
        {cajaResultado}
        {mensaje ? <Text style={estilos.textoError}>{mensaje}</Text> : null}
        <View style={[estilos.espacio, { height: 12 }]} />
        <Boton titulo="Guardar captura" icono="save-outline" onPress={guardarCaptura} />
        <View style={estilos.espacio} />
        <Boton titulo="Nueva captura" icono="refresh" secundario onPress={nuevaCaptura} />
      </View>
    );
  }

  return (
    <ScrollView
      ref={desplazador}
      style={estilos.pantalla}
      contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
      keyboardShouldPersistTaps="handled"
    >
      {exito ? (
        <View style={ec.cajaExito}>
          <Ionicons name="checkmark-circle" size={20} color={colores.verde} />
          <Text style={[estilos.textoExito, { marginTop: 0, marginLeft: 8, flex: 1 }]}>{exito}</Text>
        </View>
      ) : null}

      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>1. Foto de la portada (opcional)</Text>
        <Text style={estilos.textoSeccion}>{EXPLICACION}</Text>
        {avisoPermiso}
        {foto ? (
          <Image source={{ uri: foto }} style={estilos.foto} resizeMode="cover" />
        ) : (
          <View style={estilos.sinFoto}>
            <Ionicons name="image-outline" size={36} color={colores.gris} />
            <Text style={estilos.textoPie}>Sin foto</Text>
          </View>
        )}
        <View style={estilos.filaBotones}>
          <View style={estilos.mitad}>
            <Boton titulo="Tomar foto" icono="camera-outline" onPress={tomarFoto} />
          </View>
          <View style={estilos.separador} />
          <View style={estilos.mitad}>
            <Boton titulo="Galeria" icono="images-outline" secundario onPress={elegirGaleria} />
          </View>
        </View>
        {foto ? (
          <Pressable onPress={() => setFoto(null)} style={{ marginTop: 10, alignItems: 'center' }}>
            <Text style={[estilos.accionTexto, { color: colores.coral }]}>Quitar foto</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>2. Identifica el juego</Text>
        {seccionJuego}
      </View>

      {seccionPrecios}

      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>Capturas guardadas ({comparaciones.length})</Text>
        {comparaciones.length === 0 ? (
          <Text style={estilos.textoSeccion}>Aun no has guardado capturas.</Text>
        ) : (
          <Text style={estilos.textoSeccion}>Toca una captura para volver a ver sus precios actuales.</Text>
        )}
        {comparaciones.map((c) => (
          <Pressable
            key={c.id}
            style={({ pressed }) => [estilos.comparacion, pressed && { opacity: 0.6 }]}
            onPress={() => abrirGuardada(c)}
          >
            {c.foto || c.thumb ? (
              <Image source={{ uri: c.foto || c.thumb }} style={estilos.fotoMini} />
            ) : (
              <View style={estilos.fotoMiniVacia}>
                <Ionicons name="image-outline" size={22} color={colores.gris} />
              </View>
            )}
            <View style={estilos.comparacionInfo}>
              <Text style={estilos.comparacionTitulo} numberOfLines={1}>
                {c.titulo}
              </Text>
              {c.mejorUSD != null ? (
                <Text style={estilos.comparacionTexto}>
                  Mejor digital: {dinero(c.mejorUSD)} en {c.mejorTienda} = {pesos(c.mejorMXN)}
                </Text>
              ) : null}
              {c.precioTienda ? (
                <Text style={estilos.comparacionTexto}>Juego fisico: {pesos(c.precioTienda)}</Text>
              ) : null}
              {c.veredicto ? <Text style={estilos.comparacionTexto}>{c.veredicto}</Text> : null}
              <Text style={estilos.comparacionTexto}>{fechaHora(c.fecha)}</Text>
            </View>
            <Pressable onPress={() => confirmarQuitar(c)} hitSlop={10}>
              <Ionicons name="trash-outline" size={20} color={colores.coral} />
            </Pressable>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
