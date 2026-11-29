import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import HomeIcon from "../HomeIcon"
import styles from "./HeroBanner.module.css"

const AUTO_ADVANCE_DELAY = 5000
const FADE_DURATION = 400
const SWIPE_THRESHOLD = 50

const getHorizontalBackdrop = (movie) => {
  const image = movie?.backdropImage
  return typeof image === "string" && /(?:^|\/)poster-horizontal(?:\/|[-_])/i.test(image)
    ? image
    : ""
}

const HeroBanner = ({ slides = [], onShowDetails }) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [outgoingIndex, setOutgoingIndex] = useState(null)
  const [isMuted, setIsMuted] = useState(true)
  const activeIndexRef = useRef(0)
  const pointerStartX = useRef(null)
  const fadeTimeout = useRef(null)

  const heroSlides = useMemo(
    () => slides.filter((movie) => movie?.title && getHorizontalBackdrop(movie)),
    [slides],
  )
  const slideCount = heroSlides.length
  const currentIndex = slideCount ? activeIndex % slideCount : 0
  const activeSlide = heroSlides[currentIndex]
  const outgoingSlide =
    outgoingIndex === null ? null : heroSlides[outgoingIndex]

  const moveSlide = useCallback((direction) => {
    if (slideCount < 2) return

    const previousIndex = activeIndexRef.current % slideCount
    const nextIndex =
      (previousIndex + direction + slideCount) % slideCount
    activeIndexRef.current = nextIndex
    setOutgoingIndex(previousIndex)
    setActiveIndex(nextIndex)

    if (fadeTimeout.current) {
      window.clearTimeout(fadeTimeout.current)
    }
    fadeTimeout.current = window.setTimeout(() => {
      setOutgoingIndex(null)
      fadeTimeout.current = null
    }, FADE_DURATION)
  }, [slideCount])

  useEffect(() => {
    if (slideCount < 2) return undefined

    const timeout = window.setTimeout(
      () => moveSlide(1),
      AUTO_ADVANCE_DELAY,
    )
    return () => window.clearTimeout(timeout)
  }, [currentIndex, slideCount, moveSlide])

  useEffect(() => () => {
    if (fadeTimeout.current) {
      window.clearTimeout(fadeTimeout.current)
    }
  }, [])

  const handlePointerDown = (event) => {
    if (event.button !== 0 || !event.isPrimary) return
    if (event.target instanceof Element && event.target.closest("button")) return

    pointerStartX.current = event.clientX
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerUp = (event) => {
    if (pointerStartX.current === null) return

    const distance = event.clientX - pointerStartX.current
    pointerStartX.current = null
    if (Math.abs(distance) >= SWIPE_THRESHOLD) {
      moveSlide(distance < 0 ? 1 : -1)
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      moveSlide(1)
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      moveSlide(-1)
    }
  }

  if (!activeSlide) return null

  return (
    <section
      className={styles.hero}
      role="region"
      aria-roledescription="carousel"
      aria-label={`Pilihan utama: ${activeSlide.title}`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerStartX.current = null
      }}
    >
      {outgoingSlide && (
        <div
          className={`${styles.backdrop} ${styles.backdropLeaving}`}
          style={{ "--hero-image": `url("${getHorizontalBackdrop(outgoingSlide)}")` }}
          aria-hidden="true"
        />
      )}
      <div
        key={`${activeSlide.catalogId ?? activeSlide.id ?? activeSlide.title}-${currentIndex}`}
        className={`${styles.backdrop} ${styles.backdropEntering}`}
        style={{ "--hero-image": `url("${getHorizontalBackdrop(activeSlide)}")` }}
        aria-hidden="true"
      />
      <div
        key={`content-${activeSlide.catalogId ?? activeSlide.id ?? activeSlide.title}-${currentIndex}`}
        className={`${styles.content} ${styles.contentEntering}`}
      >
        <h1>{activeSlide.title}</h1>
        <p>{activeSlide.description}</p>
        <div className={styles.actions}>
          <button className={styles.playButton} type="button">
            Mulai
          </button>
          <button
            className={styles.moreButton}
            type="button"
            onClick={() => onShowDetails?.(activeSlide)}
          >
            <HomeIcon name="info" size={18} /> Selengkapnya
          </button>
          {activeSlide.ageRating && (
            <span className={styles.ageRating}>{activeSlide.ageRating}</span>
          )}
        </div>
      </div>
      <button
        className={styles.soundButton}
        type="button"
        aria-label={isMuted ? "Nyalakan suara" : "Matikan suara"}
        aria-pressed={!isMuted}
        onClick={() => setIsMuted((muted) => !muted)}
      >
        <HomeIcon name={isMuted ? "volumeOff" : "volumeOn"} size={20} />
      </button>
    </section>
  )
}

export default HeroBanner
