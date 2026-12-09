import { useCallback, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import ReactPaginate from 'react-paginate'
import toast, { Toaster } from 'react-hot-toast'
import { fetchMovies } from '../../services/movieService'
import type { Movie } from '../../types/movie'
import ErrorMessage from '../ErrorMessage/ErrorMessage'
import Loader from '../Loader/Loader'
import MovieGrid from '../MovieGrid/MovieGrid'
import MovieModal from '../MovieModal/MovieModal'
import SearchBar from '../SearchBar/SearchBar'
import css from './App.module.css'

interface SearchState {
  query: string
  page: number
}

export default function App() {
  const [{ query, page }, setSearch] = useState<SearchState>({
    query: '',
    page: 1,
  })
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null)
  const closeModal = useCallback(() => setSelectedMovie(null), [])

  const { data, isError, isFetching, isPlaceholderData, isSuccess } = useQuery({
    queryKey: ['movies', query, page],
    queryFn: ({ signal }) => fetchMovies(query, page, signal),
    enabled: query.length > 0,
    staleTime: 60_000,
    retry: false,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === query ? previous : undefined,
  })

  const empty = isSuccess && !isPlaceholderData && data.results.length === 0
  useEffect(() => {
    if (empty) toast.error('No movies found for your request.')
  }, [empty, query, page])

  const searchMovies = (nextQuery: string) => {
    setSelectedMovie(null)
    setSearch({ query: nextQuery, page: 1 })
  }

  const handlePageChange = ({ selected }: { selected: number }) => {
    setSelectedMovie(null)
    setSearch((search) => ({ ...search, page: selected + 1 }))
  }

  const totalPages = Math.min(data?.total_pages ?? 0, 500)
  const movies = data?.results ?? []

  return (
    <div className={css.app}>
      <SearchBar onSubmit={searchMovies} />
      <main aria-busy={isFetching}>
        {isFetching && <Loader />}
        {isError && <ErrorMessage />}
        {!isError && totalPages > 1 && (
          <ReactPaginate
            pageCount={totalPages}
            forcePage={page - 1}
            onPageChange={handlePageChange}
            marginPagesDisplayed={1}
            pageRangeDisplayed={3}
            previousLabel="←"
            nextLabel="→"
            breakLabel="…"
            containerClassName={css.pagination}
            activeClassName={css.active}
            disabledClassName={css.disabled}
          />
        )}
        {!isError && movies.length > 0 && (
          <MovieGrid movies={movies} onSelect={setSelectedMovie} />
        )}
      </main>
      {selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={closeModal} />
      )}
      <Toaster />
    </div>
  )
}
