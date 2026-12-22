export const TOTAL_POKEMON = 1025;

export const TIPOS = {
  normal: { nombre: 'Normal', color: '#9fa19f' },
  fire: { nombre: 'Fuego', color: '#e62829' },
  water: { nombre: 'Agua', color: '#2980ef' },
  grass: { nombre: 'Planta', color: '#3fa129' },
  electric: { nombre: 'Eléctrico', color: '#fac000' },
  ice: { nombre: 'Hielo', color: '#3dcef3' },
  fighting: { nombre: 'Lucha', color: '#ff8000' },
  poison: { nombre: 'Veneno', color: '#9141cb' },
  ground: { nombre: 'Tierra', color: '#915121' },
  flying: { nombre: 'Volador', color: '#81b9ef' },
  psychic: { nombre: 'Psíquico', color: '#ef4179' },
  bug: { nombre: 'Bicho', color: '#91a119' },
  rock: { nombre: 'Roca', color: '#afa981' },
  ghost: { nombre: 'Fantasma', color: '#704170' },
  dragon: { nombre: 'Dragón', color: '#5060e1' },
  dark: { nombre: 'Siniestro', color: '#624d4e' },
  steel: { nombre: 'Acero', color: '#60a1b8' },
  fairy: { nombre: 'Hada', color: '#ef70ef' },
};

export const GENERACIONES = [
  { id: 1, nombre: 'Kanto', desde: 1, hasta: 151 },
  { id: 2, nombre: 'Johto', desde: 152, hasta: 251 },
  { id: 3, nombre: 'Hoenn', desde: 252, hasta: 386 },
  { id: 4, nombre: 'Sinnoh', desde: 387, hasta: 493 },
  { id: 5, nombre: 'Teselia', desde: 494, hasta: 649 },
  { id: 6, nombre: 'Kalos', desde: 650, hasta: 721 },
  { id: 7, nombre: 'Alola', desde: 722, hasta: 809 },
  { id: 8, nombre: 'Galar', desde: 810, hasta: 905 },
  { id: 9, nombre: 'Paldea', desde: 906, hasta: 1025 },
];

export const FORMAS = {
  especies: 'Solo especies',
  mega: 'Megaevoluciones',
  gmax: 'Gigamax',
  regional: 'Formas regionales',
  otra: 'Otras formas',
};

const REGIONES = { alola: 'Alola', galar: 'Galar', hisui: 'Hisui', paldea: 'Paldea' };

/* Etiqueta corta para una forma: "Mega", "Gigamax", "Alola"... */
export function etiquetaForma(nombre, forma) {
  if (forma === 'mega') return /-primal/.test(nombre) ? 'Primigenio' : 'Mega';
  if (forma === 'gmax') return 'Gigamax';
  if (forma === 'regional') {
    const region = Object.keys(REGIONES).find((r) => nombre.includes(`-${r}`));
    return REGIONES[region];
  }
  return forma ? 'Forma' : '';
}

export const ESTADISTICAS = {
  hp: 'PS',
  attack: 'Ataque',
  defense: 'Defensa',
  'special-attack': 'At. Esp.',
  'special-defense': 'Def. Esp.',
  speed: 'Velocidad',
};

export const formatearNombre = (nombre = '') =>
  nombre
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');

export const formatearNumero = (id) => `#${String(id).padStart(4, '0')}`;

export const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

/* Texto oscuro sobre los tipos claros (Eléctrico, Hielo...) para que se lea bien */
export function colorTexto(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 165 ? '#1b1d27' : '#ffffff';
}
