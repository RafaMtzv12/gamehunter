import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ProveedorDatos, useDatos } from './src/contexto';
import PantallaOfertas from './src/pantallas/Ofertas';
import PantallaDetalle from './src/pantallas/Detalle';
import PantallaDeseos from './src/pantallas/Deseos';
import PantallaCaptura from './src/pantallas/Captura';
import PantallaAjustes from './src/pantallas/Ajustes';

const Pila = createNativeStackNavigator();
const Pestanas = createBottomTabNavigator();

const ICONOS = {
  Ofertas: ['pricetags', 'pricetags-outline'],
  Deseos: ['heart', 'heart-outline'],
  Captura: ['camera', 'camera-outline'],
  Ajustes: ['settings', 'settings-outline'],
};

function encabezado(colores) {
  return {
    headerStyle: { backgroundColor: colores.morado },
    headerTintColor: '#FFFFFF',
    headerTitleStyle: { fontWeight: 'bold' },
  };
}

function PestanasApp() {
  const { colores, deseos } = useDatos();
  return (
    <Pestanas.Navigator
      screenOptions={({ route }) => ({
        ...encabezado(colores),
        tabBarActiveTintColor: colores.morado,
        tabBarInactiveTintColor: colores.gris,
        tabBarStyle: { backgroundColor: colores.tarjeta, borderTopColor: colores.borde },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={ICONOS[route.name][focused ? 0 : 1]} size={size} color={color} />
        ),
      })}
    >
      <Pestanas.Screen
        name="Ofertas"
        component={PantallaOfertas}
        options={{ title: 'GameHunter - Ofertas', tabBarLabel: 'Ofertas' }}
      />
      <Pestanas.Screen
        name="Deseos"
        component={PantallaDeseos}
        options={{
          title: 'Mis deseos',
          tabBarLabel: 'Mis deseos',
          tabBarBadge: deseos.length > 0 ? deseos.length : undefined,
          tabBarBadgeStyle: { backgroundColor: colores.coral },
        }}
      />
      <Pestanas.Screen
        name="Captura"
        component={PantallaCaptura}
        options={{ title: 'Captura juego fisico', tabBarLabel: 'Captura' }}
      />
      <Pestanas.Screen name="Ajustes" component={PantallaAjustes} options={{ title: 'Ajustes' }} />
    </Pestanas.Navigator>
  );
}

function Raiz() {
  const { listo, colores, oscuro } = useDatos();

  if (!listo) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.fondo }}>
        <ActivityIndicator size="large" color={colores.morado} />
        <Text style={{ marginTop: 12, color: colores.gris }}>Cargando tus datos...</Text>
      </View>
    );
  }

  const base = oscuro ? DarkTheme : DefaultTheme;
  const temaNavegacion = {
    ...base,
    colors: {
      ...base.colors,
      primary: colores.morado,
      background: colores.fondo,
      card: colores.tarjeta,
      text: colores.texto,
      border: colores.borde,
    },
  };

  return (
    <NavigationContainer theme={temaNavegacion}>
      <StatusBar style="light" />
      <Pila.Navigator
        screenOptions={{
          ...encabezado(colores),
          contentStyle: { backgroundColor: colores.fondo },
          headerBackTitle: 'Volver',
        }}
      >
        <Pila.Screen name="Pestanas" component={PestanasApp} options={{ headerShown: false }} />
        <Pila.Screen name="Detalle" component={PantallaDetalle} options={{ title: 'Detalle de la oferta' }} />
      </Pila.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ProveedorDatos>
        <Raiz />
      </ProveedorDatos>
    </SafeAreaProvider>
  );
}
