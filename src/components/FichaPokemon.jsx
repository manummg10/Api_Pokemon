import './FichaPokemon.css';
import { useEffect, useRef, useState } from 'react';
import { useRecurso, imagenOficial, textoEnEspanol, idDesdeUrl, arteDesdeId, multiplicadoresDefensa } from '../api';
import { TIPOS, ESTADISTICAS, TOTAL_POKEMON, etiquetaForma, formatearNombre, formatearNumero } from '../datos';
import TipoBadge from './TipoBadge';

function etapasEvolucion(cadena) {
  const niveles = [];
  const recorrer = (nodo, nivel) => {
    const id = idDesdeUrl(nodo.species.url);
    if (id <= TOTAL_POKEMON) {
      niveles[nivel] = niveles[nivel] || [];
      niveles[nivel].push({ id, nombre: nodo.species.name });
    }
    nodo.evolves_to.forEach((hijo) => recorrer(hijo, nivel + 1));
  };
  recorrer(cadena.chain, 0);
  return niveles.filter(Boolean);
}

const colorEstadistica = (valor) => {
  if (valor < 50) return '#f26b6b';
  if (valor < 80) return '#f5a524';
  if (valor < 110) return '#f2d94e';
  if (valor < 140) return '#5fd27a';
  return '#3cc9c0';
};

function Habilidad({ habilidad, oculta }) {
  const { datos } = useRecurso(habilidad.url);
  const nombre = datos ? textoEnEspanol(datos.names, 'name') : formatearNombre(habilidad.name);
  return (
    <li>
      {nombre || formatearNombre(habilidad.name)}
      {oculta && <span className="etiqueta-oculta">oculta</span>}
    </li>
  );
}

function Efectividad({ tipos }) {
  const clave = tipos.join(',');
  const [estado, setEstado] = useState({ clave: '', mult: null });

  useEffect(() => {
    let activo = true;
    multiplicadoresDefensa(clave.split(',')).then(
      (mult) => activo && setEstado({ clave, mult }),
      () => activo && setEstado({ clave, mult: null }),
    );
    return () => {
      activo = false;
    };
  }, [clave]);

  if (estado.clave !== clave || !estado.mult) return null;
  const grupos = [
    { titulo: 'Débil contra', filtro: (m) => m > 1 },
    { titulo: 'Resistente a', filtro: (m) => m > 0 && m < 1 },
    { titulo: 'Inmune a', filtro: (m) => m === 0 },
  ];

  return (
    <>
      <h3 className="ficha-subtitulo">Efectividad de tipos</h3>
      <div className="efectividad">
        {grupos.map(({ titulo, filtro }) => {
          const lista = Object.entries(estado.mult)
            .filter(([t, m]) => TIPOS[t] && filtro(m))
            .sort((a, b) => b[1] - a[1]);
          if (!lista.length) return null;
          return (
            <div key={titulo} className="efectividad-grupo">
              <span className="efectividad-titulo">{titulo}</span>
              <div className="efectividad-tipos">
                {lista.map(([t, m]) => (
                  <span key={t} className="efectividad-item">
                    <TipoBadge tipo={t} />
                    <small>×{String(m).replace('.', ',')}</small>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function Contenido({ id, onNavegar, equipo, entradas }) {
  const pokemon = useRecurso(`/pokemon/${id}`);
  const especie = useRecurso(pokemon.datos?.species?.url ?? null);
  const evolucion = useRecurso(especie.datos?.evolution_chain?.url ?? null);
  const [shiny, setShiny] = useState(false);

  if (pokemon.error) {
    return (
      <div className="ficha-estado">
        <p>No se pudo cargar este Pokémon. Revisa tu conexión.</p>
        <button type="button" className="boton-principal" onClick={pokemon.reintentar}>
          Reintentar
        </button>
      </div>
    );
  }

  const datos = pokemon.datos;
  if (!datos) {
    return (
      <div className="ficha-cuerpo" aria-busy="true">
        <div className="ficha-visual">
          <span className="esqueleto esqueleto-arte" />
        </div>
        <div className="ficha-info">
          <span className="esqueleto esqueleto-titulo" />
          <span className="esqueleto esqueleto-bloque" />
          <span className="esqueleto esqueleto-bloque" />
        </div>
      </div>
    );
  }

  const tipos = datos.types.map((t) => t.type.name);
  const color = TIPOS[tipos[0]]?.color ?? '#555';
  const entrada = entradas.get(datos.id);
  const esForma = Boolean(entrada?.forma) || datos.id > TOTAL_POKEMON;
  const nombreEspecie = (especie.datos && textoEnEspanol(especie.datos.names, 'name')) || '';
  const nombre = esForma || !nombreEspecie ? formatearNombre(datos.name) : nombreEspecie;
  const etiqueta = entrada ? etiquetaForma(entrada.nombre, entrada.forma) : '';
  const numeroEspecie = idDesdeUrl(datos.species.url);
  const formas = (especie.datos?.varieties ?? [])
    .map((v) => ({ id: idDesdeUrl(v.pokemon.url), nombre: v.pokemon.name, normal: v.is_default }))
    .filter((v) => v.normal || entradas.has(v.id));
  const arte = imagenOficial(datos, shiny);
  const categoria = especie.datos ? textoEnEspanol(especie.datos.genera, 'genus') : '';
  const descripcion = especie.datos ? textoEnEspanol(especie.datos.flavor_text_entries, 'flavor_text') : '';
  const total = datos.stats.reduce((suma, s) => suma + s.base_stat, 0);
  const etapas = evolucion.datos ? etapasEvolucion(evolucion.datos) : [];
  const grito = datos.cries?.latest || datos.cries?.legacy;

  const reproducirGrito = () => {
    const audio = new Audio(grito);
    audio.volume = 0.4;
    audio.play().catch(() => {});
  };

  return (
    <div className="ficha-cuerpo" style={{ '--color-tipo': color }}>
      <div className="ficha-visual">
        <span className="ficha-numero">{formatearNumero(numeroEspecie)}</span>
        {etiqueta && <span className={`ficha-forma forma-${entrada.forma}`}>{etiqueta}</span>}
        {arte ? (
          <img
            className="ficha-arte"
            src={arte}
            alt={`${nombre}${shiny ? ' variocolor' : ''}`}
            width="320"
            height="320"
          />
        ) : (
          <span className="ficha-arte sin-imagen" role="img" aria-label={`Sin imagen de ${nombre}`} />
        )}
        <div className="ficha-acciones">
          <button
            type="button"
            className={shiny ? 'chip chip-activo' : 'chip'}
            aria-pressed={shiny}
            onClick={() => setShiny((v) => !v)}
          >
            ✨ Variocolor
          </button>
          {grito && (
            <button type="button" className="chip" onClick={reproducirGrito}>
              🔊 Grito
            </button>
          )}
        </div>
        <button
          type="button"
          className={equipo.tiene(datos.id) ? 'boton-equipo boton-equipo-dentro' : 'boton-equipo'}
          onClick={() => equipo.alternar(datos.id)}
          disabled={!equipo.tiene(datos.id) && equipo.lleno}
        >
          {equipo.tiene(datos.id)
            ? '✓ En tu equipo · quitar'
            : equipo.lleno
              ? 'Equipo completo (6/6)'
              : `＋ Añadir al equipo (${equipo.equipo.length}/6)`}
        </button>
      </div>

      <div className="ficha-info">
        <h2 id="ficha-titulo" className="ficha-nombre">{nombre}</h2>
        {categoria && <p className="ficha-categoria">{categoria}</p>}
        <div className="tipos">
          {tipos.map((t) => (
            <TipoBadge key={t} tipo={t} grande />
          ))}
        </div>

        {descripcion && <p className="ficha-descripcion">{descripcion}</p>}

        <dl className="ficha-datos">
          <div>
            <dt>Altura</dt>
            <dd>{(datos.height / 10).toLocaleString('es-ES')} m</dd>
          </div>
          <div>
            <dt>Peso</dt>
            <dd>{(datos.weight / 10).toLocaleString('es-ES')} kg</dd>
          </div>
          <div className="ficha-habilidades">
            <dt>Habilidades</dt>
            <dd>
              <ul>
                {datos.abilities.map((a) => (
                  <Habilidad key={a.ability.name} habilidad={a.ability} oculta={a.is_hidden} />
                ))}
              </ul>
            </dd>
          </div>
        </dl>

        <h3 className="ficha-subtitulo">Estadísticas base</h3>
        <ul className="estadisticas">
          {datos.stats.map((s) => (
            <li key={s.stat.name}>
              <span className="estadistica-nombre">{ESTADISTICAS[s.stat.name] ?? s.stat.name}</span>
              <span className="estadistica-valor">{s.base_stat}</span>
              <span className="estadistica-barra">
                <span
                  style={{
                    width: `${Math.min(100, (s.base_stat / 200) * 100)}%`,
                    background: colorEstadistica(s.base_stat),
                  }}
                />
              </span>
            </li>
          ))}
          <li className="estadistica-total">
            <span className="estadistica-nombre">Total</span>
            <span className="estadistica-valor">{total}</span>
          </li>
        </ul>

        <Efectividad tipos={tipos} />

        {formas.length > 1 && (
          <>
            <h3 className="ficha-subtitulo">Formas</h3>
            <div className="formas">
              {formas.map((f) => (
                <button
                  type="button"
                  key={f.id}
                  className={f.id === datos.id ? 'evolucion evolucion-actual' : 'evolucion'}
                  onClick={() => onNavegar(f.id)}
                  aria-current={f.id === datos.id ? 'true' : undefined}
                >
                  <img
                    src={arteDesdeId(f.id)}
                    alt=""
                    width="72"
                    height="72"
                    loading="lazy"
                    onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
                  />
                  <span>{f.normal ? 'Normal' : formatearNombre(f.nombre.replace(`${especie.datos.name}-`, ''))}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {etapas.length > 1 && (
          <>
            <h3 className="ficha-subtitulo">Evoluciones</h3>
            <ol className="evoluciones">
              {etapas.map((nivel, i) => (
                <li key={i} className="evolucion-nivel">
                  {nivel.map((p) => (
                    <button
                      type="button"
                      key={p.id}
                      className={p.id === datos.id ? 'evolucion evolucion-actual' : 'evolucion'}
                      onClick={() => onNavegar(p.id)}
                      aria-current={p.id === datos.id ? 'true' : undefined}
                    >
                      <img src={arteDesdeId(p.id)} alt="" width="72" height="72" loading="lazy" />
                      <span>{formatearNombre(p.nombre)}</span>
                    </button>
                  ))}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}

function FichaPokemon({ id, onCerrar, onNavegar, equipo, indice }) {
  const dialogo = useRef(null);

  useEffect(() => {
    const d = dialogo.current;
    if (d && !d.open) d.showModal();
  }, []);

  useEffect(() => {
    if (dialogo.current) dialogo.current.scrollTop = 0;
  }, [id]);

  const cerrar = () => dialogo.current?.close();
  /* Anterior / siguiente siguiendo el orden de la Pokédex (formas incluidas) */
  const entradas = new Map(indice.map((p) => [p.id, p]));
  const posicion = indice.findIndex((p) => p.id === id);
  const anterior = posicion > 0 ? indice[posicion - 1].id : null;
  const siguiente = posicion >= 0 && posicion < indice.length - 1 ? indice[posicion + 1].id : null;
  const nombreDe = (x) => formatearNombre(entradas.get(x)?.nombre ?? '');

  /* Flechas para pasar de Pokémon; se escucha en la ventana para no depender del foco */
  useEffect(() => {
    const alPulsarTecla = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft' && anterior) onNavegar(anterior);
      if (e.key === 'ArrowRight' && siguiente) onNavegar(siguiente);
    };
    window.addEventListener('keydown', alPulsarTecla);
    return () => window.removeEventListener('keydown', alPulsarTecla);
  }, [anterior, siguiente, onNavegar]);

  return (
    <dialog
      ref={dialogo}
      className="ficha"
      aria-labelledby="ficha-titulo"
      onClose={onCerrar}
      onClick={(e) => e.target === e.currentTarget && cerrar()}
    >
      <div className="ficha-marco">
        <div className="ficha-barra">
          <button
            type="button"
            className="boton-nav"
            onClick={() => onNavegar(anterior)}
            disabled={!anterior}
          >
            ← <span className="boton-nav-texto">{anterior ? nombreDe(anterior) : ''}</span>
          </button>
          <button
            type="button"
            className="boton-nav"
            onClick={() => onNavegar(siguiente)}
            disabled={!siguiente}
          >
            <span className="boton-nav-texto">{siguiente ? nombreDe(siguiente) : ''}</span> →
          </button>
          <button type="button" className="boton-cerrar" onClick={cerrar} aria-label="Cerrar ficha">
            ✕
          </button>
        </div>
        <Contenido key={id} id={id} onNavegar={onNavegar} equipo={equipo} entradas={entradas} />
      </div>
    </dialog>
  );
}

export default FichaPokemon;
