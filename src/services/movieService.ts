import axios from 'axios'
import type { Movie } from '../types/movie'

export interface FetchMoviesResponse {
  page: number
  results: Movie[]
  total_pages: number
  total_results: number
}

export async function fetchMovies(
  query: string,
  page: number,
  signal?: AbortSignal,
): Promise<FetchMoviesResponse> {
  const token = import.meta.env.VITE_TMDB_TOKEN
  if (!token) throw new Error('Missing VITE_TMDB_TOKEN')
  const { data } = await axios.get<FetchMoviesResponse>(
    'https://api.themoviedb.org/3/search/movie',
    {
      params: { query, page, include_adult: false, language: 'en-US' },
      headers: { Authorization: `Bearer ${token}` },
      signal,
    },
  )
  return data
}
