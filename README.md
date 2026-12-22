# 🔴 PokeManu · Pokédex con React + Vite

Pokédex web con los **1025 Pokémon** y **más de 300 formas especiales** (megaevoluciones, Gigamax, formas regionales…), con datos en tiempo real de la [PokeAPI](https://pokeapi.co/).

🌐 **Demo:** https://pokemanu.netlify.app

## 🚀 Funcionalidades

### 📕 Pokédex
- Buscador por nombre o número (`pikachu`, `25`, `#6`).
- Filtros por **tipo**, **generación** (Kanto → Paldea) y **formas** (megas, Gigamax, regionales…).
- Orden por número o por nombre y scroll infinito.
- Botón **🎲 Sorpréndeme** para abrir un Pokémon al azar.

### 📄 Ficha de cada Pokémon
- Ilustración oficial, versión **variocolor (shiny)** y **grito**.
- Descripción, categoría y habilidades **en español**.
- Estadísticas base, **debilidades, resistencias e inmunidades**.
- Cadena de **evoluciones** y **formas**, con navegación entre ellas.
- Anterior / siguiente con botones o flechas del teclado.

### ⚔️ Mi equipo
- Equipo de hasta 6 Pokémon guardado en el navegador (`localStorage`).
- Análisis del equipo: tipos, media de estadísticas, puntos débiles comunes y tipos bien cubiertos.
- Equipo aleatorio.

### ❓ ¿Quién es ese Pokémon?
- Minijuego de adivinar la silueta con 4 opciones (también con teclas 1–4).
- Racha, récord guardado y filtro por generación.

## 🧱 Tecnologías
- React 19 + Vite
- PokeAPI (con caché de peticiones en memoria)
- CSS propio, responsive y accesible (sin frameworks de UI)

## 📦 Instalación

```bash
git clone https://github.com/manummg10/Api_Pokemon.git
cd Api_Pokemon
npm install
npm run dev
```

## 🧪 Scripts

```bash
npm run dev       # Entorno de desarrollo
npm run build     # Build de producción (carpeta dist)
npm run preview   # Previsualiza el build
npm run lint      # ESLint
```

---

Pokémon y sus nombres son marcas registradas de Nintendo, Game Freak y The Pokémon Company. Proyecto personal sin ánimo de lucro.
