import { create } from "zustand";
import { getUsers } from "../services/api";

const useUserStore = create((set) => ({
  user: null,
  loading: true,
  error: "",

  // Fetch data user dari Firebase (users[0])
  fetchUser: async () => {
    try {
      const response = await getUsers();
      if (response.data && response.data.length > 0) {
        set({ user: response.data[0], loading: false, error: "" });
      } else {
        set({ loading: false, error: "Data pengguna tidak ditemukan." });
      }
    } catch (err) {
      set({ loading: false, error: err.message || "Gagal memuat data pengguna." });
    }
  },

  // Update data user (dipakai saat edit profil)
  setUser: (userData) => set({ user: userData, loading: false }),

  // Logout / hapus user dari store
  logout: () => set({ user: null, loading: false }),
}));

export default useUserStore;