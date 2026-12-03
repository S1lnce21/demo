import { useState } from "react";
import { login } from "../services/api.js";

export default function LoginPage({ onLogin, onBack }) {
  const [loginValue, setLoginValue] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(loginValue);
      onLogin(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel login-box">
      <div className="page-bar">
        <h1>Авторизация</h1>
        <button className="btn" onClick={onBack}>← Назад</button>
      </div>
      
      <form onSubmit={handleSubmit}>
        <label htmlFor="login-input"><strong>Логин пользователя:</strong></label>
        <input
          id="login-input"
          className="input"
          value={loginValue}
          onChange={(e) => setLoginValue(e.target.value)}
          placeholder="Например: client1, manager1, admin1"
          disabled={loading}
        />
        
        {error && <p style={{ color: "red", marginTop: "8px" }}>{error}</p>}
        
        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%", marginTop: "12px" }}
          disabled={loading}
        >
          {loading ? "Вход..." : "Войти"}
        </button>
      </form>
    </div>
  );
}