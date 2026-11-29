import { useEffect, useRef, useState } from "react";
import HomeIcon from "../HomeIcon";
import cardStyles from "../MovieCard/MovieCard.module.css";
import styles from "./MovieDetailModal.module.css";

const getCatalogId = (movie) =>
  movie.catalogId ??
  movie.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const getMovieDetails = (movie) => ({
  ...movie,
  id: getCatalogId(movie),
  releaseYear: movie.releaseYear ?? "2023",
  description:
    movie.description ??
    `Nikmati ${movie.title}, salah satu film pilihan yang tersedia di katalog CHILL.`,
  cast: movie.cast ?? "Informasi pemeran belum tersedia",
  filmmaker: movie.filmmaker ?? "Informasi pembuat belum tersedia",
});

const normalizeGenres = (genres) =>
  Array.isArray(genres)
    ? genres.map((genre) => String(genre).trim().toLowerCase()).filter(Boolean)
    : [];

const getRecommendations = (movie, movies) => {
  const selectedGenres = new Set(normalizeGenres(movie.genres));
  if (!selectedGenres.size) return [];

  return movies
    .filter((candidate) => getCatalogId(candidate) !== getCatalogId(movie))
    .map((candidate) => ({
      movie: candidate,
      sharedGenreCount: normalizeGenres(candidate.genres).filter((genre) =>
        selectedGenres.has(genre)
      ).length,
    }))
    .filter(({ movie: candidate, sharedGenreCount }) => sharedGenreCount > 0 && candidate.image)
    .sort(
      (a, b) =>
        b.sharedGenreCount - a.sharedGenreCount ||
        (Number(b.movie.rating) || 0) - (Number(a.movie.rating) || 0)
    )
    .slice(0, 3)
    .map(({ movie: recommendation }) => recommendation);
};

const getVisibleBadges = (movie) => {
  const rawBadges = movie.badges ?? (movie.badge ? [movie.badge] : []);
  const badges = Array.isArray(rawBadges) ? rawBadges : [rawBadges];
  const candidates = [];

  if (badges.includes("Top 10")) candidates.push({ type: "top10" });
  if (movie.isPremium) candidates.push({ type: "premium" });
  badges
    .filter((badge) => badge !== "Top 10")
    .forEach((label) => candidates.push({ type: "regular", label }));

  return candidates.slice(0, 2);
};

const MovieDetailModal = ({
  movie,
  movies = [],
  isSaved,
  savingDisabled = false,
  storageError = "",
  onClose,
  onToggleSaved,
  onSelectMovie,
}) => {
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const [playMessage, setPlayMessage] = useState("");
  const [isMuted, setIsMuted] = useState(true);
  const image = movie.backdropImage ?? movie.previewImage ?? movie.image;
  const title = movie.displayTitle ?? movie.title;
  const recommendations = getRecommendations(movie, movies);
  const heroBadges = getVisibleBadges(movie);
  const heroHasTop10 = heroBadges.some((badge) => badge.type === "top10");
  const heroHasPremium = heroBadges.some((badge) => badge.type === "premium");
  const heroRegularBadges = heroBadges.filter((badge) => badge.type === "regular");
  const genres = Array.isArray(movie.genres)
    ? movie.genres
        .filter((genre) => typeof genre === "string" && genre.trim())
        .map((genre) => genre.trim())
    : [];

  useEffect(() => {
    const previousActiveElement = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "Tab") {
        const focusableButtons =
          dialogRef.current?.querySelectorAll("button:not(:disabled)");
        if (!focusableButtons?.length) return;

        const firstButton = focusableButtons[0];
        const lastButton = focusableButtons[focusableButtons.length - 1];
        if (event.shiftKey && document.activeElement === firstButton) {
          event.preventDefault();
          lastButton.focus();
        } else if (!event.shiftKey && document.activeElement === lastButton) {
          event.preventDefault();
          firstButton.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousActiveElement instanceof HTMLElement && previousActiveElement.isConnected) {
        previousActiveElement.focus();
      }
    };
  }, [onClose]);

  return (
    <div
      className={styles.backdrop}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="movie-detail-title"
      >
        <div className={styles.hero}>
          {image && <img className={styles.heroImage} src={image} alt="" />}
          <div className={styles.heroShade} />
          <button
            className={styles.soundButton}
            type="button"
            aria-label={isMuted ? "Aktifkan suara" : "Nonaktifkan suara"}
            aria-pressed={!isMuted}
            onClick={() => setIsMuted((muted) => !muted)}
          >
            <HomeIcon name={isMuted ? "volumeOff" : "volumeOn"} size={20} />
          </button>
          <button
            ref={closeButtonRef}
            className={styles.closeButton}
            type="button"
            aria-label="Tutup detail"
            onClick={onClose}
          >
            <HomeIcon name="close" size={20} />
          </button>
          <div className={styles.heroTitle}>
            <h2 id="movie-detail-title">{title}</h2>
            <div className={styles.heroActions}>
              <button
                className={styles.playButton}
                type="button"
                onClick={() => setPlayMessage("Pemutaran belum tersedia.")}
              >
                Mulai
              </button>
              <button
                className={styles.heroSaveButton}
                type="button"
                aria-label={isSaved ? "Hapus dari Daftar Saya" : "Tambahkan ke Daftar Saya"}
                aria-pressed={isSaved}
                onClick={onToggleSaved}
                disabled={savingDisabled}
              >
                <HomeIcon name={isSaved ? "check" : "plus"} size={20} />
              </button>
              {(heroHasTop10 || heroHasPremium || heroRegularBadges.length > 0) && (
                <div className={styles.heroActionBadges}>
                  {heroHasTop10 && (
                    <span className={styles.heroActionTopBadge}>
                      <span>Top</span>
                      <strong>10</strong>
                    </span>
                  )}
                  {heroHasPremium && (
                    <span
                      className={`${cardStyles.premiumBadge} ${styles.heroActionBadge}`}
                      aria-label="Konten Premium"
                    >
                      Premium
                    </span>
                  )}
                  {heroRegularBadges.map((badge, index) => (
                    <span
                      key={`${badge.label}-${index}`}
                      className={`${cardStyles.badge} ${cardStyles.episodeBadge} ${styles.heroActionBadge}`}
                    >
                      {badge.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={styles.content}>
          <div className={styles.detailsGrid}>
            <div>
              <div className={styles.metadata}>
                {movie.releaseYear && <span>{movie.releaseYear}</span>}
                {movie.duration && <span>{movie.duration}</span>}
                {movie.ageRating && <span className={styles.ageRating}>{movie.ageRating}</span>}
              </div>
              {movie.description && <p className={styles.description}>{movie.description}</p>}
              {playMessage && (
                <p className={styles.playMessage} role="status">
                  {playMessage}
                </p>
              )}
            </div>

            <dl className={styles.credits} aria-label="Informasi film">
              <div>
                <dt>Cast</dt>
                <dd>{movie.cast ?? "Informasi pemeran belum tersedia"}</dd>
              </div>
              <div>
                <dt>Genre</dt>
                <dd>{genres.length ? genres.join(", ") : "Belum tersedia"}</dd>
              </div>
              <div>
                <dt>Pembuat Film</dt>
                <dd>{movie.filmmaker ?? "Informasi pembuat belum tersedia"}</dd>
              </div>
            </dl>
          </div>

          {storageError && (
            <p className={styles.storageError} role="alert">
              {storageError}
            </p>
          )}

          {recommendations.length > 0 && (
            <section className={styles.recommendations} aria-labelledby="recommendations-heading">
              <h3 id="recommendations-heading">Rekomendasi Serupa</h3>
              <div className={styles.recommendationList}>
                {recommendations.map((recommendation) => {
                  const badges = getVisibleBadges(recommendation);
                  const showTop10 = badges.some((badge) => badge.type === "top10");
                  const showPremium = badges.some((badge) => badge.type === "premium");
                  const regularBadges = badges.filter((badge) => badge.type === "regular");

                  return (
                    <button
                      key={recommendation.id}
                      className={styles.recommendationCard}
                      type="button"
                      aria-label={`Lihat rekomendasi ${recommendation.title}`}
                      onClick={() => {
                        setPlayMessage("");
                        onSelectMovie?.(getMovieDetails(recommendation));
                      }}
                    >
                      <img src={recommendation.image} alt="" loading="lazy" />
                      {showTop10 && (
                        <span className={`${cardStyles.badge} ${cardStyles.topBadge}`}>
                          <span className={cardStyles.topBadgeText}>
                            <span>Top</span>
                            <strong>10</strong>
                          </span>
                        </span>
                      )}
                      {(showPremium || regularBadges.length > 0) && (
                        <span className={cardStyles.badgeGroup}>
                          {showPremium && (
                            <span className={cardStyles.premiumBadge} aria-label="Konten Premium">
                              Premium
                            </span>
                          )}
                          {regularBadges.map((badge, index) => (
                            <span
                              key={`${badge.label}-${index}`}
                              className={`${cardStyles.badge} ${cardStyles.episodeBadge}`}
                            >
                              {badge.label}
                            </span>
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </section>
    </div>
  );
};

export default MovieDetailModal;
