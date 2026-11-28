function dosDigitos(n) {
  return String(n).padStart(2, '0');
}

export function dinero(valor) {
  return 'US$ ' + Number(valor).toFixed(2);
}

export function precioOferta(valor) {
  return Number(valor) === 0 ? 'GRATIS' : dinero(valor);
}

export function pesos(valor) {
  return 'MX$ ' + Number(valor).toFixed(2);
}

export function enPesos(dolares, tipoCambio) {
  return Number(dolares) * Number(tipoCambio);
}

export function aproxPesos(dolares, tipoCambio) {
  if (Number(dolares) === 0) {
    return '';
  }
  return 'aprox. ' + pesos(enPesos(dolares, tipoCambio));
}

export function porcentaje(valor) {
  return Math.round(Number(valor)) + '%';
}

export function fechaDeUnix(segundos) {
  const numero = Number(segundos);
  if (!numero) {
    return 'Sin dato';
  }
  const f = new Date(numero * 1000);
  return dosDigitos(f.getDate()) + '/' + dosDigitos(f.getMonth() + 1) + '/' + f.getFullYear();
}

export function fechaHora(milisegundos) {
  if (!milisegundos) {
    return 'Sin dato';
  }
  const f = new Date(milisegundos);
  return (
    dosDigitos(f.getDate()) + '/' + dosDigitos(f.getMonth() + 1) + '/' + f.getFullYear() +
    ' ' + dosDigitos(f.getHours()) + ':' + dosDigitos(f.getMinutes())
  );
}

export function leerNumero(texto) {
  const limpio = String(texto).replace(',', '.').trim();
  if (limpio === '') {
    return NaN;
  }
  return Number(limpio);
}
