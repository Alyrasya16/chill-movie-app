import api from "./axiosInstance";

const MOVIES_PATH = "movies";

export const getMovies = async () => {
  // Firebase RTDB REST mengembalikan object { id: { ...fields } } atau null
  const response = await api.get(`/${MOVIES_PATH}.json`);
  const raw = response.data || {};
  const data = Object.entries(raw).map(([id, item]) => ({
    id,
    ...item,
  }));
  return { data };
};

export const getMovieById = async (id) => {
  const response = await api.get(`/${MOVIES_PATH}/${id}.json`);
  if (response.data !== null) {
    return { data: { id, ...response.data } };
  }
  return { data: null };
};

export const createMovie = async (data) => {
  const response = await api.post(`/${MOVIES_PATH}.json`, data);
  // Respons POST RTDB: { name: "<id_dibuat_firebase>" }
  return { data: { id: response.data.name, ...data } };
};

export const updateMovie = async (id, data) => {
  await api.patch(`/${MOVIES_PATH}/${id}.json`, data);
  return { data: { id, ...data } };
};

export const deleteMovie = async (id) => {
  await api.delete(`/${MOVIES_PATH}/${id}.json`);
  return { data: { id } };
};
