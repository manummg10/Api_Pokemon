import React, { useState } from 'react';
import './GetForm.css';

function GetForm(props) {
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(10);

  const handleFromInput = (e) => {
    setFrom(Number(e.target.value));
  };

  const handleToInput = (e) => {
    setTo(Number(e.target.value));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    props.getPokemons(from, to, true); // Llama al método de PokemonList para cargar nuevos
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset>
        <label htmlFor="from-pokemon">Del: 1</label>
        <input
          type="number"
          id="from-pokemon"
          min={1}
          value={from}
          onChange={handleFromInput}
        />
      </fieldset>

      <fieldset>
        <label htmlFor="to-pokemon">Al: 1025</label>
        <input
          type="number"
          id="to-pokemon"
          min={from}
          value={to}
          onChange={handleToInput}
        />
      </fieldset>

      <button type="submit">Get Pokemon!</button>
    </form>
  );
}

export default GetForm;
