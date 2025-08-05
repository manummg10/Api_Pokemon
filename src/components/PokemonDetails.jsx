import './PokemonDetails.css';
function PokemonDetails({ pokemon }) {
  if (!pokemon) return null;

  return (
    <section className="selected-pokemon">
      <div className="pokemon-container">
        <h2 className="text">{pokemon.name}</h2>
        <img
          src={pokemon.sprites.front_default}
          alt="pokemon img"
          className="pokemon-img"
        />
        <h3>HP: {pokemon.stats[0]?.base_stat}</h3>
      </div>
    </section>
  );
}

export default PokemonDetails;
