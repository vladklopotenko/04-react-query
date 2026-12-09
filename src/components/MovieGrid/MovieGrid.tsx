import type { Movie } from '../../types/movie'
import css from './MovieGrid.module.css'

interface MovieGridProps {
  movies: Movie[]
  onSelect: (movie: Movie) => void
}

export default function MovieGrid({ movies, onSelect }: MovieGridProps) {
  return (
    <ul className={css.grid}>
      {movies.map((movie) => (
        <li key={movie.id}>
          <div className={css.card}>
            <button
              type="button"
              className={css.select}
              onClick={() => onSelect(movie)}
              aria-label={`View ${movie.title}`}
            >
              {movie.poster_path ? (
                <img
                  className={css.image}
                  src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                  alt={movie.title}
                  loading="lazy"
                />
              ) : (
                <span className={css.placeholder}>No poster available</span>
              )}
              <span className={css.title}>{movie.title}</span>
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}
