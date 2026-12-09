// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from '../src/components/App/App'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const mocks = vi.hoisted(() => ({ get: vi.fn(), toastError: vi.fn() }))
vi.mock('axios', () => ({ default: { get: mocks.get } }))
vi.mock('react-hot-toast', () => ({
  default: { error: mocks.toastError },
  Toaster: () => null,
}))

const movie = {
  id: 1,
  title: 'Mocked Film',
  overview: 'A test overview.',
  release_date: '2001-01-01',
  vote_average: 8.2,
  poster_path: '/poster.jpg',
  backdrop_path: '/backdrop.jpg',
}

const data = (results = [movie], total_pages = 1) => ({
  data: { results, total_pages },
})

let client: QueryClient

function openApp() {
  client = new QueryClient({ defaultOptions: { queries: { gcTime: 60_000 } } })
  render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  )
}

function search(query: string) {
  const input = screen.getByRole('textbox', { name: 'Search movies' })
  fireEvent.change(input, { target: { value: query } })
  const form = input.closest('form')
  if (!form) throw new Error('Search form is missing')
  fireEvent.submit(form)
}

beforeEach(() => {
  vi.stubEnv('VITE_TMDB_TOKEN', 'test-fixture-only')
  mocks.get.mockReset()
  mocks.toastError.mockReset()
})

afterEach(() => {
  cleanup()
  client?.clear()
  vi.unstubAllEnvs()
})

test('rejects whitespace and points a valid search to the correct TMDB endpoint', async () => {
  mocks.get.mockResolvedValue(data())
  openApp()
  search('   ')
  expect(mocks.toastError).toHaveBeenCalledWith(
    'Please enter your search query.',
  )
  expect(mocks.get).not.toHaveBeenCalled()

  search(' Matrix ')
  await screen.findByRole('button', { name: 'View Mocked Film' })
  expect(mocks.get).toHaveBeenCalledWith(
    'https://api.themoviedb.org/3/search/movie',
    expect.objectContaining({
      params: expect.objectContaining({ query: 'Matrix' }),
      headers: { Authorization: 'Bearer test-fixture-only' },
    }),
  )
})

test('opens a portal and closes it by Escape, close button and backdrop without leaving scroll locked', async () => {
  mocks.get.mockResolvedValue(data())
  openApp()
  search('matrix')
  const card = await screen.findByRole('button', { name: 'View Mocked Film' })

  fireEvent.click(card)
  expect(document.body.style.overflow).toBe('hidden')
  const dialog = screen.getByRole('dialog', { name: 'Mocked Film' })
  expect(dialog.parentElement).toBe(document.body)
  expect(screen.getByText('A test overview.')).toBeTruthy()
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.body.style.overflow).toBe('')

  fireEvent.click(card)
  fireEvent.click(screen.getByRole('button', { name: 'Close modal' }))
  expect(screen.queryByRole('dialog')).toBeNull()

  fireEvent.click(card)
  fireEvent.click(screen.getByRole('dialog'))
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('clears prior results during a new search and shows loading, empty and error states', async () => {
  mocks.get.mockResolvedValueOnce(data())
  openApp()
  search('first')
  await screen.findByRole('button', { name: 'View Mocked Film' })

  let finish: (value: ReturnType<typeof data>) => void = () => {}
  mocks.get.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve
      }),
  )
  search('empty')
  expect(await screen.findByRole('status')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'View Mocked Film' })).toBeNull()
  await act(async () => finish(data([])))
  await waitFor(() =>
    expect(mocks.toastError).toHaveBeenCalledWith(
      'No movies found for your request.',
    ),
  )

  mocks.get.mockRejectedValueOnce(new Error('Mock network error'))
  search('failure')
  expect(await screen.findByRole('alert')).toBeTruthy()
})

test('selects page 2, caches page 1 and resets page on a new query', async () => {
  mocks.get.mockImplementation(async (_url, config) => {
    return data(
      [
        {
          ...movie,
          id: config.params.page,
          title: `${config.params.query} ${config.params.page}`,
        },
      ],
      config.params.query === 'films' ? 3 : 1,
    )
  })
  openApp()
  search('films')
  expect(
    await screen.findByRole('button', { name: 'View films 1' }),
  ).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /page 2/i }))
  expect(
    await screen.findByRole('button', { name: 'View films 2' }),
  ).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /page 1/i }))
  expect(
    await screen.findByRole('button', { name: 'View films 1' }),
  ).toBeTruthy()
  expect(mocks.get).toHaveBeenCalledTimes(2)
  search('another')
  expect(
    await screen.findByRole('button', { name: 'View another 1' }),
  ).toBeTruthy()
  expect(screen.queryByRole('button', { name: /page 2/i })).toBeNull()
})
