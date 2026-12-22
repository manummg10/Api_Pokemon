import { useEffect, useMemo, useRef, useState } from 'react';
import { obtenerIdsDeTipo } from '../api';
import { FORMAS, GENERACIONES, TIPOS, colorTexto, normalizar } from '../datos';
import PokemonCard from './PokemonCard';
import Cargando from './Cargando';

const POR_PAGINA = 30;

const ORDENES = {
  numero: { nombre: 'Nº ascendente', fn: (a, b) => a.base - b.base || a.id - b.id },
  'numero-desc': { nombre: 'Nº descendente', fn: (a, b) => b.base - a.base || a.id - b.id },
  nombre: { nombre: 'Nombre A–Z', fn: (a, b) => a.nombre.localeCompare(b.nombre) },
  'nombre-desc': { nombre: 'Nombre Z–A', fn: (a, b) => b.nombre.localeCompare(a.nombre) },
};

function Pokedex({ indice, errorIndice, onReintentarIndice, onAbrir, enEquipo }) {
  const [busqueda, setBusqueda] = useState('');
  const [generacion, setGeneracion] = useState(0);
  const [orden, setOrden] = useState('numero');
  const [forma, setForma] = useState('');
  const [tipo, setTipo] = useState('');
  const [idsTipo, setIdsTipo] = useState({ tipo: '', ids: null, error: false });
  const [intentoTipo, setIntentoTipo] = useState(0);
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const centinela = useRef(null);

  useEffect(() => {
    if (!tipo) return undefined;
    let activo = true;
    obtenerIdsDeTipo(tipo).then(
      (ids) => activo && setIdsTipo({ tipo, ids, error: false }),
      () => activo && setIdsTipo({ tipo, ids: null, error: true }),
    );
    return () => {
      activo = false;
    };
  }, [tipo, intentoTipo]);

  const tipoListo = !tipo || idsTipo.tipo === tipo;
  const errorTipo = Boolean(tipo) && idsTipo.tipo === tipo && idsTipo.error;

  const resultados = useMemo(() => {
    if (!indice) return [];
    const gen = GENERACIONES.find((g) => g.id === generacion);
    const texto = normalizar(busqueda).replace(/^#/, '').replace(/\s+/g, '-');
    const numero = /^\d+$/.test(texto) ? Number(texto) : null;
    const filtroTipo = tipo && idsTipo.tipo === tipo ? idsTipo.ids : null;

    return indice
      .filter((p) => {
        if (gen && (p.base < gen.desde || p.base > gen.hasta)) return false;
        if (forma === 'especies' && p.forma) return false;
        if (forma && forma !== 'especies' && p.forma !== forma) return false;
        if (filtroTipo && !filtroTipo.has(p.id)) return false;
        if (!texto) return true;
        if (numero !== null) return p.base === numero || String(p.base).startsWith(texto);
        return p.nombre.includes(texto);
      })
      .sort(ORDENES[orden].fn);
  }, [indice, busqueda, generacion, tipo, idsTipo, orden, forma]);

  const hayMas = resultados.length > visibles;

  /* Scroll infinito: al acercarse al final se cargan más tarjetas solas */
  useEffect(() => {
    const el = centinela.current;
    if (!el || !hayMas || !('IntersectionObserver' in window)) return undefined;
    const observador = new IntersectionObserver(
      ([entrada]) => entrada.isIntersecting && setVisibles((v) => v + POR_PAGINA),
      { rootMargin: '700px 0px' },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, [hayMas, visibles]);

  const reiniciarPaginas = () => setVisibles(POR_PAGINA);
  const hayFiltros = busqueda || generacion || tipo || forma;
  const quitarFiltros = () => {
    setBusqueda('');
    setGeneracion(0);
    setTipo('');
    setForma('');
    reiniciarPaginas();
  };

  const sorprendeme = () => {
    const lista = resultados.length ? resultados : indice;
    if (lista?.length) onAbrir(lista[Math.floor(Math.random() * lista.length)].id);
  };

  const cargando = (!indice && !errorIndice) || !tipoListo;

  return (
    <>
      <section className="filtros" aria-label="Buscar y filtrar">
        <div className="filtros-fila">
          <label className="buscador">
            <span className="sr-only">Buscar Pokémon por nombre o número</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 2a8 8 0 0 1 6.32 12.9l5.39 5.4-1.42 1.4-5.39-5.38A8 8 0 1 1 10 2Zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z" />
            </svg>
            <input
              type="search"
              placeholder="Nombre o número (ej. pikachu, 25)"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                reiniciarPaginas();
              }}
            />
          </label>

          <label className="selector">
            <span className="sr-only">Generación</span>
            <select
              value={generacion}
              onChange={(e) => {
                setGeneracion(Number(e.target.value));
                reiniciarPaginas();
              }}
            >
              <option value={0}>Todas las gen.</option>
              {GENERACIONES.map((g) => (
                <option key={g.id} value={g.id}>
                  Gen {g.id} · {g.nombre}
                </option>
              ))}
            </select>
          </label>

          <label className="selector">
            <span className="sr-only">Formas</span>
            <select
              value={forma}
              onChange={(e) => {
                setForma(e.target.value);
                reiniciarPaginas();
              }}
            >
              <option value="">Especies y formas</option>
              {Object.entries(FORMAS).map(([clave, nombre]) => (
                <option key={clave} value={clave}>
                  {nombre}
                </option>
              ))}
            </select>
          </label>

          <label className="selector">
            <span className="sr-only">Ordenar</span>
            <select
              value={orden}
              onChange={(e) => {
                setOrden(e.target.value);
                reiniciarPaginas();
              }}
            >
              {Object.entries(ORDENES).map(([clave, o]) => (
                <option key={clave} value={clave}>
                  {o.nombre}
                </option>
              ))}
            </select>
          </label>

          <button type="button" className="boton-dado" onClick={sorprendeme} disabled={!indice}>
            <span aria-hidden="true">🎲</span> Sorpréndeme
          </button>
        </div>

        <div className="chips-tipos" role="group" aria-label="Filtrar por tipo">
          <button
            type="button"
            className={!tipo ? 'chip-tipo chip-tipo-activo' : 'chip-tipo'}
            aria-pressed={!tipo}
            onClick={() => {
              setTipo('');
              reiniciarPaginas();
            }}
          >
            Todos
          </button>
          {Object.entries(TIPOS).map(([clave, info]) => (
            <button
              type="button"
              key={clave}
              className={tipo === clave ? 'chip-tipo chip-tipo-activo' : 'chip-tipo'}
              style={{ '--c': info.color, '--t': colorTexto(info.color) }}
              aria-pressed={tipo === clave}
              onClick={() => {
                setTipo(tipo === clave ? '' : clave);
                reiniciarPaginas();
              }}
            >
              {info.nombre}
            </button>
          ))}
        </div>
      </section>

      <div className="resumen" aria-live="polite">
        {cargando ? (
          <span>Cargando Pokédex…</span>
        ) : (
          <span>
            <strong>{resultados.length}</strong> {forma && forma !== 'especies' ? 'formas' : 'Pokémon'}
            {!forma && resultados.some((p) => p.forma) && (
              <span className="resumen-detalle">
                {' '}· {resultados.filter((p) => !p.forma).length} especies + {resultados.filter((p) => p.forma).length} formas especiales
              </span>
            )}
          </span>
        )}
        {hayFiltros ? (
          <button type="button" className="enlace" onClick={quitarFiltros}>
            Quitar filtros
          </button>
        ) : null}
      </div>

      {errorIndice || errorTipo ? (
        <div className="estado">
          <p>No se pudo conectar con la PokeAPI. Comprueba tu conexión e inténtalo de nuevo.</p>
          <button
            type="button"
            className="boton-principal"
            onClick={() => {
              if (errorIndice) onReintentarIndice();
              else {
                setIdsTipo({ tipo: '', ids: null, error: false });
                setIntentoTipo((n) => n + 1);
              }
            }}
          >
            Reintentar
          </button>
        </div>
      ) : cargando ? (
        <Cargando texto="Abriendo la Pokédex…" />
      ) : resultados.length === 0 ? (
        <div className="estado">
          <p>
            Ningún Pokémon coincide con <strong>“{busqueda || 'estos filtros'}”</strong>.
          </p>
          <button type="button" className="boton-principal" onClick={quitarFiltros}>
            Quitar filtros
          </button>
        </div>
      ) : (
        <>
          <ul className="rejilla">
            {resultados.slice(0, visibles).map((p) => (
              <PokemonCard key={p.id} pokemon={p} onAbrir={onAbrir} enEquipo={enEquipo(p.id)} />
            ))}
          </ul>
          {hayMas && (
            <div className="mas" ref={centinela}>
              <button type="button" className="boton-principal" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
                Ver más Pokémon
                <small>quedan {resultados.length - visibles}</small>
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}

export default Pokedex;
