import api from "./axiosInstance";

const SAVED_MOVIES_PATH = "saved-movies";

export const getSavedMovies = async () => {
  const response = await api.get(`/${SAVED_MOVIES_PATH}.json`);
  const raw = response.data || {};
  const data = Object.entries(raw).map(([id, item]) => ({
    id,
    ...item,
  }));
  return { data };
};

export const createSavedMovie = async (data) => {
  const response = await api.post(`/${SAVED_MOVIES_PATH}.json`, data);
  return { data: { id: response.data.name, ...data } };
};

export const deleteSavedMovie = async (id) => {
  await api.delete(`/${SAVED_MOVIES_PATH}/${id}.json`);
  return { data: { id } };
};
