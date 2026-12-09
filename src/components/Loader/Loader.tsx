import css from './Loader.module.css'

export default function Loader() {
  return (
    <p className={css.text} role="status">
      Loading movies, please wait...
    </p>
  )
}
