import { useEffect, useState } from 'react';

/* Estado que se guarda en el navegador y sobrevive a recargas */
export function useGuardado(clave, inicial) {
  const [valor, setValor] = useState(() => {
    try {
      const guardado = localStorage.getItem(clave);
      return guardado === null ? inicial : JSON.parse(guardado);
    } catch {
      return inicial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      /* modo privado o almacenamiento lleno: se sigue funcionando sin guardar */
    }
  }, [clave, valor]);

  return [valor, setValor];
}

export const MAX_EQUIPO = 6;

export function useEquipo() {
  const [equipo, setEquipo] = useGuardado('pokemanu-equipo', []);
  const lista = Array.isArray(equipo) ? equipo.filter((id) => Number.isInteger(id)).slice(0, MAX_EQUIPO) : [];

  return {
    equipo: lista,
    lleno: lista.length >= MAX_EQUIPO,
    tiene: (id) => lista.includes(id),
    alternar: (id) =>
      setEquipo((actual) => {
        const a = Array.isArray(actual) ? actual : [];
        if (a.includes(id)) return a.filter((x) => x !== id);
        return a.length >= MAX_EQUIPO ? a : [...a, id];
      }),
    quitar: (id) => setEquipo((actual) => actual.filter((x) => x !== id)),
    reemplazar: (ids) => setEquipo(ids.slice(0, MAX_EQUIPO)),
  };
}

export const aleatorio = (desde, hasta) => desde + Math.floor(Math.random() * (hasta - desde + 1));
