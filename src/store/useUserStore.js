import { create } from "zustand";
import { getUsers, getUserById, updateUser, createUser } from "../services/api";

const useUserStore = create((set) => ({
  user: null,
  loading: true,
  error: "",

  // Fetch data user dari Firebase berdasarkan ID
  fetchUser: async (userId = null) => {
    try {
      if (userId) {
        const response = await getUserById(userId);
        if (response.data) {
          set({ user: { id: userId, ...response.data }, loading: false, error: "" });
        } else {
          set({ loading: false, error: "Data pengguna tidak ditemukan." });
        }
      } else {
        const response = await getUsers();
        if (response.data && response.data.length > 0) {
          const firstUser = response.data[0];
          set({ user: { id: firstUser.id, ...firstUser }, loading: false, error: "" });
        } else {
          set({ loading: false, error: "Data pengguna tidak ditemukan." });
        }
      }
    } catch (err) {
      set({ loading: false, error: err.message || "Gagal memuat data pengguna." });
    }
  },

  // Login user - set user ke store setelah berhasil login
  loginUser: (userData) => set({ user: userData, loading: false, error: "" }),

  // Update data user (dipakai saat edit profil)
  setUser: (userData) => set({ user: userData, loading: false }),

  // Logout / hapus user dari store
  logout: () => set({ user: null, loading: false, error: "" }),
}));

export default useUserStore;
