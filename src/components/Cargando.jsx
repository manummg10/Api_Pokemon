function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="cargando" role="status">
      <span className="pokeball-giro" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  );
}

export default Cargando;
