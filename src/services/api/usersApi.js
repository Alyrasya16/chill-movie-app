import api from "./axiosInstance";

const USERS_PATH = "users";

export const getUsers = async () => {
  const response = await api.get(`/${USERS_PATH}.json`);
  const raw = response.data || {};
  const data = Object.entries(raw).map(([id, item]) => ({
    id,
    ...item,
  }));
  return { data };
};

export const getUserById = async (id) => {
  const response = await api.get(`/${USERS_PATH}/${id}.json`);
  if (response.data !== null) {
    return { data: { id, ...response.data } };
  }
  return { data: null };
};

export const updateUser = async (id, data) => {
  await api.patch(`/${USERS_PATH}/${id}.json`, data);
  return { data: { id, ...data } };
};

export const createUser = async (data) => {
  const response = await api.post(`/${USERS_PATH}.json`, data);
  return { data: { id: response.data.name, ...data } };
};
