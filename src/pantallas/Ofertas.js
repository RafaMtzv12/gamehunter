import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { API, POR_PAGINA, mensajeDeError, pedirJSON } from '../api';
import { fechaHora, pesos } from '../formato';
import { useDatos } from '../contexto';
import { Boton, Chip, TarjetaOferta } from '../componentes';

export default function PantallaOfertas({ navigation }) {
  const {
    estilos,
    colores,
    ajustes,
    deseos,
    tiendas,
    mapaTiendas,
    cargarTiendas,
    guardarUltimasOfertas,
    leerUltimasOfertas,
  } = useDatos();

  const [ofertas, setOfertas] = useState([]);
  const [estado, setEstado] = useState('cargando');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardadaEl, setGuardadaEl] = useState(null);
  const [pagina, setPagina] = useState(0);
  const [hayMas, setHayMas] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [errorMas, setErrorMas] = useState('');
  const [refrescando, setRefrescando] = useState(false);
  const [texto, setTexto] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [soloFavorita, setSoloFavorita] = useState(false);

  const peticionActual = useRef(0);
  const hayTiendas = useRef(false);
  hayTiendas.current = tiendas.length > 0;

  const favorita = ajustes.tiendaFavorita;
  const filtroActual = soloFavorita && favorita ? favorita : '';

  const cargarPagina = useCallback(
    async (numero, titulo, modo, tiendaFiltro) => {
      peticionActual.current = peticionActual.current + 1;
      const id = peticionActual.current;

      if (modo === 'inicio') {
        setEstado('cargando');
        setError('');
        setAviso('');
        setErrorMas('');
        setCargandoMas(false);
      }
      if (modo === 'refrescar') {
        setRefrescando(true);
        setAviso('');
        setErrorMas('');
      }
      if (modo === 'mas') {
        setCargandoMas(true);
        setErrorMas('');
      }

      if (!hayTiendas.current) {
        cargarTiendas();
      }

      let url = API + '/deals?pageSize=' + POR_PAGINA + '&pageNumber=' + numero;
      if (titulo) {
        url = url + '&title=' + encodeURIComponent(titulo);
      }
      if (tiendaFiltro) {
        url = url + '&storeID=' + tiendaFiltro;
      }
      const esListaGeneral = numero === 0 && !titulo && !tiendaFiltro;

      try {
        const datos = await pedirJSON(url);
        if (id !== peticionActual.current) {
          return;
        }
        setOfertas((prev) => {
          if (modo !== 'mas') {
            return datos;
          }
          const vistos = new Set(prev.map((o) => o.dealID));
          return prev.concat(datos.filter((o) => !vistos.has(o.dealID)));
        });
        setPagina(numero);
        setHayMas(datos.length === POR_PAGINA);
        setGuardadaEl(null);
        setEstado('listo');
        if (esListaGeneral && modo !== 'mas') {
          guardarUltimasOfertas(datos);
        }
      } catch (e) {
        if (id !== peticionActual.current) {
          return;
        }
        const mensaje = mensajeDeError(e);
        if (modo === 'mas') {
          setErrorMas(mensaje);
        } else if (modo === 'refrescar') {
          setAviso(mensaje);
        } else {
          const guardadas = esListaGeneral ? await leerUltimasOfertas() : null;
          if (id !== peticionActual.current) {
            return;
          }
          if (guardadas && Array.isArray(guardadas.ofertas) && guardadas.ofertas.length > 0) {
            setOfertas(guardadas.ofertas);
            setPagina(0);
            setHayMas(false);
            setGuardadaEl(guardadas.fecha);
            setAviso(mensaje);
            setEstado('listo');
          } else {
            setError(mensaje);
            setEstado('error');
          }
        }
      } finally {
        if (id === peticionActual.current) {
          setCargandoMas(false);
          setRefrescando(false);
        }
      }
    },
    [cargarTiendas, guardarUltimasOfertas, leerUltimasOfertas]
  );

  useEffect(() => {
    cargarPagina(0, '', 'inicio', '');
  }, [cargarPagina]);

  const favoritaAnterior = useRef(favorita);
  useEffect(() => {
    if (favoritaAnterior.current !== favorita) {
      favoritaAnterior.current = favorita;
      if (soloFavorita) {
        setSoloFavorita(false);
        cargarPagina(0, busqueda, 'inicio', '');
      }
    }
  }, [favorita, soloFavorita, busqueda, cargarPagina]);

  const idsDeseos = useMemo(() => new Set(deseos.map((d) => d.gameID)), [deseos]);

  const buscar = () => {
    Keyboard.dismiss();
    const limpio = texto.trim();
    setBusqueda(limpio);
    cargarPagina(0, limpio, 'inicio', filtroActual);
  };

  const limpiarBusqueda = () => {
    Keyboard.dismiss();
    setTexto('');
    setBusqueda('');
    cargarPagina(0, '', 'inicio', filtroActual);
  };

  const verTodas = () => {
    Keyboard.dismiss();
    setTexto('');
    setBusqueda('');
    setSoloFavorita(false);
    cargarPagina(0, '', 'inicio', '');
  };

  const alternarFavorita = () => {
    const nuevo = !soloFavorita;
    setSoloFavorita(nuevo);
    cargarPagina(0, busqueda, 'inicio', nuevo ? favorita : '');
  };

  const reintentar = () => {
    cargarPagina(0, busqueda, 'inicio', filtroActual);
  };

  const refrescar = () => {
    cargarPagina(0, busqueda, 'refrescar', filtroActual);
  };

  const cargarMas = () => {
    if (cargandoMas || !hayMas) {
      return;
    }
    cargarPagina(pagina + 1, busqueda, 'mas', filtroActual);
  };

  const nombreTienda = (storeID) => mapaTiendas[storeID] || 'Tienda #' + storeID;

  const abrirDetalle = (oferta) => {
    navigation.navigate('Detalle', { oferta, tienda: nombreTienda(oferta.storeID) });
  };

  const cabecera = (
    <View>
      <View style={estilos.barraBusqueda}>
        <Ionicons name="search" size={18} color={colores.gris} />
        <TextInput
          style={estilos.campoBusqueda}
          placeholder="Buscar juego (ej. batman)"
          placeholderTextColor={colores.gris}
          value={texto}
          onChangeText={setTexto}
          onSubmitEditing={buscar}
          returnKeyType="search"
          autoCorrect={false}
        />
        {texto.length > 0 ? (
          <Pressable onPress={limpiarBusqueda} hitSlop={10}>
            <Ionicons name="close-circle" size={20} color={colores.gris} />
          </Pressable>
        ) : null}
        <Pressable onPress={buscar} style={estilos.botonBuscar}>
          <Text style={estilos.botonBuscarTexto}>Buscar</Text>
        </Pressable>
      </View>
      {favorita ? (
        <View style={estilos.filaFiltro}>
          <Chip
            icono={soloFavorita ? 'star' : 'star-outline'}
            texto={'Solo ' + nombreTienda(favorita)}
            activo={soloFavorita}
            onPress={alternarFavorita}
          />
        </View>
      ) : null}
    </View>
  );

  if (estado === 'cargando') {
    return (
      <View style={estilos.pantalla}>
        {cabecera}
        <View style={estilos.centro}>
          <ActivityIndicator size="large" color={colores.morado} />
          <Text style={estilos.textoCentro}>Cargando ofertas...</Text>
        </View>
      </View>
    );
  }

  if (estado === 'error') {
    return (
      <View style={estilos.pantalla}>
        {cabecera}
        <View style={estilos.centro}>
          <Ionicons name="cloud-offline-outline" size={64} color={colores.coral} />
          <Text style={estilos.tituloError}>No se pudieron cargar las ofertas</Text>
          <Text style={estilos.textoCentro}>{error}</Text>
          <Boton titulo="Reintentar" icono="refresh" onPress={reintentar} />
          {busqueda || filtroActual ? (
            <View style={{ marginTop: 10 }}>
              <Boton titulo="Ver todas las ofertas" secundario onPress={verTodas} />
            </View>
          ) : null}
        </View>
      </View>
    );
  }

  let textoContador = busqueda
    ? 'Resultados para "' + busqueda + '": ' + ofertas.length
    : 'Mostrando ' + ofertas.length + ' ofertas';
  if (filtroActual) {
    textoContador = textoContador + ' en ' + nombreTienda(filtroActual);
  }
  textoContador = textoContador + '. Precios en US$; en pesos con 1 US$ = ' + pesos(ajustes.tipoCambio) + '.';

  const encabezado = (
    <View>
      {aviso || guardadaEl ? (
        <View style={estilos.aviso}>
          <Ionicons name="warning-outline" size={18} color="#8A5A00" />
          <Text style={estilos.avisoTexto}>
            {aviso}
            {aviso && guardadaEl ? ' ' : ''}
            {guardadaEl
              ? 'Mostrando las ofertas guardadas el ' + fechaHora(guardadaEl) + '. Jala la lista hacia abajo para actualizar.'
              : ''}
          </Text>
        </View>
      ) : null}
      <Text style={estilos.contador}>{textoContador}</Text>
    </View>
  );

  const vacio = (
    <View style={estilos.centro}>
      <Ionicons name="game-controller-outline" size={56} color={colores.gris} />
      <Text style={estilos.textoCentro}>
        {busqueda ? 'No hay ofertas para "' + busqueda + '".' : 'No hay ofertas para mostrar.'}
      </Text>
      <Boton titulo="Ver todas las ofertas" secundario onPress={verTodas} />
    </View>
  );

  let pie = null;
  if (ofertas.length > 0) {
    if (guardadaEl) {
      pie = (
        <View style={estilos.pie}>
          <Text style={estilos.textoPie}>Conectate a internet para ver mas ofertas.</Text>
        </View>
      );
    } else if (cargandoMas) {
      pie = (
        <View style={estilos.pie}>
          <ActivityIndicator color={colores.morado} />
          <Text style={estilos.textoPie}>Cargando mas ofertas...</Text>
        </View>
      );
    } else if (errorMas) {
      pie = (
        <View style={estilos.pie}>
          <Text style={estilos.textoErrorPie}>{errorMas}</Text>
          <Boton titulo="Reintentar" icono="refresh" onPress={cargarMas} />
        </View>
      );
    } else if (hayMas) {
      pie = (
        <View style={estilos.pie}>
          <Boton titulo={'Cargar ' + POR_PAGINA + ' mas'} icono="add" secundario onPress={cargarMas} />
        </View>
      );
    } else {
      pie = (
        <View style={estilos.pie}>
          <Text style={estilos.textoPie}>No hay mas ofertas.</Text>
        </View>
      );
    }
  }

  return (
    <View style={estilos.pantalla}>
      {cabecera}
      <FlatList
        data={ofertas}
        keyExtractor={(item) => item.dealID}
        renderItem={({ item }) => (
          <TarjetaOferta
            oferta={item}
            tienda={nombreTienda(item.storeID)}
            esDeseo={idsDeseos.has(item.gameID)}
            esFavorita={item.storeID === favorita}
            onPress={() => abrirDetalle(item)}
          />
        )}
        ListHeaderComponent={encabezado}
        ListEmptyComponent={vacio}
        ListFooterComponent={pie}
        refreshing={refrescando}
        onRefresh={refrescar}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 16 }}
      />
    </View>
  );
}
