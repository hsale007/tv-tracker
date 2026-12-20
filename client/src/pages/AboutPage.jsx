import { FaGithub } from "react-icons/fa";
import { LuExternalLink } from "react-icons/lu";
import PageTitle from "../components/shared/PageTitle";

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-5 max-w-3xl px-5 py-10">
      <PageTitle title={"About"} />
      <section className="flex flex-col gap-4">
        <h1 className="text-3xl sm:text-4xl font-bold text-content/80">
          About <span className="text-branding">Tracker</span>
        </h1>

        <p className="leading-relaxed text-muted text-base sm:text-lg">
          Discover movies and TV shows, organize your watchlists, and keep track
          of your viewing history.
        </p>
      </section>
      <div className="border-t border-muted" />
      <section className="flex flex-col gap-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-content/80">
          Features
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-muted leading-relaxed marker:text-branding">
          <li>Discover trending movies and shows.</li>
          <li>Curate and organize your watchlist and favorites.</li>
          <li>Track individual episodes and show progress.</li>
          <li>Keep track of your viewing history.</li>
          <li>Customize your theme and display preferences.</li>
        </ul>
      </section>
      <div className="border-t border-muted" />
      <section className="flex flex-col gap-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-content/80">
          Data & Attribution
        </h2>
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src="/tmdb-logo.svg"
            alt="The Movie Database (TMDB)"
            className="w-32 sm:w-36"
          />
        </a>

        <p className="text-muted leading-relaxed">
          Movie and show metadata, images, cast information and media details
          are provided by The Movie Database (TMDB).
        </p>

        <p className="text-sm text-muted/70 leading-relaxed">
          This product uses the TMDB API but is not endorsed or certified by
          TMDB.
        </p>
      </section>
      <div className="border-t border-muted" />
      <section className="flex flex-col gap-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-content/80">
          Development
        </h2>
        <a
          href="https://github.com/hsale007/tv-tracker"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex text-muted gap-2 items-center font-medium hover:text-branding transition-colors"
        >
          <FaGithub className="size-5" />
          View source code
          <LuExternalLink className="size-4" />
        </a>
      </section>
    </div>
  );
}
