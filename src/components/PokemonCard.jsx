import React from 'react';
import './PokemonCard.css';

function PokemonCard({ pokemon, selectPokemon }) {
     console.log('selectPokemon prop:', selectPokemon);

  return pokemon?.id ? (
    <li className="pokemon-card" onClick={() => selectPokemon(pokemon)}>
      <h2 className="pokemon-name">
        {pokemon.id.toString().padStart(3, '0')} {pokemon.name}
      </h2>

      <img
        src={pokemon.sprites.front_default}
        alt="pokemon img"
        className="pokemon-img"
      />

      <h3 className="text">HP: {pokemon.stats[0]?.base_stat}</h3>
      
    </li>
  ) : (
    <p className="loading">Cargando pokémones...</p>
  );
}

export default PokemonCard;

