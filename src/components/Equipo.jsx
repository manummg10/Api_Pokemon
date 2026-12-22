import './Equipo.css';
import { useEffect, useState } from 'react';
import { pedir, multiplicadoresDefensa } from '../api';
import { TIPOS, TOTAL_POKEMON, formatearNombre } from '../datos';
import { MAX_EQUIPO, aleatorio } from '../hooks';
import PokemonCard from './PokemonCard';
import TipoBadge from './TipoBadge';

function Analisis({ ids }) {
  const clave = ids.join(',');
  const [estado, setEstado] = useState({ clave: '', datos: null });

  useEffect(() => {
    let activo = true;
    const lista = clave.split(',').map(Number);
    Promise.all(
      lista.map(async (id) => {
        const p = await pedir(`/pokemon/${id}`);
        const tipos = p.types.map((t) => t.type.name);
        return {
          tipos,
          total: p.stats.reduce((s, x) => s + x.base_stat, 0),
          mult: await multiplicadoresDefensa(tipos),
        };
      }),
    ).then(
      (datos) => activo && setEstado({ clave, datos }),
      () => activo && setEstado({ clave, datos: null }),
    );
    return () => {
      activo = false;
    };
  }, [clave]);

  if (estado.clave !== clave || !estado.datos) {
    return <p className="analisis-cargando">Analizando tu equipo…</p>;
  }

  const miembros = estado.datos;
  const tiposEquipo = [...new Set(miembros.flatMap((m) => m.tipos))];
  const media = Math.round(miembros.reduce((s, m) => s + m.total, 0) / miembros.length);
  const resumen = Object.keys(TIPOS).map((t) => ({
    tipo: t,
    debiles: miembros.filter((m) => (m.mult[t] ?? 1) > 1).length,
    resisten: miembros.filter((m) => (m.mult[t] ?? 1) < 1).length,
  }));
  const peligros = resumen
    .filter((r) => r.debiles >= 2 && r.debiles > r.resisten)
    .sort((a, b) => b.debiles - a.debiles);
  const fuertes = resumen.filter((r) => r.resisten >= 2 && r.debiles === 0).sort((a, b) => b.resisten - a.resisten);

  return (
    <div className="analisis">
      <div className="analisis-bloque">
        <span className="analisis-titulo">Tipos en el equipo</span>
        <div className="tipos tipos-izquierda">
          {tiposEquipo.map((t) => (
            <TipoBadge key={t} tipo={t} />
          ))}
        </div>
      </div>
      <div className="analisis-bloque">
        <span className="analisis-titulo">Media de estadísticas</span>
        <strong className="analisis-cifra">{media}</strong>
      </div>
      <div className="analisis-bloque analisis-ancho">
        <span className="analisis-titulo">⚠️ Puntos débiles</span>
        {peligros.length ? (
          <ul className="analisis-lista">
            {peligros.map((r) => (
              <li key={r.tipo}>
                <TipoBadge tipo={r.tipo} />
                <span>
                  {r.debiles} de {miembros.length} débiles
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p>¡Equipo equilibrado! Ningún tipo pone en apuros a varios miembros a la vez.</p>
        )}
      </div>
      {fuertes.length > 0 && (
        <div className="analisis-bloque analisis-ancho">
          <span className="analisis-titulo">🛡️ Bien cubierto contra</span>
          <div className="tipos tipos-izquierda">
            {fuertes.map((r) => (
              <TipoBadge key={r.tipo} tipo={r.tipo} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Equipo({ equipo, indice, onAbrir, onIrPokedex }) {
  const entradas = new Map((indice ?? []).map((p) => [p.id, p]));
  const nombres = new Map((indice ?? []).map((p) => [p.id, p.nombre]));
  const huecos = MAX_EQUIPO - equipo.equipo.length;

  const equipoAleatorio = () => {
    const ids = new Set();
    while (ids.size < MAX_EQUIPO) ids.add(aleatorio(1, TOTAL_POKEMON));
    equipo.reemplazar([...ids]);
  };

  const vaciar = () => {
    if (window.confirm('¿Vaciar tu equipo?')) equipo.reemplazar([]);
  };

  return (
    <section className="equipo" aria-labelledby="titulo-equipo">
      <div className="seccion-cabecera">
        <div>
          <h2 id="titulo-equipo" className="seccion-titulo">
            Mi equipo <span>{equipo.equipo.length}/{MAX_EQUIPO}</span>
          </h2>
          <p className="seccion-texto">Abre la ficha de cualquier Pokémon y pulsa «Añadir al equipo». Se guarda en este navegador.</p>
        </div>
        <div className="seccion-acciones">
          <button type="button" className="boton-dado" onClick={equipoAleatorio}>
            🎲 Equipo aleatorio
          </button>
          {equipo.equipo.length > 0 && (
            <button type="button" className="boton-secundario" onClick={vaciar}>
              Vaciar
            </button>
          )}
        </div>
      </div>

      <ul className="equipo-huecos">
        {equipo.equipo.map((id) => (
          <li key={id} className="equipo-miembro">
            <ul>
              <PokemonCard pokemon={entradas.get(id) ?? { id, nombre: `pokémon ${id}` }} onAbrir={onAbrir} />
            </ul>
            <button
              type="button"
              className="quitar-miembro"
              onClick={() => equipo.quitar(id)}
              aria-label={`Quitar a ${formatearNombre(nombres.get(id) ?? '')} del equipo`}
            >
              ✕
            </button>
          </li>
        ))}
        {Array.from({ length: huecos }, (_, i) => (
          <li key={`hueco-${i}`}>
            <button type="button" className="hueco" onClick={onIrPokedex}>
              <span className="hueco-icono" aria-hidden="true" />
              <span>Hueco libre</span>
              <small>Buscar Pokémon</small>
            </button>
          </li>
        ))}
      </ul>

      {equipo.equipo.length > 0 && <Analisis ids={equipo.equipo} />}
    </section>
  );
}

export default Equipo;
