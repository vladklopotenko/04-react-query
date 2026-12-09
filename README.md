# 04-react-query

Пошук фільмів через TMDB з React і TypeScript, стани завантаження та помилки, галерея і модальне вікно з деталями. Ця версія додає кеш TanStack Query та пагінацію React Paginate.

## Запуск

Потрібен Node.js 20.19+ (у гілці 20) або 22.12+ та власний [TMDB API Read Access Token](https://developer.themoviedb.org/docs/authentication-application).

```bash
npm ci
cp .env.example .env.local
npm run dev
npm test
npm run build
```

