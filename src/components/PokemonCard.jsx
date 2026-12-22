import './PokemonCard.css';
import { useRecurso, imagenOficial } from '../api';
import { TIPOS, etiquetaForma, formatearNombre, formatearNumero } from '../datos';
import TipoBadge from './TipoBadge';

function PokemonCard({ pokemon, onAbrir, enEquipo = false }) {
  const { id, nombre, base = id, forma = null } = pokemon;
  const etiqueta = etiquetaForma(nombre, forma);
  const { datos, error, reintentar } = useRecurso(`/pokemon/${id}`);
  const tipos = datos?.types.map((t) => t.type.name) ?? [];
  const color = TIPOS[tipos[0]]?.color ?? '#3a3f55';
  const imagen = imagenOficial(datos);

  if (error) {
    return (
      <li className="tarjeta tarjeta-error">
        <span className="tarjeta-numero">{formatearNumero(base)}</span>
        <h3 className="tarjeta-nombre">{formatearNombre(nombre)}</h3>
        <p>No se pudo cargar.</p>
        <button type="button" className="boton-secundario" onClick={reintentar}>
          Reintentar
        </button>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        className="tarjeta"
        style={{ '--color-tipo': color }}
        onClick={() => onAbrir(id)}
        aria-label={`Ver ficha de ${formatearNombre(nombre)}${enEquipo ? ' (en tu equipo)' : ''}`}
      >
        <span className="tarjeta-numero">{formatearNumero(base)}</span>
        {etiqueta && <span className={`tarjeta-forma forma-${forma}`}>{etiqueta}</span>}
        {enEquipo && <span className="tarjeta-equipo" title="En tu equipo" />}
        <div className="tarjeta-imagen">
          {datos && imagen ? (
            <img src={imagen} alt="" width="160" height="160" loading="lazy" />
          ) : datos ? (
            <span className="sin-imagen" aria-hidden="true" />
          ) : (
            <span className="esqueleto esqueleto-circulo" />
          )}
        </div>
        <h3 className="tarjeta-nombre">{formatearNombre(nombre)}</h3>
        <div className="tipos">
          {datos ? (
            tipos.map((t) => <TipoBadge key={t} tipo={t} />)
          ) : (
            <span className="esqueleto esqueleto-linea" />
          )}
        </div>
      </button>
    </li>
  );
}

export default PokemonCard;
