import toast from 'react-hot-toast'
import css from './SearchBar.module.css'

interface SearchBarProps {
  onSubmit: (query: string) => void
}

export default function SearchBar({ onSubmit }: SearchBarProps) {
  function handleSubmit(formData: FormData) {
    const query = String(formData.get('query') ?? '').trim()
    if (!query) {
      toast.error('Please enter your search query.')
      return
    }
    onSubmit(query)
  }

  return (
    <header className={css.header}>
      <div className={css.container}>
        <a
          className={css.link}
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noopener noreferrer"
        >
          The Movie Database
        </a>
        <form className={css.form} action={handleSubmit}>
          <input
            className={css.input}
            name="query"
            type="text"
            autoComplete="off"
            placeholder="Search movies..."
            aria-label="Search movies"
          />
          <button type="submit" className={css.button}>
            Search
          </button>
        </form>
      </div>
    </header>
  )
}
