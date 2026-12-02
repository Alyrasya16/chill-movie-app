import { useState, useEffect, useCallback } from "react";
import { getSavedMovies, createSavedMovie, deleteSavedMovie } from "../services/api";

const getErrorMessage = (error) =>
  error instanceof Error
    ? error.message
    : "Daftar Saya tidak dapat diakses.";

export const useSavedMovies = () => {
  const [savedItems, setSavedItems] = useState([]);
  const [storageError, setStorageError] = useState("");
  const [loading, setLoading] = useState(true);

  const savedIds = savedItems.map((item) => item.movieId);

  useEffect(() => {
    let mounted = true;
    const fetchSavedMovies = async () => {
      try {
        const response = await getSavedMovies();
        if (mounted) {
          setSavedItems(response.data || []);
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

  const toggleSaved = useCallback(async (id, title) => {
    if (typeof id !== "string" || id.length === 0) {
      setStorageError("Judul tidak dapat ditambahkan ke Daftar Saya.");
      return false;
    }

    const isSaved = savedIds.includes(id);

    try {
      if (isSaved) {
        const savedItem = savedItems.find((item) => item.movieId === id);
        if (savedItem && savedItem.id) {
          await deleteSavedMovie(savedItem.id);
        }
        setSavedItems((prev) => prev.filter((item) => item.movieId !== id));
      } else {
        await createSavedMovie({ movieId: id, movieTitle: title || id });
        const response = await getSavedMovies();
        setSavedItems(response.data || []);
      }
      setStorageError("");
      return true;
    } catch (error) {
      setStorageError(getErrorMessage(error));
      return false;
    }
  }, [savedItems, savedIds]);

  return {
    savedItems,
    savedIds,
    storageError,
    loading,
    toggleSaved,
  };
};
