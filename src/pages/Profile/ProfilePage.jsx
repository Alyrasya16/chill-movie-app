import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import Footer from "../../components/home/Footer/Footer";
import HomeIcon from "../../components/home/HomeIcon";
import MovieCard from "../../components/home/MovieCard/MovieCard";
import MovieDetailModal from "../../components/home/MovieDetailModal/MovieDetailModal";
import Navbar from "../../components/home/Navbar/Navbar";
import userIcon from "../../assets/icons/user-icon.png";
import useUserStore from "../../store/useUserStore";
import { getMovies, getUsers, updateUser } from "../../services/api";
import { useSavedMovies } from "../../hooks/useSavedMovies";
import styles from "./ProfilePage.module.css";

const DEFAULT_PROFILE = {
  username: "William",
  email: "william1980@gmail.com",
  avatar: userIcon,
  subscription: "inactive",
};

const getCatalogId = (movie) =>
  movie.catalogId ??
  movie.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const ProfilePage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [username, setUsername] = useState(DEFAULT_PROFILE.username);
  const [email, setEmail] = useState(DEFAULT_PROFILE.email);
  const [avatar, setAvatar] = useState(DEFAULT_PROFILE.avatar);
  const [password, setPassword] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileNotice, setProfileNotice] = useState("");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movies, setMovies] = useState([]);
  const [apiError, setApiError] = useState("");
  const [userError, setUserError] = useState("");
  const [loading, setLoading] = useState(true);
  const { user: storeUser, loading: storeLoading, setUser: setStoreUser, fetchUser: fetchStoreUser } = useUserStore();
  const { savedIds, storageError, toggleSaved } = useSavedMovies();
  const savedIdSet = useMemo(() => new Set(savedIds), [savedIds]);

  useEffect(() => {
    let mounted = true;
    const fetchMovies = async () => {
      try {
        const response = await getMovies();
        if (mounted) {
          setMovies(response.data || []);
          setApiError("");
        }
      } catch (error) {
        if (mounted) {
          setApiError(error.message || "Gagal memuat data film.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    fetchMovies();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const fetchUser = async () => {
      try {
        await fetchStoreUser();
        if (mounted) {
          const user = storeUser;
          if (user) {
            setProfile({
              username: user.username || DEFAULT_PROFILE.username,
              email: user.email || DEFAULT_PROFILE.email,
              avatar: user.avatar || DEFAULT_PROFILE.avatar,
              subscription: user.subscription || DEFAULT_PROFILE.subscription,
            });
            setUsername(user.username || DEFAULT_PROFILE.username);
            setEmail(user.email || DEFAULT_PROFILE.email);
            setAvatar(user.avatar || DEFAULT_PROFILE.avatar);
          }
          setUserError("");
        }
      } catch (error) {
        if (mounted) {
          setUserError(error.message || "Gagal memuat data profil.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    fetchUser();
    return () => {
      mounted = false;
    };
  }, [storeUser, fetchStoreUser]);

  const savedMovies = movies.filter((movie) =>
    savedIdSet.has(getCatalogId(movie))
  );
  const isSubscribed = profile.subscription === "active";

  const showProfileNotice = (message) => {
    setProfileNotice(message);
    setTimeout(() => {
      setProfileNotice("");
    }, 3000);
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    const updatedProfile = {
      ...profile,
      username: username.trim(),
      email: email.trim(),
      avatar,
      ...(password ? { password } : {}),
    };

    try {
      const users = await getUsers();
      if (users.data && users.data.length > 0) {
        const userId = users.data[0].id;
        await updateUser(userId, updatedProfile);
        setProfile(updatedProfile);
        setUsername(updatedProfile.username);
        setEmail(updatedProfile.email);
        setStoreUser(updatedProfile);
        setProfileError("");
        showProfileNotice("Profil berhasil disimpan.");
      } else {
        setProfileError("Data pengguna tidak ditemukan.");
      }
    } catch (error) {
      setProfileError("Profil gagal disimpan.");
      setProfileNotice("");
    }
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";

    if (!file.type.startsWith("image/")) {
      setProfileError("Pilih file gambar untuk foto profil.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setProfileError("Ukuran foto maksimal 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
        setProfileError("");
        setProfileNotice("");
      } else {
        setProfileError("Foto profil tidak dapat dibaca.");
      }
    };
    reader.onerror = () => setProfileError("Foto profil tidak dapat dibaca.");
    reader.readAsDataURL(file);
  };

  const handleSubscribeDemo = async () => {
    const updatedProfile = { ...profile, subscription: "active" };

    try {
      const users = await getUsers();
      if (users.data && users.data.length > 0) {
        const userId = users.data[0].id;
        await updateUser(userId, updatedProfile);
        setProfile(updatedProfile);
        setStoreUser(updatedProfile);
        setProfileError("");
        showProfileNotice("Mode demo: status premium diperbarui tanpa transaksi.");
      } else {
        setProfileError("Data pengguna tidak ditemukan.");
      }
    } catch (error) {
      setProfileError("Status premium demo gagal disimpan.");
      setProfileNotice("");
    }
  };

  const handleCloseDetails = useCallback(() => setSelectedMovie(null), []);
  const handleShowDetails = useCallback((movie) => {
    setSelectedMovie({
      ...movie,
      id: getCatalogId(movie),
      releaseYear: movie.releaseYear ?? "2023",
      description:
        movie.description ??
        `Nikmati ${movie.title}, salah satu film pilihan yang tersedia di katalog CHILL.`,
      cast: movie.cast ?? "Informasi pemeran belum tersedia",
      filmmaker: movie.filmmaker ?? "Informasi pembuat belum tersedia",
    });
  }, []);
  const handleToggleSaved = useCallback((movie) => toggleSaved(movie.id), [toggleSaved]);
  const profileItems = [
    { label: "Profil Saya", icon: "user", onSelect: () => navigate("/profile") },
    {
      label: "Ubah Premium",
      icon: "crown",
      onSelect: () => document.getElementById("premium")?.scrollIntoView({ behavior: "smooth" }),
    },
    { label: "Keluar", icon: "logout", onSelect: () => navigate("/login") },
  ];

  return (
    <div className={styles.profilePage}>
      <Navbar
        homePath="/home"
        navigationItems={[
          { label: "Series", href: "/series" },
          { label: "Film", href: "/film" },
          { label: "Daftar Saya", href: "/my-list" },
        ]}
        profileItems={profileItems}
      />
      {loading || storeLoading ? (
        <main className={styles.main}>
          <p>Memuat data...</p>
        </main>
      ) : (
        <main className={styles.main}>
          <h1 className={styles.pageTitle}>Profil Saya</h1>
          {(profileError || storageError || apiError || userError) && (
            <p className={styles.errorMessage} role="alert">
              {profileError || storageError || apiError || userError}
            </p>
          )}
        {profileNotice && (
          <p className={styles.successMessage} role="status">
            {profileNotice}
          </p>
        )}

        <div className={styles.content}>
          <form className={styles.profileForm} onSubmit={handleSaveProfile}>
            <div className={styles.formHeading}>
              <img className={styles.avatar} src={avatar} alt="Foto profil" />
              <div>
                <label className={styles.uploadButton}>
                  Ubah Foto
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    aria-label="Ubah foto profil"
                  />
                </label>
                <p>
                  <HomeIcon name="file" size={14} />
                  Maksimal 2 MB
                </p>
              </div>
            </div>

            <label className={styles.field}>
              <span>Nama Pengguna</span>
              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
                autoComplete="name"
              />
              <span className={styles.editIcon} aria-hidden="true">
                <HomeIcon name="edit" size={16} />
              </span>
            </label>
            <label className={styles.field}>
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
              />
            </label>
            <label className={styles.field}>
              <span>Kata Sandi</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              <span className={styles.editIcon} aria-hidden="true">
                <HomeIcon name="edit" size={16} />
              </span>
              <small className={styles.visuallyHidden} id="password-note">
                Kata sandi akan diperbarui jika diisi.
              </small>
            </label>
            <button className={styles.saveButton} type="submit">
              Simpan
            </button>
          </form>

          <section
            className={`${styles.premiumCard} ${isSubscribed ? styles.activePremium : ""}`}
            id="premium"
            aria-labelledby="premium-heading"
          >
            <div className={styles.premiumHeading}>
              <span className={styles.crown} aria-hidden="true">
                🎉
              </span>
              <div>
                {isSubscribed && <span className={styles.activeBadge}>Aktif</span>}
                <h2 id="premium-heading">
                  {isSubscribed ? "Akun Premium Individual ✨" : "Saat ini anda belum berlangganan"}
                </h2>
                <p className={styles.premiumDescription}>
                  {isSubscribed
                    ? "Saat ini kamu sedang menggunakan akses akun premium."
                    : "Dapatkan Akses Tak Terbatas ke Ribuan Film dan Series Kesukaan Kamu!"}
                </p>
              </div>
            </div>
            {isSubscribed ? (
              <p className={styles.expiry}>Berlaku hingga 31 Desember 2023</p>
            ) : (
              <button
                className={styles.subscribeButton}
                type="button"
                onClick={handleSubscribeDemo}
              >
                Mulai Berlangganan
              </button>
            )}
            <p className={styles.demoNote}>Tampilan status ini merupakan simulasi, bukan transaksi.</p>
          </section>

          <section className={styles.savedSection} aria-labelledby="saved-heading">
            {savedMovies.length > 0 ? (
              <>
                <div className={styles.savedHeading}>
                  <h2 id="saved-heading">Daftar Saya</h2>
                  <Link to="/my-list">Lihat Semua</Link>
                </div>
                <div className={styles.savedGrid}>
                  {savedMovies.map((movie) => (
                    <MovieCard
                      key={getCatalogId(movie)}
                      movie={movie}
                      variant="grid"
                      isSaved={savedIdSet.has(getCatalogId(movie))}
                      savingDisabled={Boolean(storageError)}
                      onToggleSaved={handleToggleSaved}
                      onShowDetails={handleShowDetails}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className={styles.savedEmpty}>
                <div>
                  <h2 id="saved-heading">Daftar Saya</h2>
                  <p>Film dan series yang kamu simpan akan tampil di sini.</p>
                </div>
                <Link to="/my-list">Lihat Semua</Link>
              </div>
            )}
          </section>
        </div>
        </main>
      )}
      <Footer />
      {selectedMovie && (
        <MovieDetailModal
          movie={selectedMovie}
          movies={movies}
          isSaved={savedIdSet.has(getCatalogId(selectedMovie))}
          savingDisabled={Boolean(storageError)}
          storageError={storageError}
          onClose={handleCloseDetails}
          onToggleSaved={() => toggleSaved(getCatalogId(selectedMovie))}
          onSelectMovie={handleShowDetails}
        />
      )}
    </div>
  );
};

export default ProfilePage;
