import { useEffect, useState } from 'react';
import { TOTAL_POKEMON } from './datos';

const BASE = 'https://pokeapi.co/api/v2';
const cache = new Map();

/* Cada recurso se pide una sola vez; si falla se borra para poder reintentar */
export function pedir(ruta) {
  const url = ruta.startsWith('http') ? ruta : BASE + ruta;
  if (!cache.has(url)) {
    const promesa = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`Error ${r.status}`);
      return r.json();
    });
    promesa.catch(() => cache.delete(url));
    cache.set(url, promesa);
  }
  return cache.get(url);
}

export const idDesdeUrl = (url) => Number(url.split('/').filter(Boolean).pop());

/* Formas casi idénticas a la normal que no aportan nada al listado */
const FORMAS_EXCLUIDAS = /-totem|-cap$|-power-construct|-starter$/;

const clasificarForma = (nombre) => {
  if (/-mega|-primal/.test(nombre)) return 'mega';
  if (/-gmax/.test(nombre)) return 'gmax';
  if (/-(alola|galar|hisui|paldea)/.test(nombre)) return 'regional';
  return 'otra';
};

/* Las 1025 especies + sus formas especiales, cada forma justo detrás de su especie */
export async function obtenerIndice() {
  const [especies, formas] = await Promise.all([
    pedir(`/pokemon-species?limit=${TOTAL_POKEMON}`),
    pedir(`/pokemon?offset=${TOTAL_POKEMON}&limit=600`),
  ]);
  const base = especies.results.map((r) => {
    const id = idDesdeUrl(r.url);
    return { id, nombre: r.name, base: id, forma: null };
  });
  const porLongitud = [...base].sort((a, b) => b.nombre.length - a.nombre.length);
  const extra = formas.results
    .map((r) => ({ id: idDesdeUrl(r.url), nombre: r.name }))
    .filter((f) => f.id > TOTAL_POKEMON && !FORMAS_EXCLUIDAS.test(f.nombre))
    .map((f) => {
      const padre = porLongitud.find((e) => f.nombre.startsWith(`${e.nombre}-`));
      return padre ? { ...f, base: padre.id, forma: clasificarForma(f.nombre) } : null;
    })
    .filter(Boolean);
  return [...base, ...extra].sort((a, b) => a.base - b.base || (a.forma ? 1 : 0) - (b.forma ? 1 : 0) || a.id - b.id);
}

export async function obtenerIdsDeTipo(tipo) {
  const datos = await pedir(`/type/${tipo}`);
  return new Set(datos.pokemon.map((p) => idDesdeUrl(p.pokemon.url)));
}

/* Hook genérico: carga una ruta de la API y permite reintentar si falla */
export function useRecurso(ruta) {
  const [estado, setEstado] = useState({ ruta: null, datos: null, error: null });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!ruta) return undefined;
    let activo = true;
    pedir(ruta).then(
      (datos) => activo && setEstado({ ruta, datos, error: null }),
      (error) => activo && setEstado({ ruta, datos: null, error }),
    );
    return () => {
      activo = false;
    };
  }, [ruta, intento]);

  const actual = estado.ruta === ruta ? estado : { datos: null, error: null };
  return {
    datos: actual.datos,
    error: actual.error,
    cargando: Boolean(ruta) && !actual.datos && !actual.error,
    reintentar: () => {
      setEstado({ ruta: null, datos: null, error: null });
      setIntento((n) => n + 1);
    },
  };
}

export const imagenOficial = (pokemon, shiny = false) => {
  const arte = pokemon?.sprites?.other?.['official-artwork'];
  return (shiny ? arte?.front_shiny : arte?.front_default) || pokemon?.sprites?.front_default || '';
};

export const textoEnEspanol = (entradas = [], campo) => {
  const es = entradas.find((e) => e.language.name === 'es') || entradas.find((e) => e.language.name === 'en');
  return es ? es[campo].replace(/[\f\n\r\u00ad]+/g, ' ').replace(/\s+/g, ' ').trim() : '';
};

export const arteDesdeId = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

/* Multiplicador de daño que recibe una combinación de tipos, para cada tipo atacante */
export async function multiplicadoresDefensa(tipos) {
  const relaciones = await Promise.all(tipos.map((t) => pedir(`/type/${t}`)));
  const mult = {};
  for (const { damage_relations: r } of relaciones) {
    r.double_damage_from.forEach((t) => (mult[t.name] = (mult[t.name] ?? 1) * 2));
    r.half_damage_from.forEach((t) => (mult[t.name] = (mult[t.name] ?? 1) * 0.5));
    r.no_damage_from.forEach((t) => (mult[t.name] = 0));
  }
  return mult;
}
