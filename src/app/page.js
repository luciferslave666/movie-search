'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from './HomePage.module.css'; // Import CSS Module

export default function HomePage() {
  // ... (Bagian state useState Anda tetap sama)
  const [searchTerm, setSearchTerm] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ... (Fungsi handleSearch Anda tetap sama)
  const handleSearch = async (event) => {
    event.preventDefault();
    if (!searchTerm) {
      setError('Silakan masukkan judul film.');
      return;
    }
    setLoading(true);
    setError(null);
    setMovies([]);

    try {
      const searchResponse = await fetch(`https://www.omdbapi.com/?s=${searchTerm}&apikey=${process.env.NEXT_PUBLIC_OMDB_API_KEY}`);
      const searchData = await searchResponse.json();
      if (searchData.Response === 'True') {
        const uniqueMovieResults = searchData.Search.filter((movie, index, self) =>
          index === self.findIndex((m) => m.imdbID === movie.imdbID)
        );
        const moviePromises = uniqueMovieResults.map(async (movie) => {
          const detailResponse = await fetch(`https://www.omdbapi.com/?i=${movie.imdbID}&apikey=${process.env.NEXT_PUBLIC_OMDB_API_KEY}`);
          return detailResponse.json();
        });
        const detailedMovies = await Promise.all(moviePromises);
        setMovies(detailedMovies);
      } else {
        setError(searchData.Error);
      }
    } catch (error) {
      setError('Terjadi kesalahan saat mengambil data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Movie Search</h1>
      <form onSubmit={handleSearch} className={styles.searchForm}>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Cari film seperti 'The Godfather'..."
          className={styles.searchInput}
        />
        <button type="submit" disabled={loading} className={styles.searchButton}>
          {loading ? 'Mencari...' : 'Cari'}
        </button>
      </form>

      {error && <p className={styles.statusMessage}>{error}</p>}

      <div className={styles.movieGrid}>
        {movies.map((movie) => (
          <Link key={movie.imdbID} href={`/movie/${movie.imdbID}`} className={styles.card}>
            <img
              src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Image'}
              alt={`Poster for ${movie.Title}`}
              className={styles.cardImage}
            />
            <div className={styles.cardContent}>
              <h3 className={styles.cardTitle}>{movie.Title}</h3>
              <div className={styles.cardInfo}>
                <p>{movie.Year}</p>
                {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                  <p>⭐ {movie.imdbRating}</p>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}