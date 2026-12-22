import { TIPOS, colorTexto } from '../datos';

function TipoBadge({ tipo, grande = false }) {
  const info = TIPOS[tipo] ?? { nombre: tipo, color: '#777' };
  return (
    <span
      className={grande ? 'tipo tipo-grande' : 'tipo'}
      style={{ background: info.color, color: colorTexto(info.color) }}
    >
      {info.nombre}
    </span>
  );
}

export default TipoBadge;
