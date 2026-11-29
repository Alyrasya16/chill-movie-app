import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import AuthHeader from "../../components/auth/AuthHeader/AuthHeader";
import AuthLayout from "../../components/auth/AuthLayout/AuthLayout";
import Button from "../../components/ui/Button/Button";
import Input from "../../components/ui/Input/Input";
import backgroundImage from "../../assets/images/bg-login.jpg";
import styles from "./ChangePasswordPage.module.css";

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Kata sandi baru dan konfirmasi tidak sama.");
      setSuccess("");
      return;
    }
    if (newPassword.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      setSuccess("");
      return;
    }
    setError("");
    setSuccess("Kata sandi berhasil diubah.");
  };

  return (
    <AuthLayout backgroundImage={backgroundImage}>
      <div className={styles.content}>
        <AuthHeader
          title="Ubah Kata Sandi"
          subtitle="Masukkan kata sandi baru Anda"
        />
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.fields}>
            <Input
              label="Kata Sandi Saat Ini"
              type="password"
              name="current-password"
              placeholder="Masukkan kata sandi saat ini"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
              autoComplete="current-password"
            />
            <Input
              label="Kata Sandi Baru"
              type="password"
              name="new-password"
              placeholder="Masukkan kata sandi baru"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
              autoComplete="new-password"
            />
            <Input
              label="Konfirmasi Kata Sandi Baru"
              type="password"
              name="confirm-new-password"
              placeholder="Konfirmasi kata sandi baru"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className={styles.success} role="status">
              {success}
            </p>
          )}
          <div className={styles.actions}>
            <Button type="submit">Simpan Perubahan</Button>
            <NavLink className={styles.helperLink} to="/profile">
              Batal
            </NavLink>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
};

export default ChangePasswordPage;
