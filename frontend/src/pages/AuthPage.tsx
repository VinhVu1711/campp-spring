import React, { useMemo, useState } from "react";
import { authApi } from "../api/authApi";
import { tokenStorage } from "../auth/tokenStorage";
import "../styles/auth.css";

type Mode = "login" | "register";

export default function AuthPage(props: { onAuthed: () => void }) {
  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");

  const isLogin = mode === "login";

  // form fields
  const [username, setUsername] = useState("khanh");
  const [email, setEmail] = useState("khanh@gmail.com");
  const [password, setPassword] = useState("123456");

  const title = useMemo(() => (isLogin ? "Đăng nhập" : "Đăng ký"), [isLogin]);

  const switchMode = () => {
    setError("");
    setMessage("");
    setMode((m) => (m === "login" ? "register" : "login"));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (isLogin) {
        const res = await authApi.login({ email, password });
        tokenStorage.setTokens(res);
        setMessage("Login OK. Đã lưu token.");
        props.onAuthed();
      } else {
        const res = await authApi.register({ username, email, password });
        setMessage(res.message || "Register OK. Giờ bạn login.");
        setMode("login");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-brand">
            <span className="auth-logo" aria-hidden="true">
              💬
            </span>
            <div>
              <div className="auth-brand-title">Realtime Chat</div>
              <div className="auth-brand-sub">
                Phase 1: Auth + JWT + MongoDB
              </div>
            </div>
          </div>
        </div>

        <h1 className="auth-title">{title}</h1>

        <form className="auth-form" onSubmit={onSubmit}>
          {!isLogin && (
            <label className="auth-field">
              <span>Username</span>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="khanh"
                minLength={3}
                maxLength={30}
                required
              />
            </label>
          )}

          <label className="auth-field">
            <span>Email</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="khanh@gmail.com"
              type="email"
              required
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="123456"
              type="password"
              minLength={6}
              required
            />
          </label>

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? "Đang xử lý..." : isLogin ? "Login" : "Register"}
          </button>
        </form>

        {message && <div className="auth-msg ok">✅ {message}</div>}
        {error && <div className="auth-msg err">❌ {error}</div>}

        <div className="auth-footer">
          <button className="auth-link" type="button" onClick={switchMode}>
            {isLogin
              ? "Chưa có tài khoản? Đăng ký"
              : "Đã có tài khoản? Đăng nhập"}
          </button>
        </div>

        <div className="auth-hint">
          <div className="auth-hint-row">
            <span className="auth-pill">Backend</span>
            <code>http://localhost:8080</code>
          </div>
          <div className="auth-hint-row">
            <span className="auth-pill">Frontend</span>
            <code>http://localhost:5173</code>
          </div>
        </div>
      </div>
    </div>
  );
}
