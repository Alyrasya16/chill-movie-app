import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import Footer from "../../components/home/Footer/Footer";
import HeroBanner from "../../components/home/HeroBanner/HeroBanner";
import HomeIcon from "../../components/home/HomeIcon";
import MovieCard from "../../components/home/MovieCard/MovieCard";
import MovieDetailModal from "../../components/home/MovieDetailModal/MovieDetailModal";
import MovieRow from "../../components/home/MovieRow/MovieRow";
import Navbar from "../../components/home/Navbar/Navbar";
import { fetchMovies } from "../../store/redux/moviesSlice";
import { useSavedMovies } from "../../hooks/useSavedMovies";
import styles from "./CatalogPage.module.css";

const navigationItems = [
  { label: "Series", href: "/series" },
  { label: "Film", href: "/film" },
  { label: "Daftar Saya", href: "/my-list" },
];

const GENRES = [
  "Aksi",
  "Anak-anak",
  "Anime",
  "Britania",
  "Drama",
  "Fantasi Ilmiah & Fantasi",
  "Kejahatan",
  "KDrama",
  "Komedi",
  "Petualangan",
  "Perang",
  "Romantis",
  "Sains & Alam",
  "Thriller",
];

const GENRE_MATCHERS = {
  Aksi: ["action"],
  "Anak-anak": ["family", "animation"],
  Anime: ["anime", "animation"],
  Britania: ["britain", "british"],
  Drama: ["drama"],
  "Fantasi Ilmiah & Fantasi": ["sci-fi", "fantasy"],
  Kejahatan: ["crime"],
  KDrama: ["kdrama", "korea"],
  Komedi: ["comedy"],
  Petualangan: ["adventure"],
  Perang: ["war"],
  Romantis: ["romance"],
  "Sains & Alam": ["science", "nature"],
  Thriller: ["thriller"],
  Misteri: ["mystery"],
};

const filterMoviesByGenre = (movies, genre) => {
  if (!genre) return movies;
  const matchers = GENRE_MATCHERS[genre] ?? [genre.toLowerCase()];
  return movies.filter((movie) =>
    movie.genres?.some((movieGenre) =>
      matchers.some((matcher) => movieGenre.toLowerCase().includes(matcher))
    )
  );
};

const getCatalogId = (movie) => {
  if (!movie || !movie.title) return "";
  return (
    movie.catalogId ??
    movie.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  );
};

const CatalogPage = ({ type }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [selectedGenre, setSelectedGenre] = useState("");
  const [isGenreMenuOpen, setIsGenreMenuOpen] = useState(false);
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(true);
  const { savedIds, storageError, toggleSaved } = useSavedMovies();
  const savedIdSet = useMemo(() => new Set(savedIds), [savedIds]);

  // Ambil data film dari Redux store menggunakan useSelector
  const moviesFromRedux = useSelector((state) => state.movies.items);
  const reduxLoading = useSelector((state) => state.movies.loading);
  const reduxError = useSelector((state) => state.movies.error);

  useEffect(() => {
    dispatch(fetchMovies());
  }, [dispatch]);

  // Sinkronkan error dari Redux ke local state untuk ditampilkan di UI
  useEffect(() => {
    if (reduxError) {
      setApiError(reduxError);
    }
  }, [reduxError]);

  // Sinkronkan loading state
  useEffect(() => {
    setLoading(reduxLoading);
  }, [reduxLoading]);

  const SERIES_IDS = useMemo(
    () => new Set([
      "alice-in-borderland",
      "all-of-us-are-dead",
      "blue-lock",
      "duty-after-school",
      "happiness",
      "my-perfect-stranger",
      "ted-lasso",
      "baymax",
      "my-hero-academia",
    ]),
    []
  );

  const catalogData = useMemo(() => {
    const movies = moviesFromRedux || [];
    if (!movies || movies.length === 0) {
      return { CATALOG: [], SERIES: [], FILMS: [] };
    }

    const getCatalogType = (movie) =>
      SERIES_IDS.has(getCatalogId(movie)) ? "series" : "film";

    const catalogById = new Map();
    movies.forEach((movie) => {
      const id = getCatalogId(movie);
      if (!catalogById.has(id)) {
        catalogById.set(id, { ...movie, id, type: getCatalogType(movie) });
      }
    });

    const CATALOG = Array.from(catalogById.values());
    const SERIES = CATALOG.filter((m) => m.type === "series");
    const FILMS = CATALOG.filter((m) => m.type === "film");

    return { CATALOG, SERIES, FILMS };
  }, [moviesFromRedux, SERIES_IDS]);

  const { CATALOG = [], SERIES = [], FILMS = [] } = catalogData;

  const filteredMovies = useMemo(() => {
    let result = CATALOG;
    if (type === "series") {
      result = SERIES;
    } else if (type === "film") {
      result = FILMS;
    }
    if (selectedGenre) {
      result = filterMoviesByGenre(result, selectedGenre);
    }
    return result;
  }, [CATALOG, SERIES, FILMS, type, selectedGenre]);

  if (!loading && CATALOG.length === 0 && type !== "saved" && !reduxLoading) {
    return (
      <div className={`${styles.catalogPage} ${type === "saved" ? styles.savedPage : ""}`}>
        <Navbar
          homePath="/home"
          navigationItems={navigationItems}
          profileItems={profileItems}
        />
        <main className={styles.main}>
          <div className={styles.emptyState}>
            <h2>Data Tidak Ditemukan</h2>
            <p>
              Tidak ada data {type === "film" ? "film" : "series"} yang tersedia.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const asPremiumMovies = (movieList) =>
    movieList.map((movie) => ({ ...movie, isPremium: true }));

  const pageDetails = useMemo(() => {
    return {
      series: {
        title: "Series",
        slides: SERIES,
        sections: [
          {
            title: "Melanjutkan Tonton Series",
            movies: SERIES.slice(0, 8),
            variant: "landscape",
          },
          { title: "Series Persembahan Chill", movies: asPremiumMovies(SERIES.slice(0, 8)) },
          {
            title: "Top Rating Series Hari ini",
            movies: [...SERIES].sort(
              (a, b) => Number(b.rating) - Number(a.rating)
            ).slice(0, 8),
          },
          { title: "Series Trending", movies: SERIES.slice().reverse().slice(0, 8) },
          {
            title: "Rilis Baru",
            movies: SERIES.filter(
              (m) => m.type === "series"
            ).slice(0, 8),
          },
        ],
      },
      film: {
        title: "Film",
        slides: FILMS,
        sections: [
          {
            title: "Melanjutkan Tonton Film",
            movies: FILMS.slice(0, 8),
            variant: "landscape",
          },
          { title: "Film Persembahan Chill", movies: asPremiumMovies(FILMS.slice(0, 8)) },
          {
            title: "Top Rating Film Hari ini",
            movies: [...FILMS].sort(
              (a, b) => Number(b.rating) - Number(a.rating)
            ).slice(0, 8),
          },
          { title: "Film Trending", movies: FILMS.slice().reverse().slice(0, 8) },
          { title: "Rilis Baru", movies: FILMS.slice(0, 8) },
        ],
      },
      saved: {
        title: "Daftar Saya",
      },
    };
  }, [SERIES, FILMS]);

  const page = pageDetails[type];
  const savedMovies =
    type === "saved"
      ? CATALOG.filter((movie) => savedIdSet.has(getCatalogId(movie)))
      : [];
  const hasSavedListError = type === "saved" && Boolean(storageError);

  const handleCloseDetails = useCallback(() => setSelectedMovie(null), []);
  const handleShowDetails = useCallback((movie) => {
    setSelectedMovie({
      ...movie,
      id: getCatalogId(movie),
      releaseYear: movie.releaseYear ?? "2023",
      description:
        movie.description ??
        `Nikmati ${movie.title}, salah satu film pilihan yang tersedia di katalog CHILL.`,
      cast: movie.cast ?? "Informasi pemeran belum tersedia",
      filmmaker: movie.filmmaker ?? "Informasi pembuat belum tersedia",
    });
  }, []);
  const handleToggleSaved = useCallback((movie) => toggleSaved(getCatalogId(movie)), [
    toggleSaved,
  ]);
  const profileItems = [
    { label: "Profil Saya", icon: "user", onSelect: () => navigate("/profile") },
    {
      label: "Ubah Premium",
      icon: "crown",
      onSelect: () => navigate("/profile#premium"),
    },
    { label: "Keluar", icon: "logout", onSelect: () => navigate("/login") },
  ];

  const filteredSections =
    type !== "saved"
      ? page.sections.map((section) => ({
          ...section,
          variant: section.variant ?? "portrait",
          movies: filterMoviesByGenre(section.movies, selectedGenre),
        }))
      : [];

  if (loading || reduxLoading) {
    return (
      <div className={`${styles.catalogPage} ${type === "saved" ? styles.savedPage : ""}`}>
        <Navbar
          homePath="/home"
          navigationItems={navigationItems}
          profileItems={profileItems}
        />
        <main className={styles.main}>
          <div className={styles.loadingCenter}>
            <p>Memuat data...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className={`${styles.catalogPage} ${type === "saved" ? styles.savedPage : ""}`}>
      <Navbar
        homePath="/home"
        navigationItems={navigationItems}
        profileItems={profileItems}
      />
      <main className={styles.main}>
        {type !== "saved" ? (
          <>
            <div className={styles.genreBar}>
              <button
                className={styles.genreButton}
                type="button"
                aria-expanded={isGenreMenuOpen}
                aria-controls="genre-menu"
                onClick={() => setIsGenreMenuOpen((isOpen) => !isOpen)}
              >
                Genre
                <HomeIcon
                  className={`${styles.genreChevron} ${isGenreMenuOpen ? styles.genreChevronOpen : ""}`}
                  name="chevronDown"
                  size={16}
                />
              </button>
              {selectedGenre && (
                <button
                  className={styles.clearGenre}
                  type="button"
                  onClick={() => setSelectedGenre("")}
                >
                  {selectedGenre} <span aria-hidden="true">×</span>
                  <span className={styles.visuallyHidden}>Hapus filter</span>
                </button>
              )}
              {isGenreMenuOpen && (
                <div className={styles.genreMenu} id="genre-menu">
                  {GENRES.map((genre) => (
                    <button
                      key={genre}
                      className={selectedGenre === genre ? styles.activeGenre : ""}
                      type="button"
                      aria-pressed={selectedGenre === genre}
                      onClick={() => {
                        setSelectedGenre(genre);
                        setIsGenreMenuOpen(false);
                      }}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <h1 className={styles.visuallyHidden}>{page.title}</h1>
            <HeroBanner
              slides={page.slides}
              onShowDetails={handleShowDetails}
            />
          </>
        ) : (
          <header className={styles.heading}>
            <h1>{page.title}</h1>
          </header>
        )}

        {storageError && (
          <p className={styles.storageError} role="alert">
            {storageError}
          </p>
        )}
        {apiError && (
          <p className={styles.storageError} role="alert">
            {apiError}
          </p>
        )}

        {type === "saved" ? (
          savedMovies.length > 0 && !hasSavedListError ? (
            <div className={styles.grid}>
              {savedMovies.map((movie) => (
                <MovieCard
                  key={getCatalogId(movie)}
                  movie={movie}
                  variant="grid"
                  isSaved={savedIdSet.has(getCatalogId(movie))}
                  savingDisabled={Boolean(storageError)}
                  onToggleSaved={handleToggleSaved}
                  onShowDetails={handleShowDetails}
                />
              ))}
            </div>
          ) : !hasSavedListError ? (
            <section className={styles.emptyState} aria-live="polite">
              <h2>Belum ada judul tersimpan</h2>
              <p>
                Buka detail film atau series, lalu simpan ke Daftar Saya.
              </p>
              <button type="button" onClick={() => navigate("/home")}>
                Jelajahi katalog
              </button>
            </section>
          ) : null
        ) : (
          <div className={styles.sections}>
            {filteredSections.map((section) =>
              section.movies.length > 0 ? (
                <MovieRow
                  key={section.title}
                  title={section.title}
                  movies={section.movies}
                  variant={section.variant}
                  savedIds={savedIdSet}
                  savingDisabled={Boolean(storageError)}
                  onToggleSaved={handleToggleSaved}
                  onShowDetails={handleShowDetails}
                />
              ) : null,
            )}
            {selectedGenre && filteredSections.every((section) => section.movies.length === 0) && (
              <p className={styles.noGenreResults} role="status">
                Belum ada {page.title.toLowerCase()} dengan genre {selectedGenre}.
              </p>
            )}
          </div>
        )}
      </main>
      <Footer />
      {selectedMovie && (
        <MovieDetailModal
          movie={selectedMovie}
          movies={CATALOG}
          isSaved={savedIdSet.has(getCatalogId(selectedMovie))}
          savingDisabled={Boolean(storageError)}
          storageError={storageError}
          onClose={handleCloseDetails}
          onToggleSaved={() => toggleSaved(getCatalogId(selectedMovie))}
          onSelectMovie={handleShowDetails}
        />
      )}
    </div>
  );
};

export default CatalogPage;
