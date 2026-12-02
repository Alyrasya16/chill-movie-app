import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getMovies,
  createMovie,
  updateMovie,
  deleteMovie,
} from "../../services/api";

// Async thunk untuk fetch data film
export const fetchMovies = createAsyncThunk(
  "movies/fetchMovies",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getMovies();
      return response.data || [];
    } catch (error) {
      return rejectWithValue(error.message || "Gagal memuat data film");
    }
  }
);

// Async thunk untuk add film
export const addMovie = createAsyncThunk(
  "movies/addMovie",
  async (movieData, { rejectWithValue }) => {
    try {
      const response = await createMovie(movieData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message || "Gagal menambahkan film");
    }
  }
);

// Async thunk untuk edit film
export const editMovie = createAsyncThunk(
  "movies/editMovie",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      await updateMovie(id, data);
      return { id, data };
    } catch (error) {
      return rejectWithValue(error.message || "Gagal memperbarui film");
    }
  }
);

// Async thunk untuk delete film
export const removeMovie = createAsyncThunk(
  "movies/removeMovie",
  async (id, { rejectWithValue }) => {
    try {
      await deleteMovie(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message || "Gagal menghapus film");
    }
  }
);

const initialState = {
  items: [],
  loading: false,
  error: null,
};

const moviesSlice = createSlice({
  name: "movies",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchMovies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMovies.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add
      .addCase(addMovie.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addMovie.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
      })
      .addCase(addMovie.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Edit
      .addCase(editMovie.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(editMovie.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(
          (item) => item.id === action.payload.id
        );
        if (index !== -1) {
          state.items[index] = { ...state.items[index], ...action.payload.data };
        }
      })
      .addCase(editMovie.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete
      .addCase(removeMovie.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeMovie.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter(
          (item) => item.id !== action.payload
        );
      })
      .addCase(removeMovie.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = moviesSlice.actions;

export default moviesSlice.reducer;