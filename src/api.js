export const API = 'https://www.cheapshark.com/api/1.0';
export const POR_PAGINA = 20;
const TIEMPO_LIMITE = 10000;
const AGENTE = 'GameHunter/1.0 (https://github.com/RafaMtzv12/gamehunter)';

export async function pedirJSON(url) {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIEMPO_LIMITE);
  try {
    const respuesta = await fetch(url, {
      signal: controlador.signal,
      headers: {
        'User-Agent': AGENTE,
        Accept: 'application/json',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
    });
    if (!respuesta.ok) {
      const error = new Error('HTTP ' + respuesta.status);
      error.codigo = respuesta.status;
      throw error;
    }
    const datos = await respuesta.json();
    return datos;
  } finally {
    clearTimeout(temporizador);
  }
}

export function mensajeDeError(error) {
  if (error && error.codigo === 429) {
    return 'La API recibio demasiadas peticiones. Espera un minuto y vuelve a intentar.';
  }
  if (error && error.codigo) {
    return 'El servidor respondio con un error (' + error.codigo + '). Intenta de nuevo.';
  }
  if (error && error.name === 'AbortError') {
    return 'La conexion tardo demasiado. Revisa tu internet y vuelve a intentar.';
  }
  return 'No hay conexion a internet. Revisa tu wifi o tus datos y vuelve a intentar.';
}
