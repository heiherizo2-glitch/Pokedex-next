"use client"; // OBLIGATOIRE : on utilise useState / useEffect (hooks côté navigateur)

import { useState, useEffect } from "react";
import Image from "next/image";
import css from "./PokemonList.module.css";

// Nombre de Pokémon à charger (151 = génération 1)
const POKEMON_COUNT = 151;

export default function PokemonList() {
  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchPokemons() {
      try {
        setLoading(true);

        // 1. Liste "légère" (nom + url) depuis la PokéAPI
        const res = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=${POKEMON_COUNT}`
        );
        if (!res.ok) throw new Error("Erreur réseau lors du chargement des Pokémon");
        const data = await res.json();

        // 2. Extraction de l'id depuis l'url
        const formatted = data.results.map((p) => {
          const parts = p.url.split("/").filter(Boolean);
          const id = parts[parts.length - 1];
          return {
            id: Number(id),
            name: p.name,
            image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
          };
        });

        // 3. Tri alphabétique A → Z
        formatted.sort((a, b) => a.name.localeCompare(b.name));

        setPokemons(formatted);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPokemons();
  }, []);

  const filtered = pokemons.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <p style={styles.status}>Chargement des Pokémon...</p>;
  }

  if (error) {
    return <p style={{ ...styles.status, color: "crimson" }}>Erreur : {error}</p>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Pokédex (A → Z)</h1>

      <input
        type="text"
        placeholder="Rechercher un Pokémon..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={styles.search}
      />

      <p style={styles.count}>{filtered.length} Pokémon</p>

      <div style={styles.grid}>
        {filtered.map((pokemon) => (
          <div key={pokemon.id} style={styles.card} className={css.card}>
            <Image
              src={pokemon.image}
              alt={pokemon.name}
              width={96}
              height={96}
              style={styles.image}
              className={css.image}
            />
            <p style={styles.id}>#{String(pokemon.id).padStart(3, "0")}</p>
            <p style={styles.name}>
              {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
    maxWidth: 1000,
    margin: "0 auto",
    padding: "1.5rem",
  },
  title: { textAlign: "center", marginBottom: "1rem" },
  search: {
    display: "block",
    margin: "0 auto 1rem auto",
    padding: "0.5rem 0.75rem",
    width: "100%",
    maxWidth: 300,
    borderRadius: 8,
    border: "1px solid #ccc",
    fontSize: "1rem",
  },
  count: { textAlign: "center", color: "#666", marginBottom: "1rem" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
    gap: "1rem",
  },
  card: {
    border: "1px solid #e0e0e0",
    borderRadius: 12,
    padding: "0.75rem",
    textAlign: "center",
    background: "#fafafa",
    color: "#111",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  image: { width: "100%", height: 100, objectFit: "contain" },
  id: { color: "#999", fontSize: "0.8rem", margin: "0.25rem 0 0 0" },
  name: {
    fontWeight: "bold",
    textTransform: "capitalize",
    margin: "0.25rem 0 0 0",
  },
  status: { textAlign: "center", marginTop: "3rem", fontSize: "1.1rem" },
};
