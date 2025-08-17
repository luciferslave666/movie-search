'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styles from './DetailPage.module.css'; // Import CSS Module

export default function MovieDetailPage() {
  // ... (State dan hooks Anda tetap sama)
  const { id } = useParams();
  const router = useRouter();
  const [movieDetails, setMovieDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ... (Fungsi useEffect untuk fetch data tetap sama)
  useEffect(() => {
    if (!id) return;
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        const response = await fetch(`https://www.omdbapi.com/?i=${id}&plot=full&apikey=${process.env.NEXT_PUBLIC_OMDB_API_KEY}`);
        const data = await response.json();
        if (data.Response === 'True') {
          setMovieDetails(data);
        } else {
          setError(data.Error);
        }
      } catch (err) {
        setError('Gagal memuat data film.');
      } finally {
        setLoading(false);
      }
    };
    fetchMovieDetails();
  }, [id]);

  if (loading) return <p className={styles.statusMessage}>Memuat detail film...</p>;
  if (error) return <p className={`${styles.statusMessage} ${styles.error}`}>Error: {error}</p>;
  if (!movieDetails) return null;

  return (
    <div className={styles.container}>
      <button onClick={() => router.back()} className={styles.backButton}>
        &larr; <span>Kembali</span>
      </button>

      <div className={styles.detailLayout}>
        <div>
          <img src={movieDetails.Poster !== 'N/A' ? movieDetails.Poster : 'https://via.placeholder.com/300x450?text=No+Image'} alt={movieDetails.Title} className={styles.poster} />
        </div>
        <div className={styles.info}>
          <h1>{movieDetails.Title}</h1>
          <div className={styles.metaInfo}>
            <span>{movieDetails.Year}</span>
            <span>•</span>
            <span>{movieDetails.Rated}</span>
            <span>•</span>
            <span>{movieDetails.Runtime}</span>
          </div>

          <div className={styles.genreTags}>
            {movieDetails.Genre.split(', ').map((genre) => (
              <span key={genre} className={styles.genreTag}>{genre}</span>
            ))}
          </div>

          <div className={styles.plot}>
              <h3>Plot</h3>
              <p>{movieDetails.Plot}</p>
          </div>

          <p><strong>Rating:</strong> ⭐ {movieDetails.imdbRating} ({movieDetails.imdbVotes} suara)</p>

          <div className={styles.extraDetails}>
            <h3>Detail Lainnya</h3>
            <ul>
                <li><strong>Sutradara:</strong> {movieDetails.Director}</li>
                <li><strong>Pemain:</strong> {movieDetails.Actors}</li>
                <li><strong>Bahasa:</strong> {movieDetails.Language}</li>
                <li><strong>Negara:</strong> {movieDetails.Country}</li>
                <li><strong>Penghargaan:</strong> {movieDetails.Awards}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}