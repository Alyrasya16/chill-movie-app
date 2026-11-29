import { useState } from "react"
import HomeIcon from "../HomeIcon"
import styles from "./MovieCard.module.css"

const MovieCard = ({
  movie,
  variant = "portrait",
  isSaved = false,
  onToggleSaved,
  onShowDetails,
  savingDisabled = false,
}) => {
  const isLandscape = variant === "landscape"
  const isGrid = variant === "grid"
  const [playMessage, setPlayMessage] = useState("")

  // Normalisasi badge: dukung both badges (array) dan badge (string lama)
  const rawBadges = movie.badges ?? (movie.badge ? [movie.badge] : [])
  const badges = Array.isArray(rawBadges) ? rawBadges : [rawBadges]

  // Kumpulkan kandidat badge dan batasi maksimal 2 badge per card
  // Prioritas: Top 10 → Premium → badge reguler lainnya
  const badgeCandidates = []
  if (badges.includes("Top 10")) badgeCandidates.push({ type: "top10", label: "Top 10" })
  if (movie.isPremium) badgeCandidates.push({ type: "premium", label: "Premium" })
  badges.filter((badge) => badge !== "Top 10").forEach((badge) =>
    badgeCandidates.push({ type: "regular", label: badge })
  )
  const visibleBadges = badgeCandidates.slice(0, 2)

  const showTop10 = visibleBadges.some((b) => b.type === "top10")
  const showPremium = visibleBadges.some((b) => b.type === "premium")
  const regularBadges = visibleBadges.filter((b) => b.type === "regular")

  return (
    <article
      className={`${styles.card} ${isLandscape ? styles.landscape : isGrid ? styles.grid : styles.portrait}`}
    >
      <button
        className={styles.posterTrigger}
        type="button"
        aria-label={`Lihat detail ${movie.title}`}
        onClick={() => onShowDetails?.(movie)}
        disabled={!onShowDetails}
      >
        {movie.image ? (
          <img
            className={styles.poster}
            src={isLandscape ? movie.previewImage ?? movie.image : movie.image}
            alt=""
            loading="lazy"
          />
        ) : (
          <span className={styles.posterFallback} aria-hidden="true">
            <span>THE</span>
            <strong>BATMAN</strong>
          </span>
        )}
        <span className={styles.shade} />
      </button>
      {visibleBadges.length > 0 && (
        <>
          {showTop10 && (
            <span className={`${styles.badge} ${styles.topBadge}`}>
              <span className={styles.topBadgeText}>
                <span>Top</span>
                <strong>10</strong>
              </span>
            </span>
          )}
          <div className={styles.badgeGroup}>
            {showPremium && (
              <span className={styles.premiumBadge} aria-label="Konten Premium">
                Premium
              </span>
            )}
            {regularBadges.map((badge, i) => (
              <span
                key={i}
                className={`${styles.badge} ${styles.episodeBadge}`}
              >
                {badge.label}
              </span>
            ))}
          </div>
        </>
      )}
      {isLandscape ? (
        <div className={styles.landscapeDetails}>
          <h3>{movie.title}</h3>
          <span className={styles.rating}>
            <HomeIcon name="star" size={14} /> {movie.rating}
          </span>
        </div>
      ) : (
        <>
          <div className={styles.preview}>
            <div className={styles.previewImage}>
              <img src={movie.previewImage} alt="" loading="lazy" />
            </div>
            <div className={styles.previewBody}>
              <div className={styles.previewActions}>
                <button
                  className={`${styles.previewAction} ${styles.playAction}`}
                  type="button"
                  aria-label={`Mulai ${movie.title}`}
                  onClick={() => setPlayMessage("Pemutaran belum tersedia.")}
                >
                  <HomeIcon name="play" size={16} />
                </button>
                <button
                  className={`${styles.previewAction} ${styles.saveAction}`}
                  type="button"
                  aria-label={isSaved ? `Hapus ${movie.title} dari Daftar Saya` : `Tambahkan ${movie.title} ke Daftar Saya`}
                  aria-pressed={isSaved}
                  onClick={() => onToggleSaved?.(movie)}
                  disabled={!onToggleSaved || savingDisabled}
                >
                  <HomeIcon name={isSaved ? "check" : "plus"} size={16} />
                </button>
                <button
                  className={`${styles.previewAction} ${styles.detailsAction}`}
                  type="button"
                  aria-label={`Buka detail ${movie.title}`}
                  onClick={() => onShowDetails?.(movie)}
                  disabled={!onShowDetails}
                >
                  <HomeIcon name="chevronDown" size={17} />
                </button>
              </div>
              <div className={styles.metadata}>
                <span>{movie.ageRating}</span>
                <span>{movie.duration}</span>
              </div>
              <p>{movie.genres?.join(" • ")}</p>
              {playMessage && (
                <p className={styles.playMessage} role="status">
                  {playMessage}
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </article>
  )
}

export default MovieCard
