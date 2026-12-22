import { useEffect, useState } from 'react';
import './App.css';
import { obtenerIndice } from './api';
import { useEquipo } from './hooks';
import Pokedex from './components/Pokedex';
import Equipo from './components/Equipo';
import Juego from './components/Juego';
import FichaPokemon from './components/FichaPokemon';

const VISTAS = [
  { id: 'pokedex', nombre: 'Pokédex', icono: '📕' },
  { id: 'equipo', nombre: 'Mi equipo', icono: '⚔️' },
  { id: 'juego', nombre: '¿Quién es ese Pokémon?', corto: 'Juego', icono: '❓' },
];

const vistaDesdeHash = () => {
  const hash = window.location.hash.replace('#', '');
  return VISTAS.some((v) => v.id === hash) ? hash : 'pokedex';
};

function App() {
  const [indice, setIndice] = useState(null);
  const [errorIndice, setErrorIndice] = useState(false);
  const [intentoIndice, setIntentoIndice] = useState(0);
  const [vista, setVista] = useState(vistaDesdeHash);
  const [seleccionado, setSeleccionado] = useState(null);
  const equipo = useEquipo();

  useEffect(() => {
    let activo = true;
    obtenerIndice().then(
      (lista) => activo && setIndice(lista),
      () => activo && setErrorIndice(true),
    );
    return () => {
      activo = false;
    };
  }, [intentoIndice]);

  useEffect(() => {
    const alCambiar = () => setVista(vistaDesdeHash());
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);

  const irA = (id) => {
    setVista(id);
    window.history.replaceState(null, '', id === 'pokedex' ? window.location.pathname : `#${id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalFormas = indice ? indice.filter((p) => p.forma).length : 0;

  return (
    <>
      <header className="cabecera">
        <img src="/PokeManu-4-8-2025.png" alt="PokeManu" className="logo" width="760" height="250" />
        <p className="lema">
          Los 1025 Pokémon{totalFormas ? ` y ${totalFormas} formas especiales` : ''}: busca, monta tu equipo y pon a prueba lo que sabes.
        </p>
        <nav className="pestanas" aria-label="Secciones">
          {VISTAS.map((v) => (
            <button
              type="button"
              key={v.id}
              className={vista === v.id ? 'pestana pestana-activa' : 'pestana'}
              aria-current={vista === v.id ? 'page' : undefined}
              onClick={() => irA(v.id)}
            >
              <span aria-hidden="true">{v.icono}</span>
              <span className="pestana-largo">{v.nombre}</span>
              {v.corto && <span className="pestana-corto">{v.corto}</span>}
              {v.id === 'equipo' && equipo.equipo.length > 0 && (
                <span className="pestana-contador">{equipo.equipo.length}</span>
              )}
            </button>
          ))}
        </nav>
      </header>

      <main className="contenido">
        {vista === 'pokedex' && (
          <Pokedex
            indice={indice}
            errorIndice={errorIndice}
            onReintentarIndice={() => {
              setErrorIndice(false);
              setIntentoIndice((n) => n + 1);
            }}
            onAbrir={setSeleccionado}
            enEquipo={equipo.tiene}
          />
        )}
        {vista === 'equipo' && (
          <Equipo equipo={equipo} indice={indice} onAbrir={setSeleccionado} onIrPokedex={() => irA('pokedex')} />
        )}
        {vista === 'juego' && <Juego indice={indice} onAbrir={setSeleccionado} />}
      </main>

      <footer className="pie">
        <p>
          Hecho por <a href="https://manuportfoliobeta.netlify.app/">Manu Moraira</a> con React y Vite · Datos de{' '}
          <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">PokeAPI</a>
        </p>
        <p className="pie-legal">
          Pokémon y sus nombres son marcas registradas de Nintendo, Game Freak y The Pokémon Company. Proyecto personal sin ánimo de lucro.
        </p>
      </footer>

      {seleccionado && indice && (
        <FichaPokemon
          id={seleccionado}
          indice={indice}
          equipo={equipo}
          onCerrar={() => setSeleccionado(null)}
          onNavegar={setSeleccionado}
        />
      )}
    </>
  );
}

export default App;
