import AsyncStorage from '@react-native-async-storage/async-storage';

export const CLAVES = {
  ajustes: 'gamehunter:ajustes',
  deseos: 'gamehunter:deseos',
  comparaciones: 'gamehunter:comparaciones',
  tiendas: 'gamehunter:tiendas',
  ultimasOfertas: 'gamehunter:ultimasOfertas',
};

export async function leer(clave, porDefecto) {
  try {
    const texto = await AsyncStorage.getItem(clave);
    return texto ? JSON.parse(texto) : porDefecto;
  } catch (e) {
    return porDefecto;
  }
}

export async function guardar(clave, valor) {
  try {
    await AsyncStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch (e) {
    return false;
  }
}

export async function borrarTodo() {
  try {
    await AsyncStorage.multiRemove(Object.values(CLAVES));
  } catch (e) {
    return false;
  }
  return true;
}
