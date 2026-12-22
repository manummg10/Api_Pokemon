import './Juego.css';
import { useCallback, useEffect, useState } from 'react';
import { arteDesdeId } from '../api';
import { GENERACIONES, TOTAL_POKEMON, formatearNombre } from '../datos';
import { aleatorio, useGuardado } from '../hooks';
import Cargando from './Cargando';

function crearRonda(indice, generacion) {
  const gen = GENERACIONES.find((g) => g.id === generacion);
  const desde = gen?.desde ?? 1;
  const hasta = gen?.hasta ?? TOTAL_POKEMON;
  const ids = new Set();
  while (ids.size < 4) ids.add(aleatorio(desde, hasta));
  const opciones = [...ids];
  const correcto = opciones[0];
  for (let i = opciones.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opciones[i], opciones[j]] = [opciones[j], opciones[i]];
  }
  const nombre = (id) => formatearNombre(indice.find((p) => p.id === id)?.nombre ?? String(id));
  return { correcto, opciones: opciones.map((id) => ({ id, nombre: nombre(id) })) };
}

function Juego({ indice, onAbrir }) {
  const [generacion, setGeneracion] = useState(0);
  const [ronda, setRonda] = useState(null);
  const [elegido, setElegido] = useState(null);
  const [imagenLista, setImagenLista] = useState(false);
  const [racha, setRacha] = useState(0);
  const [marcador, setMarcador] = useState({ aciertos: 0, jugadas: 0 });
  const [mejor, setMejor] = useGuardado('pokemanu-mejor-racha', 0);

  const nueva = useCallback(
    (gen) => {
      setRonda(crearRonda(indice, gen));
      setElegido(null);
      setImagenLista(false);
    },
    [indice],
  );

  useEffect(() => {
    if (indice && !ronda) nueva(generacion);
  }, [indice, ronda, generacion, nueva]);

  /* Teclas 1-4 para responder y Enter / espacio para pasar a la siguiente */
  useEffect(() => {
    const alPulsar = (e) => {
      if (!ronda || e.target.closest('select, input')) return;
      if (elegido === null && imagenLista && /^[1-4]$/.test(e.key)) {
        responder(ronda.opciones[Number(e.key) - 1].id);
      } else if (elegido !== null && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nueva(generacion);
      }
    };
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  });

  if (!indice || !ronda) return <Cargando texto="Preparando el juego…" />;

  const respondido = elegido !== null;
  const acierto = elegido === ronda.correcto;
  const nombreCorrecto = ronda.opciones.find((o) => o.id === ronda.correcto).nombre;

  function responder(id) {
    if (respondido) return;
    setElegido(id);
    const bien = id === ronda.correcto;
    setMarcador((m) => ({ aciertos: m.aciertos + (bien ? 1 : 0), jugadas: m.jugadas + 1 }));
    if (bien) {
      const nuevaRacha = racha + 1;
      setRacha(nuevaRacha);
      if (nuevaRacha > mejor) setMejor(nuevaRacha);
    } else {
      setRacha(0);
    }
  }

  return (
    <section className="juego" aria-labelledby="titulo-juego">
      <div className="seccion-cabecera">
        <div>
          <h2 id="titulo-juego" className="seccion-titulo">¿Quién es ese Pokémon?</h2>
          <p className="seccion-texto">Adivina el Pokémon por su silueta. Puedes responder con las teclas 1–4.</p>
        </div>
        <label className="selector">
          <span className="sr-only">Generación del juego</span>
          <select
            value={generacion}
            onChange={(e) => {
              const g = Number(e.target.value);
              setGeneracion(g);
              setRacha(0);
              nueva(g);
            }}
          >
            <option value={0}>Todas las generaciones</option>
            {GENERACIONES.map((g) => (
              <option key={g.id} value={g.id}>
                Gen {g.id} · {g.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="marcador" aria-live="polite">
        <div>
          <span>Racha</span>
          <strong>🔥 {racha}</strong>
        </div>
        <div>
          <span>Récord</span>
          <strong>🏆 {mejor}</strong>
        </div>
        <div>
          <span>Aciertos</span>
          <strong>
            {marcador.aciertos}/{marcador.jugadas}
          </strong>
        </div>
      </div>

      <div className={`escenario${respondido ? (acierto ? ' escenario-bien' : ' escenario-mal') : ''}`}>
        <div className="escenario-rayos" aria-hidden="true" />
        {!imagenLista && <span className="pokeball-giro escenario-cargando" aria-hidden="true" />}
        <img
          key={ronda.correcto}
          src={arteDesdeId(ronda.correcto)}
          alt={respondido ? nombreCorrecto : 'Silueta de un Pokémon misterioso'}
          className={respondido ? 'silueta revelada' : 'silueta'}
          width="300"
          height="300"
          draggable="false"
          onLoad={() => setImagenLista(true)}
          onError={() => nueva(generacion)}
          style={{ opacity: imagenLista ? 1 : 0 }}
        />
        {respondido && (
          <p className="escenario-mensaje">
            {acierto ? '¡Correcto! Es ' : '¡Oh no! Era '}
            <strong>{nombreCorrecto}</strong>
          </p>
        )}
      </div>

      <div className="opciones">
        {ronda.opciones.map((o, i) => {
          let clase = 'opcion';
          if (respondido && o.id === ronda.correcto) clase += ' opcion-correcta';
          else if (respondido && o.id === elegido) clase += ' opcion-incorrecta';
          return (
            <button
              type="button"
              key={o.id}
              className={clase}
              onClick={() => responder(o.id)}
              disabled={respondido || !imagenLista}
            >
              <kbd>{i + 1}</kbd> {o.nombre}
            </button>
          );
        })}
      </div>

      {respondido && (
        <div className="juego-siguiente">
          <button type="button" className="boton-principal" onClick={() => nueva(generacion)} autoFocus>
            Siguiente Pokémon →
          </button>
          <button type="button" className="enlace" onClick={() => onAbrir(ronda.correcto)}>
            Ver ficha de {nombreCorrecto}
          </button>
        </div>
      )}
    </section>
  );
}

export default Juego;
