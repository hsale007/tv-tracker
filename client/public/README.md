<!-- Before publishing, replace Tracker, YOUR_USERNAME, YOUR_REPO and the live URL. Check the screenshot paths and .env.example files against your repository. -->
# Tracker

A movie and TV tracker that helps you pick up where you left off. Save a movie for later, log the episodes you've watched, and see which episode comes next for each show you're following.

**[Open the live app](https://YOUR-APP.up.railway.app)** · [Screenshots](#screenshots) · [Run locally](#run-locally)

![Discovery page with customizable rows of movies and TV shows](docs/screenshots/discover.webp)

## What you can do

Browse and search without an account. Sign in with email and password or Google to save your library and viewing history.

- **Discover movies and shows.** Browse trending titles, filter searches by media type, and explore cast, trailers, seasons, and episodes.
- **Organize your library.** Save titles to your watchlist, mark favorites, and group movies and shows into custom lists.
- **Track your progress.** Log watches and rewatches, review recent activity, and use Next Up to continue a series.
- **Avoid spoilers.** Hide episode images and overviews until you're ready to see them.
- **Customize discovery.** Reorder or collapse rows and switch between light and dark themes.

To try the episode tracker, open a show with several released episodes, mark the first episode as watched, then check **Next Up** in your history. Remove the watch to see how the recommendation changes.

## Screenshots

| Show details and episodes | Watch history and Next Up |
| --- | --- |
| ![Show details with a season selector and episode cards](docs/screenshots/show-details.webp) | ![Watch history showing what to watch next and recently watched titles](docs/screenshots/history.webp) |

<details>
<summary>Personal lists and mobile layout</summary>

![Personal library with saved titles grouped by list](docs/screenshots/lists.webp)

<img src="docs/screenshots/mobile.webp" alt="Tracker on a phone with bottom navigation" width="320" />

</details>

## How it works

The React client requests data from an Express API. Express fetches movie and TV metadata from The Movie Database (TMDB) and uses Prisma to read and write personal data in PostgreSQL. TMDB credentials stay on the server.

| Layer | Tools |
| --- | --- |
| Frontend | React, React Router, TanStack Query, Tailwind CSS, Vite |
| API | Node.js, Express, Zod |
| Authentication | bcrypt, JWT cookies, Passport, Google OAuth |
| Database | PostgreSQL, Prisma, node-postgres |
| Deployment | Docker, Railway, Neon |

## Engineering decisions

### Keeping discovery available when one request fails

Each row on the discovery page depends on a separate TMDB request. The server fetches the rows concurrently with `Promise.allSettled()`. Each request has its own timeout and handles HTTP errors, JSON parsing, and media normalization independently.

If one request fails, the page can still display the remaining rows. If every request fails, the API returns `504` when all requests timed out and `502` for other upstream failures. The client offers a retry.

### Keeping media cards in sync

A show can appear in search results, discovery rows, and several personal lists at once. When a user adds it to their watchlist, every card for that show should reflect the change.

The client builds a shared lookup from cached lists and history, keyed by TMDB ID and media type. Cards use that lookup to determine which actions are available. Including the media type keeps a movie and a show with the same numeric ID separate.

### Paginating items with identical timestamps

List items can share a creation timestamp. The API orders items by creation time and ID, then encodes both values in the pagination cursor. The ID breaks ties so the next page can resume at the correct item. Fetching one extra record tells the client whether another page is available.

### Separating Google sign-in from application authentication

Passport stores a temporary OAuth state value in a PostgreSQL-backed session and checks it when Google redirects the browser back to the app. After sign-in, the API issues a JWT in an HTTP-only cookie. Protected operations use the authenticated user ID to check ownership of personal records.

## Run locally

You'll need Node.js 22.12 or later in the 22.x release line, npm, a local PostgreSQL database, [TMDB API credentials](https://www.themoviedb.org/settings/api), and a [Google OAuth web client](https://console.cloud.google.com/).

### 1. Clone the project and install dependencies

Run these commands from a terminal with Git and npm available.

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
npm --prefix client ci
npm --prefix server ci
```

### 2. Configure the environment

Copy both templates and fill in your local values. Keep the populated files out of Git.

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

In `client/.env`, point the frontend at the local Express API.

```dotenv
VITE_API_URL=http://localhost:3000/api
```

In `server/.env`, configure the following values.

| Variable | Local value or purpose |
| --- | --- |
| `PORT` | `3000` |
| `NODE_ENV` | `development` |
| `CLIENT_URL` | `http://localhost:5173` |
| `DATABASE_URL` | PostgreSQL URL for your local development database |
| `DIRECT_URL` | Optional direct connection for Prisma CLI commands. Leave empty when using a direct local database URL. |
| `JWT_SECRET` | Random secret for signing authentication tokens |
| `SESSION_SECRET` | Separate random secret for signing OAuth session cookies |
| `EXPIRES_IN` | Token lifetime setting, for example `7d` |
| `TMDB_API_URL` | `https://api.themoviedb.org/3` |
| `TMDB_ACCESS_TOKEN`, `TMDB_API_KEY` | TMDB credentials used by the server |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Credentials for the Google OAuth web client |
| `GOOGLE_CALLBACK_URL` | `http://localhost:3000/api/auth/google/redirect` |

Register the exact callback URL as an authorized redirect URI for the Google OAuth client. Generate each secret separately by running this command twice.

```bash
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

### 3. Set up the database and start the API

Confirm the database URL points to your local development database. From the repository root, run the following in your first terminal.

```bash
cd server
npx prisma migrate dev
npx prisma generate
npm run dev
```

### 4. Start the frontend

In a second terminal, run the following from the repository root.

```bash
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The discovery page should load for guests. To check that data persists, create an account, save a title to your watchlist, and refresh the page.

## Deployment

A multi-stage Docker build compiles the Vite frontend with `VITE_API_URL=/api`, generates Prisma Client, and copies the compiled frontend into the server image. Express serves the React application and the API from one origin. Direct visits to frontend routes load `index.html`, while unknown API routes return a JSON 404.

Railway runs `npm run migrate:deploy` before starting the new version. The app uses Neon's pooled PostgreSQL URL for everyday queries and a direct URL for migrations.

## Possible improvements

- Add automated regression tests for episode progress after removing a watch or logging a rewatch.
- Offer an isolated demo library so visitors can explore Next Up and watch history without creating an account.

## Acknowledgments

[The Movie Database (TMDB)](https://www.themoviedb.org/) provides movie and TV metadata and images.

This product uses the TMDB API but is not endorsed or certified by TMDB.
