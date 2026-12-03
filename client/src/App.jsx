import { useState, useEffect } from "react";
import Header from "./components/Header.jsx";
import LoginPage from "./pages/LoginPage.jsx";

export default function App() {
  const [screen, setScreen] = useState("catalog");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("shop_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem("shop_user", JSON.stringify(userData));
    setScreen("catalog");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("shop_user");
    setScreen("catalog");
  };

  return (
    <div>
      <Header 
        user={user} 
        companyName="ООО «СтепМаркет»" 
        onNavigate={setScreen} 
        onLogout={handleLogout} 
      />

      <main className="container">
        {screen === "login" && (
          <LoginPage 
            onLogin={handleLogin} 
            onBack={() => setScreen("catalog")} 
          />
        )}

        {screen === "catalog" && (
          <div className="panel">
            <h1>Каталог (в разработке)</h1>
            {user && <p>Привет, {user.fullName}!</p>}
          </div>
        )}
      </main>
    </div>
  );
}