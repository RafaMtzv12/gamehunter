import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDatos } from './contexto';
import { aproxPesos, dinero, porcentaje, precioOferta } from './formato';

export function Boton({ titulo, icono, onPress, secundario, peligro }) {
  const { estilos, colores } = useDatos();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        estilos.boton,
        secundario && estilos.botonSecundario,
        peligro && estilos.botonPeligro,
        pressed && { opacity: 0.7 },
      ]}
    >
      {icono ? (
        <Ionicons
          name={icono}
          size={18}
          color={secundario ? colores.morado : '#FFFFFF'}
          style={{ marginRight: 6 }}
        />
      ) : null}
      <Text style={[estilos.botonTexto, secundario && estilos.botonTextoSecundario]}>{titulo}</Text>
    </Pressable>
  );
}

export function TarjetaOferta({ oferta, tienda, onPress, esDeseo, esFavorita, estilo }) {
  const { estilos, colores, ajustes } = useDatos();
  const pesosTexto = aproxPesos(oferta.salePrice, ajustes.tipoCambio);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [estilos.tarjeta, estilo, pressed && { opacity: 0.7 }]}
    >
      <Image source={{ uri: oferta.thumb }} style={estilos.miniatura} resizeMode="contain" />
      <View style={estilos.tarjetaInfo}>
        <Text style={estilos.tarjetaTitulo} numberOfLines={2}>
          {oferta.title}
        </Text>
        <View style={estilos.filaTienda}>
          {esFavorita ? (
            <Ionicons name="star" size={12} color={colores.morado} style={{ marginRight: 4 }} />
          ) : null}
          <Text style={[estilos.tarjetaTienda, esFavorita && estilos.tarjetaTiendaFavorita]} numberOfLines={1}>
            {tienda}
          </Text>
        </View>
        <View style={estilos.filaPrecios}>
          <Text style={estilos.precioOferta}>{precioOferta(oferta.salePrice)}</Text>
          <Text style={estilos.precioNormal}>{dinero(oferta.normalPrice)}</Text>
          <View style={estilos.insignia}>
            <Text style={estilos.insigniaTexto}>-{porcentaje(oferta.savings)}</Text>
          </View>
        </View>
        {pesosTexto ? <Text style={estilos.precioPesos}>{pesosTexto}</Text> : null}
      </View>
      {esDeseo ? <Ionicons name="heart" size={18} color={colores.coral} style={{ marginRight: 4 }} /> : null}
      <Ionicons name="chevron-forward" size={20} color={colores.gris} />
    </Pressable>
  );
}

export function Fila({ icono, etiqueta, valor }) {
  const { estilos, colores } = useDatos();
  return (
    <View style={estilos.fila}>
      <Ionicons name={icono} size={18} color={colores.morado} style={{ width: 26 }} />
      <Text style={estilos.filaEtiqueta}>{etiqueta}</Text>
      <Text style={estilos.filaValor}>{valor}</Text>
    </View>
  );
}

export function Chip({ texto, activo, onPress, icono }) {
  const { estilos, colores } = useDatos();
  return (
    <Pressable onPress={onPress} style={[estilos.chip, activo && estilos.chipActivo]}>
      {icono ? (
        <Ionicons
          name={icono}
          size={14}
          color={activo ? '#FFFFFF' : colores.morado}
          style={{ marginRight: 4 }}
        />
      ) : null}
      <Text style={[estilos.chipTexto, activo && estilos.chipTextoActivo]} numberOfLines={1}>
        {texto}
      </Text>
    </Pressable>
  );
}

export function Vacio({ icono, titulo, texto, children }) {
  const { estilos, colores } = useDatos();
  return (
    <View style={estilos.centro}>
      <Ionicons name={icono} size={56} color={colores.gris} />
      <Text style={estilos.tituloError}>{titulo}</Text>
      <Text style={estilos.textoCentro}>{texto}</Text>
      {children}
    </View>
  );
}
