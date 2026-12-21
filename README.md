# Tracker

A full-stack TV and movie tracking application that allows users to discover new media, curate personal watchlists, track show progress and maintain a detailed viewing history.

Built with React, Node.js, Express PostgreSQL and Prisma featuring Google Oauth, personalized media libraries and responsive layouts for desktop and mobile devices.

[Live Demo](https://tracker-production-app.up.railway.app/) · [Screenshots](#screenshots)

![Discovery](./screenshots/discover-2.png)

## What you can do

Browse and search without an account. Sign in with email and password or Google to save your library and viewing history.

- **Discovery:** Browse trending movies and TV shows, filter search results by media type, and explore cast members, trailers, seasons, and episodes.
- **Watchlist:** Save movies and TV shows to watch later.
- **Favorites:** Keep your favorite movies and TV shows in one place.
- **Watch History:** Track watched movies and individual episodes, including rewatches.
- **Progress Tracking:** Automatically identify your next unwatched episode and pick up where you left off.
- **Spoiler Protection:** Hide episode images and overviews until you're ready to see them.
- **Personalization:** Reorder and collapse discovery rows, customize display preferences and switch between light and dark themes.

## Screenshots

<details>
<summary>Show Details (hidden spoilers)</summary>

![Discovery](./screenshots/media-page-spoilers-hidden.png)

</details>

<details>
<summary>User Lists Page</summary>

![Discovery](./screenshots/user-lists.png)

</details>

<details>
<summary>Search</summary>

![Discovery](./screenshots/search.png)

</details>

<details>
<summary>Mobile View</summary>

![Discovery](./screenshots/media-page-spoilers-hidden.png)

</details>

<details>
<summary>Discover Page (Light Mode)</summary>

![Discovery](./screenshots/discover-light-mode.png)

</details>

## Tech Stack

| Category              | Technologies                               |
| --------------------- | ------------------------------------------ |
| Frontend              | React, JavaScript, React Router, Vite      |
| Styling               | Tailwind CSS                               |
| State & Data Fetching | TanStack Query, React Context              |
| Backend               | Node.js, Express                           |
| Database              | PostgreSQL, Prisma ORM                     |
| Authentication        | JWT, Passport.js, Google OAuth 2.0, bcrypt |
| Validation            | Zod                                        |
| External API          | TMDB                                       |
| Deployment            | Docker, Railway, Neon                      |

## Run Locally

### Prerequisites

- Node.js 22.12+ and npm
- PostgreSQL
- [TMDB API credentials](https://developer.themoviedb.org/docs/getting-started)
- [Google OAuth credentials](https://console.cloud.google.com/)

### 1. Clone the repository

```bash
git clone https://github.com/hsale007/tv-tracker.git
cd tv-tracker
```

### 2. Install dependencies

```bash
npm --prefix client ci
npm --prefix server ci
```

### 3. Configure environment variables

Copy the example environment files and populate them with your own credentials.

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Set `DATABASE_URL` to your local PostgreSQL database and register the following Google OAuth redirect URI:

```text
http://localhost:3000/api/auth/google/redirect
```

### 4. Initialize the database and start the backend

```bash
cd server
npx prisma migrate dev
npx prisma generate
npm run dev
```

### 5. Start the frontend

In a separate terminal, from the repository root:

```bash
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Deployment

The application is deployed on Railway using a multi-stage Docker build.
Express serves both the compiled React frontend and the REST API through
a single domain.

PostgreSQL is hosted on Neon, with Prisma migrations applied automatically
before deployment.

## Future Improvements

- Add automated integration and end-to-end testing.
- Introduce a demo account with prepopulated viewing history.
- Provide personalized viewing statistics.
- Provide personalized recommendations.
- Allow for custom lists.
- Expand search and filtering options.

## Acknowledgments

Movie and TV show data and images are provided by
[The Movie Database (TMDB)](https://www.themoviedb.org/).

This product uses the TMDB API but is not endorsed or certified by TMDB.
