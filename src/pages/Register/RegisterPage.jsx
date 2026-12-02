import { useState, useCallback } from "react"
import { NavLink, useNavigate } from "react-router"
import AuthHeader from "../../components/auth/AuthHeader/AuthHeader"
import AuthLayout from "../../components/auth/AuthLayout/AuthLayout"
import Button from "../../components/ui/Button/Button"
import Input from "../../components/ui/Input/Input"
import googleIcon from "../../assets/icons/google-icon.png"
import backgroundImage from "../../assets/images/bg-register.jpg"
import { createUser, getUsers } from "../../services/api"
import styles from "./RegisterPage.module.css"

const RegisterPage = () => {
  const navigate = useNavigate()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("Kata sandi dan konfirmasi kata sandi tidak sama.")
      return
    }

    setLoading(true)
    try {
      // Cek apakah username sudah ada
      const response = await getUsers()
      if (response.data && response.data.some((u) => u.username === username)) {
        setError("Username sudah digunakan. Silakan pilih username lain.")
        return
      }

      // Buat user baru
      await createUser({
        username,
        password,
        email: "",
        avatar: "",
        subscription: "inactive",
      })

      setError("")
      navigate("/login")
    } catch (err) {
      setError("Gagal mendaftar. Silakan coba lagi.")
    } finally {
      setLoading(false)
    }
  }, [username, password, confirmPassword, navigate])

  return (
    <AuthLayout backgroundImage={backgroundImage}>
      <div className={styles.content}>
        <AuthHeader title="Daftar" subtitle="Selamat datang!" />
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
              autoComplete="new-password"
            />
            <Input
              label="Konfirmasi Kata Sandi"
              type="password"
              name="confirm-password"
              placeholder="Masukkan kata sandi"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          <div className={styles.helperRow}>
            Sudah punya akun?{" "}
            <NavLink className={styles.helperLink} to="/login">
              Masuk
            </NavLink>
          </div>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <Button type="submit" disabled={loading}>
              {loading ? "Memproses..." : "Daftar"}
            </Button>
            <div className={styles.divider}>Atau</div>
            <Button type="button" variant="outline" icon={googleIcon}>
              Daftar dengan Google
            </Button>
          </div>
        </form>
      </div>
    </AuthLayout>
  )
}

export default RegisterPage