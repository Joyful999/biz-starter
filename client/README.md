# BizStarter frontend (`client/`)
React + Vite + Tailwind. Site at `http://localhost:5173`.

```bash
npm install     # once
npm run dev     # every time (npm start also works)
```
In development Vite forwards every `/api/...` request to the backend on `http://127.0.0.1:4000`, so **start the backend first** (see `../server/README.md`) and leave `VITE_API_URL` empty in `.env`.
Other commands: `npm test` (calculator/document unit tests), `npm run build` (production build; also writes sitemap.xml and robots.txt).
