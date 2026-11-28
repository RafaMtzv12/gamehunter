import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { API, pedirJSON } from './api';
import { CLAVES, borrarTodo, guardar, leer } from './almacen';
import { CLARO, OSCURO, crearEstilos } from './tema';

const AJUSTES_INICIALES = {
  tipoCambio: 18,
  tiendaFavorita: '',
  tema: 'claro',
};

const Contexto = createContext(null);

export function ProveedorDatos({ children }) {
  const [listo, setListo] = useState(false);
  const [ajustes, setAjustes] = useState(AJUSTES_INICIALES);
  const [deseos, setDeseos] = useState([]);
  const [comparaciones, setComparaciones] = useState([]);
  const [tiendas, setTiendas] = useState([]);
  const [fechaUltimas, setFechaUltimas] = useState(null);

  const cargarTiendas = useCallback(async () => {
    try {
      const lista = await pedirJSON(API + '/stores');
      setTiendas(lista);
      guardar(CLAVES.tiendas, lista);
      return true;
    } catch (e) {
      return false;
    }
  }, []);

  useEffect(() => {
    let activo = true;
    async function iniciar() {
      const [a, d, c, t, u] = await Promise.all([
        leer(CLAVES.ajustes, null),
        leer(CLAVES.deseos, []),
        leer(CLAVES.comparaciones, []),
        leer(CLAVES.tiendas, []),
        leer(CLAVES.ultimasOfertas, null),
      ]);
      if (!activo) {
        return;
      }
      if (a) {
        setAjustes({ ...AJUSTES_INICIALES, ...a });
      }
      setDeseos(Array.isArray(d) ? d : []);
      setComparaciones(Array.isArray(c) ? c : []);
      setTiendas(Array.isArray(t) ? t : []);
      setFechaUltimas(u && u.fecha ? u.fecha : null);
      setListo(true);
      cargarTiendas();
    }
    iniciar();
    return () => {
      activo = false;
    };
  }, [cargarTiendas]);

  const cambiarAjustes = useCallback((cambios) => {
    setAjustes((prev) => {
      const nuevo = { ...prev, ...cambios };
      guardar(CLAVES.ajustes, nuevo);
      return nuevo;
    });
  }, []);

  const agregarDeseo = useCallback((oferta, tienda) => {
    setDeseos((prev) => {
      if (prev.some((d) => d.gameID === oferta.gameID)) {
        return prev;
      }
      const nuevo = [{ ...oferta, tienda, agregado: Date.now() }].concat(prev);
      guardar(CLAVES.deseos, nuevo);
      return nuevo;
    });
  }, []);

  const quitarDeseo = useCallback((gameID) => {
    setDeseos((prev) => {
      const nuevo = prev.filter((d) => d.gameID !== gameID);
      guardar(CLAVES.deseos, nuevo);
      return nuevo;
    });
  }, []);

  const agregarComparacion = useCallback((comparacion) => {
    setComparaciones((prev) => {
      const nuevo = [comparacion].concat(prev);
      guardar(CLAVES.comparaciones, nuevo);
      return nuevo;
    });
  }, []);

  const quitarComparacion = useCallback((id) => {
    setComparaciones((prev) => {
      const nuevo = prev.filter((c) => c.id !== id);
      guardar(CLAVES.comparaciones, nuevo);
      return nuevo;
    });
  }, []);

  const guardarUltimasOfertas = useCallback((ofertas) => {
    const fecha = Date.now();
    guardar(CLAVES.ultimasOfertas, { fecha, ofertas });
    setFechaUltimas(fecha);
  }, []);

  const leerUltimasOfertas = useCallback(() => leer(CLAVES.ultimasOfertas, null), []);

  const borrarDatos = useCallback(async () => {
    await borrarTodo();
    setAjustes(AJUSTES_INICIALES);
    setDeseos([]);
    setComparaciones([]);
    setTiendas([]);
    setFechaUltimas(null);
    cargarTiendas();
  }, [cargarTiendas]);

  const oscuro = ajustes.tema === 'oscuro';
  const colores = oscuro ? OSCURO : CLARO;
  const estilos = useMemo(() => crearEstilos(colores), [colores]);

  const mapaTiendas = useMemo(() => {
    const mapa = {};
    tiendas.forEach((t) => {
      mapa[t.storeID] = t.storeName;
    });
    return mapa;
  }, [tiendas]);

  const valor = {
    listo,
    ajustes,
    cambiarAjustes,
    deseos,
    agregarDeseo,
    quitarDeseo,
    comparaciones,
    agregarComparacion,
    quitarComparacion,
    tiendas,
    mapaTiendas,
    cargarTiendas,
    fechaUltimas,
    guardarUltimasOfertas,
    leerUltimasOfertas,
    borrarDatos,
    oscuro,
    colores,
    estilos,
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDatos() {
  return useContext(Contexto);
}
