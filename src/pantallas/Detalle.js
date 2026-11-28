import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { API, mensajeDeError, pedirJSON } from '../api';
import { aproxPesos, dinero, fechaDeUnix, porcentaje, precioOferta } from '../formato';
import { useDatos } from '../contexto';
import { Boton, Fila } from '../componentes';

export default function PantallaDetalle({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { estilos, colores, ajustes, mapaTiendas, deseos, agregarDeseo, quitarDeseo } = useDatos();
  const { oferta, tienda } = route.params;
  const [juego, setJuego] = useState(null);
  const [estado, setEstado] = useState('cargando');
  const [error, setError] = useState('');

  const cargarJuego = useCallback(async () => {
    setEstado('cargando');
    setError('');
    try {
      const datos = await pedirJSON(API + '/games?id=' + oferta.gameID);
      setJuego(datos);
      setEstado('listo');
    } catch (e) {
      setError(mensajeDeError(e));
      setEstado('error');
    }
  }, [oferta.gameID]);

  useEffect(() => {
    cargarJuego();
  }, [cargarJuego]);

  const esDeseo = deseos.some((d) => d.gameID === oferta.gameID);

  const alternarDeseo = () => {
    if (esDeseo) {
      quitarDeseo(oferta.gameID);
    } else {
      agregarDeseo(oferta, tienda);
    }
  };

  const irAComparar = () => {
    navigation.navigate('Pestanas', {
      screen: 'Captura',
      params: { oferta, tienda, solicitud: Date.now() },
    });
  };

  const abrirTienda = () => {
    Linking.openURL('https://www.cheapshark.com/redirect?dealID=' + oferta.dealID);
  };

  const steam = oferta.steamRatingText
    ? oferta.steamRatingText + ' (' + oferta.steamRatingPercent + '%, ' + oferta.steamRatingCount + ' resenas)'
    : 'Sin dato';
  const metacritic = Number(oferta.metacriticScore) > 0 ? oferta.metacriticScore + ' / 100' : 'Sin dato';
  const pesosTexto = aproxPesos(oferta.salePrice, ajustes.tipoCambio);

  let historial = null;
  if (estado === 'cargando') {
    historial = (
      <View style={estilos.pie}>
        <ActivityIndicator color={colores.morado} />
        <Text style={estilos.textoPie}>Consultando otras tiendas...</Text>
      </View>
    );
  } else if (estado === 'error') {
    historial = (
      <View style={estilos.pie}>
        <Text style={estilos.textoErrorPie}>{error}</Text>
        <Boton titulo="Reintentar" icono="refresh" onPress={cargarJuego} />
      </View>
    );
  } else if (juego) {
    const otras = (juego.deals || [])
      .slice()
      .sort((a, b) => Number(a.price) - Number(b.price))
      .slice(0, 5);
    historial = (
      <View>
        {juego.cheapestPriceEver ? (
          <Fila
            icono="trophy-outline"
            etiqueta="Minimo historico"
            valor={dinero(juego.cheapestPriceEver.price) + ' (' + fechaDeUnix(juego.cheapestPriceEver.date) + ')'}
          />
        ) : null}
        {otras.map((d) => (
          <Fila
            key={d.dealID}
            icono="pricetag-outline"
            etiqueta={mapaTiendas[d.storeID] || 'Tienda #' + d.storeID}
            valor={dinero(d.price) + '  -' + porcentaje(d.savings)}
          />
        ))}
      </View>
    );
  }

  return (
    <ScrollView
      style={estilos.pantalla}
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
    >
      <View style={estilos.portada}>
        <Image source={{ uri: oferta.thumb }} style={estilos.imagenGrande} resizeMode="contain" />
      </View>
      <Text style={estilos.tituloDetalle}>{oferta.title}</Text>

      <View style={estilos.cajaPrecio}>
        <Text style={estilos.precioGrande}>{precioOferta(oferta.salePrice)}</Text>
        <Text style={estilos.precioNormal}>{dinero(oferta.normalPrice)}</Text>
        <View style={estilos.insignia}>
          <Text style={estilos.insigniaTexto}>-{porcentaje(oferta.savings)}</Text>
        </View>
      </View>
      <Text style={estilos.pesosGrande}>{pesosTexto ? pesosTexto + ' (tipo de cambio de Ajustes)' : ' '}</Text>

      <Boton
        titulo={esDeseo ? 'Quitar de Mis deseos' : 'Agregar a Mis deseos'}
        icono={esDeseo ? 'heart-dislike-outline' : 'heart-outline'}
        secundario={esDeseo}
        onPress={alternarDeseo}
      />
      <View style={estilos.espacio} />
      <Boton titulo="Captura juego fisico" icono="camera-outline" secundario onPress={irAComparar} />
      <View style={[estilos.espacio, { height: 14 }]} />

      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>Datos de la oferta</Text>
        <Fila icono="storefront-outline" etiqueta="Tienda" valor={tienda} />
        <Fila icono="cash-outline" etiqueta="Precio normal" valor={dinero(oferta.normalPrice)} />
        <Fila icono="trending-down-outline" etiqueta="Ahorro" valor={porcentaje(oferta.savings)} />
        <Fila icono="star-outline" etiqueta="Calificacion oferta" valor={oferta.dealRating + ' / 10'} />
        <Fila icono="ribbon-outline" etiqueta="Metacritic" valor={metacritic} />
        <Fila icono="thumbs-up-outline" etiqueta="Steam" valor={steam} />
        <Fila icono="calendar-outline" etiqueta="Lanzamiento" valor={fechaDeUnix(oferta.releaseDate)} />
        <Fila icono="time-outline" etiqueta="Ultimo cambio" valor={fechaDeUnix(oferta.lastChange)} />
      </View>

      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>Historial y otras tiendas</Text>
        {historial}
      </View>

      <Boton titulo="Ver oferta en la tienda" icono="open-outline" onPress={abrirTienda} />
      <Text style={estilos.nota}>Datos de CheapShark. Precios en dolares (USD).</Text>
    </ScrollView>
  );
}
