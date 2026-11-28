import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Keyboard, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useDatos } from '../contexto';
import { Boton, Chip, Fila } from '../componentes';
import { fechaHora, leerNumero, pesos } from '../formato';

export default function PantallaAjustes() {
  const {
    estilos,
    colores,
    ajustes,
    cambiarAjustes,
    tiendas,
    cargarTiendas,
    deseos,
    comparaciones,
    fechaUltimas,
    borrarDatos,
    oscuro,
  } = useDatos();
  const [textoCambio, setTextoCambio] = useState(String(ajustes.tipoCambio));
  const [mensajeCambio, setMensajeCambio] = useState('');
  const [cargandoTiendas, setCargandoTiendas] = useState(false);
  const [errorTiendas, setErrorTiendas] = useState('');

  useEffect(() => {
    setTextoCambio(String(ajustes.tipoCambio));
  }, [ajustes.tipoCambio]);

  const guardarCambio = () => {
    Keyboard.dismiss();
    const numero = leerNumero(textoCambio);
    if (!(numero >= 1 && numero <= 100)) {
      setMensajeCambio('Escribe un numero entre 1 y 100 (por ejemplo 18.50).');
      return;
    }
    cambiarAjustes({ tipoCambio: numero });
    setMensajeCambio('Guardado: 1 US$ = ' + pesos(numero));
  };

  const reintentarTiendas = async () => {
    setCargandoTiendas(true);
    setErrorTiendas('');
    const ok = await cargarTiendas();
    setCargandoTiendas(false);
    if (!ok) {
      setErrorTiendas('Sigue sin haber conexion. Intenta de nuevo con internet.');
    }
  };

  const confirmarBorrar = () => {
    Alert.alert(
      'Borrar datos guardados',
      'Se borraran tu lista de deseos, tus capturas, los ajustes y la ultima lista de ofertas. No se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: () => {
            borrarDatos();
            setMensajeCambio('');
          },
        },
      ]
    );
  };

  const activas = tiendas.filter((t) => String(t.isActive) === '1');

  let listaTiendas = null;
  if (activas.length > 0) {
    listaTiendas = (
      <View style={estilos.chips}>
        <Chip
          texto="Ninguna"
          activo={!ajustes.tiendaFavorita}
          onPress={() => cambiarAjustes({ tiendaFavorita: '' })}
        />
        {activas.map((t) => (
          <Chip
            key={t.storeID}
            texto={t.storeName}
            icono={ajustes.tiendaFavorita === t.storeID ? 'star' : null}
            activo={ajustes.tiendaFavorita === t.storeID}
            onPress={() => cambiarAjustes({ tiendaFavorita: t.storeID })}
          />
        ))}
      </View>
    );
  } else if (cargandoTiendas) {
    listaTiendas = <ActivityIndicator color={colores.morado} />;
  } else {
    listaTiendas = (
      <View>
        <Text style={estilos.textoSeccion}>No se pudo cargar la lista de tiendas (sin internet).</Text>
        {errorTiendas ? <Text style={estilos.textoErrorPie}>{errorTiendas}</Text> : null}
        <Boton titulo="Reintentar" icono="refresh" secundario onPress={reintentarTiendas} />
      </View>
    );
  }

  return (
    <ScrollView
      style={estilos.pantalla}
      contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>Tipo de cambio</Text>
        <Text style={estilos.textoSeccion}>
          Cuantos pesos vale 1 dolar. Se usa para mostrar los precios aproximados en pesos. El valor inicial (18) es solo
          de ejemplo: escribe el tipo de cambio del dia.
        </Text>
        <View style={estilos.filaCampo}>
          <TextInput
            style={[estilos.campo, { flex: 1, marginRight: 10 }]}
            value={textoCambio}
            onChangeText={setTextoCambio}
            keyboardType="decimal-pad"
            placeholder="Ej. 18.50"
            placeholderTextColor={colores.gris}
          />
          <Boton titulo="Guardar" icono="save-outline" onPress={guardarCambio} />
        </View>
        {mensajeCambio ? (
          <Text style={mensajeCambio.indexOf('Guardado') === 0 ? estilos.textoExito : estilos.textoError}>
            {mensajeCambio}
          </Text>
        ) : null}
      </View>

      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>Tienda favorita</Text>
        <Text style={estilos.textoSeccion}>
          Sus ofertas se marcan con una estrella y en Ofertas puedes ver solo las de esa tienda.
        </Text>
        {listaTiendas}
      </View>

      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>Apariencia</Text>
        <View style={estilos.filaAjuste}>
          <Text style={estilos.textoAjuste}>Modo oscuro</Text>
          <Switch
            value={oscuro}
            onValueChange={(valor) => cambiarAjustes({ tema: valor ? 'oscuro' : 'claro' })}
            trackColor={{ true: colores.morado, false: colores.borde }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>Datos guardados en el telefono</Text>
        <Fila icono="heart-outline" etiqueta="Mis deseos" valor={String(deseos.length)} />
        <Fila icono="camera-outline" etiqueta="Capturas" valor={String(comparaciones.length)} />
        <Fila
          icono="cloud-download-outline"
          etiqueta="Ultima lista"
          valor={fechaUltimas ? fechaHora(fechaUltimas) : 'Sin guardar'}
        />
        <View style={[estilos.espacio, { height: 12 }]} />
        <Boton titulo="Borrar datos guardados" icono="trash-outline" peligro onPress={confirmarBorrar} />
      </View>

      <View style={estilos.seccion}>
        <Text style={estilos.tituloSeccion}>Acerca de</Text>
        <Text style={estilos.textoSeccion}>
          GameHunter 1.0.0. Proyecto final de Desarrollo Movil por Rafael de Jesus Martinez Velez. Datos de ofertas de
          CheapShark (cheapshark.com).
        </Text>
      </View>
    </ScrollView>
  );
}
