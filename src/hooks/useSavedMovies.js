import { useState, useEffect, useCallback } from "react";
import { getSavedMovies, createSavedMovie, deleteSavedMovie } from "../services/api";

const getErrorMessage = (error) =>
  error instanceof Error
    ? error.message
    : "Daftar Saya tidak dapat diakses.";

export const useSavedMovies = () => {
  const [savedIds, setSavedIds] = useState([]);
  const [storageError, setStorageError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchSavedMovies = async () => {
      try {
        const response = await getSavedMovies();
        if (mounted) {
          setSavedIds(response.data.map((item) => item.movieId));
          setStorageError("");
        }
      } catch (error) {
        if (mounted) {
          setStorageError(getErrorMessage(error));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    fetchSavedMovies();
    return () => {
      mounted = false;
    };
  }, []);

  const toggleSaved = useCallback(async (id) => {
    if (typeof id !== "string" || id.length === 0) {
      setStorageError("Judul tidak dapat ditambahkan ke Daftar Saya.");
      return false;
    }

    const isSaved = savedIds.includes(id);

    try {
      if (isSaved) {
        // Cari id saved-movies dari database berdasarkan movieId
        // Karena deleteSavedMovie butuh id dari resource saved-movies, 
        // kita butuh mapping. Untuk sekarang kita asumsi id saved-movies = movieId
        // atau kita fetch dulu untuk mendapatkan id yang benar.
        const response = await getSavedMovies();
        const savedItem = response.data.find((item) => item.movieId === id);
        if (savedItem && savedItem.id) {
          await deleteSavedMovie(savedItem.id);
        }
        setSavedIds((prev) => prev.filter((savedId) => savedId !== id));
      } else {
        await createSavedMovie({ movieId: id, movieTitle: id });
        setSavedIds((prev) => [...prev, id]);
      }
      setStorageError("");
      return true;
    } catch (error) {
      setStorageError(getErrorMessage(error));
      return false;
    }
  }, [savedIds]);

  return {
    savedIds,
    storageError,
    loading,
    toggleSaved,
  };
};
