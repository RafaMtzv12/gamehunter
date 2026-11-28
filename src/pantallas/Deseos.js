import React from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDatos } from '../contexto';
import { Boton, TarjetaOferta, Vacio } from '../componentes';
import { fechaHora } from '../formato';

export default function PantallaDeseos({ navigation }) {
  const { estilos, colores, deseos, quitarDeseo, ajustes } = useDatos();

  const confirmarQuitar = (deseo) => {
    Alert.alert('Quitar de Mis deseos', 'Quieres quitar "' + deseo.title + '" de tu lista?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Quitar', style: 'destructive', onPress: () => quitarDeseo(deseo.gameID) },
    ]);
  };

  if (deseos.length === 0) {
    return (
      <View style={estilos.pantalla}>
        <Vacio
          icono="heart-outline"
          titulo="Tu lista de deseos esta vacia"
          texto={'Abre una oferta y toca "Agregar a Mis deseos". La lista se guarda en tu telefono y se conserva al cerrar la app.'}
        >
          <Boton titulo="Ver ofertas" icono="pricetags-outline" onPress={() => navigation.navigate('Ofertas')} />
        </Vacio>
      </View>
    );
  }

  return (
    <FlatList
      style={estilos.pantalla}
      data={deseos}
      keyExtractor={(item) => item.gameID}
      contentContainerStyle={{ padding: 12, paddingBottom: 16 }}
      ListHeaderComponent={
        <Text style={estilos.contador}>
          {deseos.length} {deseos.length === 1 ? 'juego guardado' : 'juegos guardados'}. Precio del momento en que lo
          agregaste.
        </Text>
      }
      renderItem={({ item }) => (
        <View style={estilos.tarjetaDeseo}>
          <TarjetaOferta
            oferta={item}
            tienda={item.tienda + ' - agregado el ' + fechaHora(item.agregado)}
            esFavorita={item.storeID === ajustes.tiendaFavorita}
            estilo={{ marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
            onPress={() => navigation.navigate('Detalle', { oferta: item, tienda: item.tienda })}
          />
          <View style={estilos.accionesDeseo}>
            <Pressable
              style={estilos.accion}
              onPress={() =>
                navigation.navigate('Captura', { oferta: item, tienda: item.tienda, solicitud: Date.now() })
              }
            >
              <Ionicons name="camera-outline" size={18} color={colores.morado} />
              <Text style={estilos.accionTexto}>Precios</Text>
            </Pressable>
            <Pressable style={estilos.accion} onPress={() => confirmarQuitar(item)}>
              <Ionicons name="trash-outline" size={18} color={colores.coral} />
              <Text style={[estilos.accionTexto, { color: colores.coral }]}>Quitar</Text>
            </Pressable>
          </View>
        </View>
      )}
    />
  );
}
