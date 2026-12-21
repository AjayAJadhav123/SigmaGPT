# SigmaGPT
A MERN based ChatGPT replica implemented from scratch using OpenAI.

## Configuration

Create `Backend/.env` with the following values:

```text
MONGODB_URI=<MongoDB connection string>
OPENAI_API_KEY=<OpenAI API key>
AUTH_USERNAME=<sign-in username>
AUTH_PASSWORD=<sign-in password, at least 12 characters>
AUTH_TOKEN_SECRET=<random secret of at least 32 characters>
FRONTEND_ORIGINS=http://localhost:5173
```

Keep `.env` private. `FRONTEND_ORIGINS` accepts a comma-separated allowlist; configure it with the deployed frontend origin when the frontend and backend use different origins. The frontend defaults to the same-origin `/api` path. Set `VITE_API_BASE_URL` when the API is served at a different path or origin. Vite proxies `/api` to the local backend during development.
