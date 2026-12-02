import { useState, useCallback } from "react"
import { NavLink, useNavigate } from "react-router"
import AuthHeader from "../../components/auth/AuthHeader/AuthHeader"
import AuthLayout from "../../components/auth/AuthLayout/AuthLayout"
import Button from "../../components/ui/Button/Button"
import Input from "../../components/ui/Input/Input"
import googleIcon from "../../assets/icons/google-icon.png"
import backgroundImage from "../../assets/images/bg-login.jpg"
import useUserStore from "../../store/useUserStore"
import { getUsers } from "../../services/api"
import styles from "./LoginPage.module.css"

const LoginPage = () => {
  const navigate = useNavigate()
  const { loginUser, fetchUser } = useUserStore()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault()
    setError("")
    setLoading(true)
    try {
      // Cari user di database berdasarkan username
      const response = await getUsers()
      if (response.data && response.data.length > 0) {
        const user = response.data.find((u) => u.username === username)
        if (user && user.password === password) {
          // Login sukses - set user ke store dan arahkan ke home
          loginUser({ id: user.id, ...user })
          fetchUser(user.id)
          navigate("/home")
        } else {
          setError("Username atau kata sandi salah.")
        }
      } else {
        setError("Data pengguna tidak ditemukan.")
      }
    } catch (err) {
      setError("Gagal masuk. Silakan coba lagi.")
    } finally {
      setLoading(false)
    }
  }, [username, password, loginUser, fetchUser, navigate])

  return (
    <AuthLayout backgroundImage={backgroundImage}>
      <div className={styles.content}>
        <AuthHeader title="Masuk" subtitle="Selamat datang kembali!" />
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.fields}>
            <Input
              label="Username"
              name="username"
              placeholder="Masukkan username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              autoComplete="username"
            />
            <Input
              label="Kata Sandi"
              type="password"
              name="password"
              placeholder="Masukkan kata sandi"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          {error && (
            <p className={styles.error} role="alert">{error}</p>
          )}
          <div className={styles.helperRow}>
            <span>
              Belum punya akun?{" "}
              <NavLink className={styles.helperLink} to="/register">
                Daftar
              </NavLink>
            </span>
            <span className={styles.forgotText}>
              <NavLink className={styles.helperLink} to="/change-password">
                Lupa kata sandi?
              </NavLink>
            </span>
          </div>
          <div className={styles.actions}>
            <Button type="submit" disabled={loading}>
              {loading ? "Memproses..." : "Masuk"}
            </Button>
            <div className={styles.divider}>Atau</div>
            <Button type="button" variant="outline" icon={googleIcon}>
              Masuk dengan Google
            </Button>
          </div>
        </form>
      </div>
    </AuthLayout>
  )
}

export default LoginPage