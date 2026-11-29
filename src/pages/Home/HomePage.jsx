import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import Footer from "../../components/home/Footer/Footer";
import HeroBanner from "../../components/home/HeroBanner/HeroBanner";
import MovieDetailModal from "../../components/home/MovieDetailModal/MovieDetailModal";
import MovieRow from "../../components/home/MovieRow/MovieRow";
import Navbar from "../../components/home/Navbar/Navbar";
import { getMovies } from "../../services/api";
import { useSavedMovies } from "../../hooks/useSavedMovies";
import styles from "./HomePage.module.css";

const navigationItems = [
  { label: "Series", href: "/series" },
  { label: "Film", href: "/film" },
  { label: "Daftar Saya", href: "/my-list" },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movies, setMovies] = useState([]);
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(true);
  const { savedIds, storageError, toggleSaved } = useSavedMovies();
  const savedIdSet = useMemo(() => new Set(savedIds), [savedIds]);
  const handleCloseDetails = useCallback(() => setSelectedMovie(null), []);

  useEffect(() => {
    let mounted = true;
    const fetchMovies = async () => {
      try {
        const response = await getMovies();
        if (mounted) {
          setMovies(response.data || []);
          setApiError("");
        }
      } catch (error) {
        if (mounted) {
          setApiError(error.message || "Gagal memuat data film.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    fetchMovies();
    return () => {
      mounted = false;
    };
  }, []);

  const catalogMovies = useMemo(() => {
    if (!movies || movies.length === 0) return {};

    const SERIES_IDS = new Set([
      "alice-in-borderland",
      "all-of-us-are-dead",
      "blue-lock",
      "duty-after-school",
      "happiness",
      "my-perfect-stranger",
      "ted-lasso",
      "baymax",
      "my-hero-academia",
    ]);

    const getCatalogId = (movie) =>
      movie.catalogId ??
      movie.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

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
    return { CATALOG, getCatalogId, getCatalogType };
  }, [movies]);

  const {
    CATALOG = [],
    getCatalogId,
    getCatalogType,
  } = catalogMovies;

  const CONTINUE_WATCHING = CATALOG.slice(0, 8);
  const TOP_RATING = [...CATALOG].sort(
    (a, b) => Number(b.rating) - Number(a.rating)
  ).slice(0, 8);
  const TRENDING_MOVIES = CATALOG.slice(0, 8);
  const NEW_RELEASES = CATALOG.slice(0, 8);

  const handleShowDetails = (movie) => {
    setSelectedMovie({
      ...movie,
      id: getCatalogId(movie),
      type: getCatalogType(movie),
      releaseYear: movie.releaseYear ?? "2023",
      description:
        movie.description ??
        `Nikmati ${movie.title}, salah satu film pilihan yang tersedia di katalog CHILL.`,
      cast: movie.cast ?? "Informasi pemeran belum tersedia",
      filmmaker: movie.filmmaker ?? "Informasi pembuat belum tersedia",
    });
  };

  const handleToggleSaved = (movie) => toggleSaved(getCatalogId(movie));
  const handleShowFeaturedDetails = (movie) => {
    handleShowDetails({
      ...movie,
      image: movie.backdropImage,
      previewImage: movie.backdropImage,
    });
  };
  const profileItems = [
    { label: "Profil Saya", icon: "user", onSelect: () => navigate("/profile") },
    {
      label: "Ubah Premium",
      icon: "crown",
      onSelect: () => navigate("/profile#premium"),
    },
    { label: "Keluar", icon: "logout", onSelect: () => navigate("/login") },
  ];

  if (loading) {
    return (
      <div className={styles.homePage}>
        <Navbar navigationItems={navigationItems} profileItems={profileItems} />
        <main className={styles.rows}>
          <div className={styles.loadingCenter}>
            <p>Memuat data...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className={styles.homePage}>
      <Navbar navigationItems={navigationItems} profileItems={profileItems} />
      <main>
        {apiError && (
          <p className={styles.storageError} role="alert">
            {apiError}
          </p>
        )}
        {storageError && (
          <p className={styles.storageError} role="alert">
            {storageError}
          </p>
        )}
        {CATALOG.length > 0 ? (
          <>
            <HeroBanner
              slides={CATALOG}
              onShowDetails={handleShowFeaturedDetails}
            />
            <div className={styles.rows}>
              <MovieRow
                id="daftar-saya"
                title="Melanjutkan Tonton Film"
                movies={CONTINUE_WATCHING}
                variant="landscape"
                savedIds={savedIdSet}
                savingDisabled={Boolean(storageError)}
                onToggleSaved={handleToggleSaved}
                onShowDetails={handleShowDetails}
              />
              <MovieRow
                id="series"
                title="Top Rating Film dan Series Hari ini"
                movies={TOP_RATING}
                variant="portrait"
                savedIds={savedIdSet}
                savingDisabled={Boolean(storageError)}
                onToggleSaved={handleToggleSaved}
                onShowDetails={handleShowDetails}
              />
              <MovieRow
                id="film"
                title="Film Trending"
                movies={TRENDING_MOVIES}
                variant="portrait"
                savedIds={savedIdSet}
                savingDisabled={Boolean(storageError)}
                onToggleSaved={handleToggleSaved}
                onShowDetails={handleShowDetails}
              />
              <MovieRow
                id="rilis-baru"
                title="Rilis Baru"
                movies={NEW_RELEASES}
                variant="portrait"
                savedIds={savedIdSet}
                savingDisabled={Boolean(storageError)}
                onToggleSaved={handleToggleSaved}
                onShowDetails={handleShowDetails}
              />
            </div>
          </>
        ) : (
          <div className={styles.emptyState}>
            <p className={styles.emptyMessage} role="alert">
              Tidak ada data film yang tersedia.
            </p>
          </div>
        )}
      </main>
      {selectedMovie && (
        <MovieDetailModal
          movie={selectedMovie}
          movies={CATALOG}
          isSaved={savedIdSet.has(selectedMovie.id)}
          savingDisabled={Boolean(storageError)}
          storageError={storageError}
          onClose={handleCloseDetails}
          onToggleSaved={() => toggleSaved(selectedMovie.id)}
          onSelectMovie={handleShowDetails}
        />
      )}
      <Footer />
    </div>
  );
};

export default HomePage;
