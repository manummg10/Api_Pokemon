import React, { useState, useRef, useEffect } from 'react';
import './App.css';
import PokemonDetails from './components/PokemonDetails';
import PokemonList from './components/PokemonList';

function App() {
  const [selectPokemon, setSelectedPokemon] = useState();
  const detailsRef = useRef(null); 

  useEffect(() => {
    if (selectPokemon && detailsRef.current) {
      detailsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectPokemon]); 

  return (
    <>
      <img
        src="/PokeManu-4-8-2025.png"
        alt="Pokemon Logo"
        className="pokemon-logo"
      />

      {selectPokemon && (
        <div ref={detailsRef}>
          <h2 className="select">Pokémon Seleccionado</h2>
          <PokemonDetails pokemon={selectPokemon} />
        </div>
      )}

      <PokemonList selectPokemon={setSelectedPokemon} />
    </>
  );
}

export default App;

